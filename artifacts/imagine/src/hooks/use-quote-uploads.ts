import { useRef, useState } from 'react';
import { useRequestQuoteUpload, type QuoteUploadInputContentType } from '@workspace/api-client-react';

export const MAX_FILES = 5;
const MAX_BYTES = 15 * 1024 * 1024;
const ACCEPT: Record<string, QuoteUploadInputContentType> = {
  'image/jpeg': 'image/jpeg',
  'image/png': 'image/png',
  'image/webp': 'image/webp',
  'application/pdf': 'application/pdf',
};

export type Upl = { id: string; name: string; size: number; kind: 'image' | 'pdf'; status: 'compressing' | 'uploading' | 'done' | 'error'; progress: number; token?: string; error?: string; xhr?: XMLHttpRequest };

export const fmtSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(b / 1024))} Ko`);

// Compression douce des grandes photos seulement. Les PDF ne sont jamais modifiés.
async function maybeCompress(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size < 3 * 1024 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 3200 / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d')?.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const type = file.type === 'image/png' ? 'image/webp' : file.type;
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, type, 0.88));
    if (!blob || blob.size >= file.size) return file;
    const ext = type === 'image/webp' ? '.webp' : '.jpg';
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + ext, { type });
  } catch {
    return file;
  }
}

const OFFLINE = 'Connexion impossible. Vérifiez votre connexion Internet et réessayez.';
export function apiMessage(err: unknown): string {
  const e = err as { status?: number; data?: unknown };
  const d = e?.data as Record<string, unknown> | null | undefined;
  const server = d && (typeof d.error === 'string' ? d.error : typeof d.message === 'string' ? d.message : null);
  if (server && /[àâçéèêëîïôûùüÿœ]|\b(le|la|les|votre|veuillez)\b/i.test(server)) return server;
  if (e?.status === 400 || e?.status === 422) return 'Certains renseignements sont invalides. Vérifiez le formulaire et réessayez.';
  if (e?.status === 413) return 'Le fichier est trop volumineux.';
  if (e?.status === 429) return 'Trop de demandes en peu de temps. Patientez quelques minutes, puis réessayez.';
  if (!e?.status) return OFFLINE;
  return 'Une erreur est survenue de notre côté. Vos renseignements sont conservés ; réessayez dans un instant.';
}

export function useQuoteUploads() {
  const [uploads, setUploads] = useState<Upl[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const active = useRef(new Set<string>());
  const requestUpload = useRequestQuoteUpload();
  const reqRef = useRef(requestUpload.mutateAsync);
  reqRef.current = requestUpload.mutateAsync;

  const patch = (id: string, p: Partial<Upl>) => setUploads((u) => u.map((x) => (x.id === id ? { ...x, ...p } : x)));

  async function start(id: string, original: File) {
    const file = await maybeCompress(original);
    if (!active.current.has(id)) return;
    const contentType = ACCEPT[file.type];
    patch(id, { status: 'uploading', size: file.size, name: file.name, progress: 0 });
    try {
      const ticket = await reqRef.current({ data: { name: file.name.slice(0, 180), size: file.size, contentType } });
      if (!active.current.has(id)) return;
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        patch(id, { xhr });
        xhr.open('PUT', ticket.uploadURL);
        xhr.timeout = 120000;
        xhr.setRequestHeader('Content-Type', contentType);
        xhr.upload.onprogress = (e) => e.lengthComputable && patch(id, { progress: Math.round((e.loaded / e.total) * 100) });
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject({ status: xhr.status }));
        xhr.onerror = () => reject({});
        xhr.ontimeout = () => reject({});
        xhr.onabort = () => reject({ aborted: true });
        xhr.send(file);
      });
      patch(id, { status: 'done', progress: 100, token: ticket.token, xhr: undefined });
    } catch (err) {
      if ((err as { aborted?: boolean })?.aborted) return;
      const m = apiMessage(err);
      patch(id, { status: 'error', token: undefined, xhr: undefined, error: m === OFFLINE ? 'Le téléversement a échoué. Retirez le fichier et réessayez.' : m });
    }
  }

  function addFiles(list: FileList | File[]) {
    setNotice(null);
    const files = Array.from(list);
    const room = MAX_FILES - uploads.length;
    const notes: string[] = [];
    if (files.length > room) notes.push(`Maximum de ${MAX_FILES} fichiers par demande.`);
    files.slice(0, Math.max(0, room)).forEach((f) => {
      if (!ACCEPT[f.type]) { notes.push(`« ${f.name} » : format non accepté (JPG, PNG, WEBP ou PDF).`); return; }
      if (f.size > MAX_BYTES) { notes.push(`« ${f.name} » dépasse 15 Mo.`); return; }
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      active.current.add(id);
      setUploads((u) => [...u, { id, name: f.name, size: f.size, kind: f.type === 'application/pdf' ? 'pdf' : 'image', status: f.type.startsWith('image/') && f.size >= 3 * 1024 * 1024 ? 'compressing' : 'uploading', progress: 0 }]);
      void start(id, f);
    });
    if (notes.length) setNotice(notes.join(' '));
  }

  function remove(id: string) {
    active.current.delete(id);
    setUploads((u) => {
      u.find((x) => x.id === id)?.xhr?.abort();
      return u.filter((x) => x.id !== id);
    });
  }

  const busy = uploads.some((u) => u.status === 'uploading' || u.status === 'compressing');
  const failed = uploads.some((u) => u.status === 'error');
  const tokens = uploads.filter((u) => u.status === 'done' && u.token).map((u) => u.token!);
  return { uploads, notice, addFiles, remove, busy, failed, tokens };
}
