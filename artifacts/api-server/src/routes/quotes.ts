import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import path from "node:path";
import { inArray } from "drizzle-orm";
import { db, quotesTable, quoteUploadsTable } from "@workspace/db";
import {
  CreateQuoteBody, CreateQuoteResponse,
  RequestQuoteUploadBody, RequestQuoteUploadResponse,
} from "@workspace/api-zod";
import { fileTypes, finalizeFile, quoteStorage } from "../lib/quote-files";
import { notifyQuote } from "../lib/quote-notifications";

const router: IRouter = Router();
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const requestCounts = new Map<string, { count: number; reset: number }>();

function protect(req: Request, res: Response, next: NextFunction) {
  res.setHeader("Cache-Control", "no-store");
  const origin = req.get("origin");
  const host = req.get("x-forwarded-host") || req.get("host");
  if (origin) {
    try {
      if (new URL(origin).host !== host) {
        res.status(403).json({ error: "Cette origine n’est pas autorisée." });
        return;
      }
    } catch {
      res.status(403).json({ error: "Origine invalide." });
      return;
    }
  }
  // Single-hop proxy address: no raw IPs are kept in logs or storage.
  const address = req.ip || req.socket.remoteAddress || "unknown";
  const key = hash(address);
  const now = Date.now();
  for (const [k, item] of requestCounts) if (item.reset < now) requestCounts.delete(k);
  const item = requestCounts.get(key) || { count: 0, reset: now + 60 * 60 * 1000 };
  item.count++;
  requestCounts.set(key, item);
  if (item.count > 40 || requestCounts.size > 20000) {
    res.setHeader("Retry-After", "3600");
    res.status(429).json({ error: "Trop de tentatives. Veuillez réessayer plus tard ou nous appeler." });
    return;
  }
  next();
}

router.post("/quote-uploads", protect, async (req, res): Promise<void> => {
  const parsed = RequestQuoteUploadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Choisissez un fichier JPG, PNG, WEBP ou PDF de 15 Mo ou moins." });
    return;
  }
  const data = parsed.data;
  if (!fileTypes[data.contentType]?.includes(path.extname(data.name).toLowerCase())) {
    res.status(400).json({ error: "Le nom et le format du fichier ne correspondent pas." });
    return;
  }
  try {
    const uploadURL = await quoteStorage.getObjectEntityUploadURL();
    const token = randomBytes(32).toString("hex");
    await db.insert(quoteUploadsTable).values({
      tokenHash: hash(token),
      objectPath: quoteStorage.normalizeObjectEntityPath(uploadURL),
      name: path.basename(data.name).replace(/[\x00-\x1f]/g, ""),
      contentType: data.contentType,
      size: data.size,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    res.status(201).json(RequestQuoteUploadResponse.parse({ uploadURL, token }));
  } catch (err) {
    req.log.error({ err }, "Unable to prepare private upload");
    res.status(503).json({ error: "Le téléversement est temporairement indisponible. Réessayez dans quelques instants." });
  }
});

router.post("/quotes", protect, async (req, res): Promise<void> => {
  const parsed = CreateQuoteBody.safeParse(req.body);
  if (!parsed.success || parsed.data.consent !== true || parsed.data.website) {
    res.status(400).json({ error: "Vérifiez les champs obligatoires et votre consentement." });
    return;
  }
  const data = parsed.data;
  if (data.name.trim().length < 2 || data.city.trim().length < 2 || data.description.trim().length < 20) {
    res.status(400).json({ error: "Indiquez votre nom, la ville du projet et une description d’au moins 20 caractères." });
    return;
  }
  if (!/^[+()\d .#ext-]{7,30}$/i.test(data.phone) ||
      (data.postalCode && !/^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/.test(data.postalCode.trim()))) {
    res.status(400).json({ error: "Vérifiez votre numéro de téléphone et votre code postal canadien." });
    return;
  }
  const tokens = data.uploadTokens || [];
  if (new Set(tokens).size !== tokens.length || tokens.some(t => !/^[a-f0-9]{64}$/.test(t))) {
    res.status(400).json({ error: "Les pièces jointes sont invalides. Veuillez les ajouter de nouveau." });
    return;
  }
  const id = randomUUID();
  const reference = `IM-${new Date().getFullYear()}-${randomBytes(5).toString("hex").toUpperCase()}`;
  try {
    await db.transaction(async (tx) => {
      const uploads = tokens.length ? await tx.select().from(quoteUploadsTable)
        .where(inArray(quoteUploadsTable.tokenHash, tokens.map(hash))).for("update") : [];
      if (uploads.length !== tokens.length || uploads.some(u => u.claimedBy || u.expiresAt.getTime() < Date.now())) {
        throw new Error("Une pièce jointe a expiré. Veuillez l’ajouter de nouveau.");
      }
      const attachments = [];
      for (const [index, upload] of uploads.entries()) {
        attachments.push(await finalizeFile(upload, id, index));
      }
      await tx.insert(quotesTable).values({
        id, reference, name: data.name.trim(), email: data.email.trim(), phone: data.phone.trim(),
        city: data.city.trim(), postalCode: data.postalCode?.trim() || null,
        projectTypes: [...new Set(data.projectTypes)], material: data.material || null,
        budget: data.budget, timeline: data.timeline, description: data.description.trim(),
        consentAt: new Date(), attachments, deliveryStatus: "not_configured",
      });
      if (uploads.length) await tx.update(quoteUploadsTable).set({ claimedBy: id })
        .where(inArray(quoteUploadsTable.tokenHash, uploads.map(u => u.tokenHash)));
    });
    const emailSent = await notifyQuote(id);
    res.status(201).json(CreateQuoteResponse.parse({
      reference, emailSent,
      message: emailSent
        ? "Votre demande a été enregistrée de façon sécurisée et transmise à l’entreprise."
        : "Votre demande a été enregistrée de façon sécurisée. L’entreprise n’a pas été avisée par courriel. Pour un projet réel, veuillez appeler l’entreprise au numéro indiqué sur ce site.",
    }));
  } catch (err) {
    const known = err instanceof Error && /pièce jointe|fichier|PDF|taille/.test(err.message);
    const diagnostic = err instanceof Error ? err.message.split("\n")[0]!.replace(/https?:\/\/\S+/g, "[URL]") : "unknown";
    req.log.error({
      reference,
      errorType: err instanceof Error ? err.name : "unknown",
      diagnostic: diagnostic.startsWith("Failed query") ? "Database write failed" : diagnostic,
    }, "Quote could not be saved");
    res.status(known ? 400 : 503).json({
      error: known ? (err as Error).message : "Votre demande n’a pas pu être enregistrée. Vos renseignements sont conservés dans le formulaire; réessayez ou appelez-nous.",
    });
  }
});

export default router;
