import sharp from "sharp";
import { PDFDocument } from "pdf-lib";
import { ObjectStorageService, signObjectURL } from "./objectStorage";

export const quoteStorage = new ObjectStorageService();
export const MAX_FILE_SIZE = 15 * 1024 * 1024;
export const fileTypes: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "application/pdf": [".pdf"],
};

export async function privateUrl(entityPath: string, method: "GET" | "PUT", ttlSec = 60) {
  if (!entityPath.startsWith("/objects/") || entityPath.includes("..")) throw new Error("Invalid private key");
  const fullPath = `${quoteStorage.getPrivateObjectDir()}/${entityPath.slice("/objects/".length)}`;
  const parts = fullPath.replace(/^\//, "").split("/");
  return signObjectURL({ bucketName: parts[0]!, objectName: parts.slice(1).join("/"), method, ttlSec });
}

export function hasSignature(bytes: Buffer, type: string): boolean {
  if (type === "application/pdf") return bytes.subarray(0, 5).toString() === "%PDF-";
  if (type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (type === "image/png") return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === "image/webp") return bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP";
  return false;
}

// Final documents live at a new private key: a temporary PUT URL can never
// overwrite a file already attached to a received inquiry.
export async function finalizeFile(
  upload: { objectPath: string; name: string; size: number; contentType: string },
  quoteId: string,
  index: number,
) {
  // Signed sidecar I/O also works when the GCS SDK cannot infer a cloud project ID.
  const download = await fetch(await privateUrl(upload.objectPath, "GET"), { signal: AbortSignal.timeout(30000) });
  if (!download.ok) throw new Error("Le fichier téléversé est introuvable. Veuillez l’ajouter de nouveau.");
  const size = Number(download.headers.get("content-length"));
  if (!size || size !== upload.size || size > MAX_FILE_SIZE) {
    await download.body?.cancel();
    throw new Error("La taille d’un fichier ne correspond pas au téléversement annoncé.");
  }
  const raw = Buffer.from(await download.arrayBuffer());
  if (raw.length !== upload.size) throw new Error("Le fichier est incomplet. Veuillez l’ajouter de nouveau.");
  if (!hasSignature(raw, upload.contentType)) {
    throw new Error("Un fichier ne correspond pas au format annoncé.");
  }
  let bytes = raw;
  let contentType = upload.contentType;
  if (contentType.startsWith("image/")) {
    // Preserve resolution for construction details, remove EXIF/location data.
    const image = sharp(raw, { limitInputPixels: 50_000_000, animated: false }).rotate();
    const optimized = await image.webp({ quality: 90, effort: 4 }).toBuffer();
    bytes = optimized;
    contentType = "image/webp";
  } else {
    try {
      const pdf = await PDFDocument.load(raw, { updateMetadata: false });
      const optimized = Buffer.from(await pdf.save({ useObjectStreams: true }));
      if (optimized.length < raw.length) bytes = optimized;
    } catch {
      throw new Error("Ce PDF est protégé ou illisible. Veuillez fournir un PDF non protégé.");
    }
  }
  const objectPath = `/objects/quotes/${quoteId}/${index}`;
  const stored = await fetch(await privateUrl(objectPath, "PUT"), {
    method: "PUT",
    headers: { "Content-Type": contentType, "Cache-Control": "private, no-store" },
    body: new Uint8Array(bytes),
    signal: AbortSignal.timeout(30000),
  });
  if (!stored.ok) throw new Error("Le fichier n’a pas pu être sauvegardé.");
  return { name: upload.name, objectPath, contentType, size: bytes.length };
}
