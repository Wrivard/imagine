import { ReplitConnectors } from "@replit/connectors-sdk";
import { db, quotesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { privateUrl } from "./quote-files";
import { logger } from "./logger";

// No recipient/sender is guessed. Sending stays off until explicitly enabled
// after the business approves its addresses and verified sender domain.
export async function notifyQuote(id: string): Promise<boolean> {
  const recipient = process.env.QUOTE_RECIPIENT_EMAIL;
  const sender = process.env.QUOTE_SENDER_EMAIL;
  if (process.env.QUOTE_EMAIL_ENABLED !== "true" || !recipient || !sender) return false;
  try {
    const [quote] = await db.select().from(quotesTable).where(eq(quotesTable.id, id));
    if (!quote) return false;
    if (quote.deliveryStatus === "accepted") return true;
    const links = await Promise.all(quote.attachments.map(async (file) => {
      const url = await privateUrl(file.objectPath, "GET", 7 * 24 * 60 * 60);
      return `${file.name} (${Math.ceil(file.size / 1024)} Ko) :\n${url}`;
    }));
    const text = [
      `NOUVELLE DEMANDE DE SOUMISSION — ${quote.reference}`,
      "",
      "COORDONNÉES",
      `Nom : ${quote.name}`, `Courriel : ${quote.email}`, `Téléphone : ${quote.phone}`,
      `Ville : ${quote.city}`, `Code postal : ${quote.postalCode || "Non précisé"}`,
      "",
      "PROJET",
      `Type(s) : ${quote.projectTypes.join(", ")}`, `Matériau : ${quote.material || "À conseiller"}`,
      `Budget : ${quote.budget}`, `Échéancier : ${quote.timeline}`,
      "", quote.description,
      "", `Consentement reçu le ${quote.consentAt.toISOString()}.`,
      "",
      "DOCUMENTS PRIVÉS",
      links.length ? links.join("\n\n") : "Aucune pièce jointe.",
      links.length ? "Ces liens privés expirent dans 7 jours. Ne les transférez qu’aux personnes autorisées à traiter ce projet." : "",
    ].join("\n");
    const connectors = new ReplitConnectors();
    const response = await connectors.proxy("resend", "/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": `quote-${id}` },
      body: JSON.stringify({
        from: sender, to: [recipient], reply_to: quote.email,
        subject: `Demande de soumission ${quote.reference}`, text,
      }),
    });
    const result: unknown = await response.json();
    const accepted = response.ok && !!result && typeof result === "object" && "id" in result && typeof result.id === "string";
    await db.update(quotesTable).set({ deliveryStatus: accepted ? "accepted" : "failed" }).where(eq(quotesTable.id, id));
    if (!accepted) logger.warn({ quoteId: id, status: response.status }, "Quote notification rejected");
    return accepted;
  } catch {
    logger.warn({ quoteId: id }, "Quote notification failed; saved inquiry preserved");
    await db.update(quotesTable).set({ deliveryStatus: "failed" }).where(eq(quotesTable.id, id)).catch(() => {});
    return false;
  }
}
