import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearch } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowUpRight, Check, FileText, Image as ImageIcon, Loader2, Phone, RotateCcw, Upload, X, AlertCircle } from 'lucide-react';
import { useCreateQuote, useRequestQuoteUpload, type QuoteUploadInputContentType } from '@workspace/api-client-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { SiteLayout } from '@/components/site/layout';
import { ResponsiveImage } from '@/components/site/responsive-image';
import { PrivacyDialog } from '@/components/site/privacy-dialog';
import { useSeo } from '@/lib/seo';
import { business, img, projectTypes, materialOptions, budgetOptions, timelineOptions } from '@/content/site';

const MAX_FILES = 5;
const MAX_BYTES = 15 * 1024 * 1024;
const ACCEPT: Record<string, QuoteUploadInputContentType> = {
  'image/jpeg': 'image/jpeg',
  'image/png': 'image/png',
  'image/webp': 'image/webp',
  'application/pdf': 'application/pdf',
};

const schema = z
  .object({
    name: z.string().trim().min(2, 'Indiquez votre prénom et votre nom.').max(150),
    email: z.string().trim().min(1, 'Indiquez votre adresse courriel.').email('Cette adresse courriel ne semble pas valide.').max(254),
    phone: z.string().trim().min(7, 'Indiquez un numéro de téléphone valide.').max(30).regex(/^[0-9+().\s-]+$/, 'Indiquez un numéro de téléphone valide.'),
    city: z.string().trim().min(2, 'Indiquez la ville du projet.').max(120),
    postalCode: z.string().trim().max(10, 'Code postal trop long.').optional(),
    projectTypes: z.array(z.string()).min(1, 'Choisissez au moins un type de projet.'),
    material: z.string().optional(),
    budget: z.string().min(1, 'Choisissez une fourchette de budget.'),
    timeline: z.string().min(1, 'Choisissez un échéancier.'),
    description: z.string().trim().min(20, 'Décrivez votre projet en quelques phrases (20 caractères minimum).').max(10000),
    consent: z.boolean().refine((v) => v === true, 'Votre consentement est nécessaire pour traiter la demande.'),
    website: z.string().optional(),
  });
type Values = z.infer<typeof schema>;

type Upl = { id: string; name: string; size: number; kind: 'image' | 'pdf'; status: 'compressing' | 'uploading' | 'done' | 'error'; progress: number; token?: string; error?: string; xhr?: XMLHttpRequest };

const fmtSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(b / 1024))} Ko`);

// Compression douce des grandes photos seulement. Proportions conservées ; les PDF (plans) ne sont jamais modifiés.
async function maybeCompress(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size < 3 * 1024 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = 3200;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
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

function apiMessage(err: unknown): string {
  const e = err as { status?: number; data?: unknown };
  const d = e?.data as Record<string, unknown> | null | undefined;
  const server = d && (typeof d.error === 'string' ? d.error : typeof d.message === 'string' ? d.message : null);
  if (server && /[àâçéèêëîïôûùüÿœ]|\b(le|la|les|votre|veuillez)\b/i.test(server)) return server;
  if (e?.status === 400 || e?.status === 422) return 'Certains renseignements sont invalides. Vérifiez le formulaire et réessayez.';
  if (e?.status === 413) return 'Le fichier est trop volumineux.';
  if (e?.status === 429) return 'Trop de demandes en peu de temps. Patientez quelques minutes, puis réessayez.';
  if (!e?.status) return 'Connexion impossible. Vérifiez votre connexion Internet et réessayez.';
  return 'Une erreur est survenue de notre côté. Vos renseignements sont conservés ; réessayez dans un instant.';
}

function Section({ n, title, hint, children }: { n: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid grid-cols-12 gap-x-6 gap-y-6 py-12 border-t border-border first:border-t-0 first:pt-0">
      <legend className="sr-only">{title}</legend>
      <div className="col-span-12 md:col-span-4" aria-hidden="true">
        <span className="caption text-accent">{n}</span>
        <p className="mt-2 text-[22px] tracking-[-0.02em] font-medium">{title}</p>
        {hint && <p className="mt-2 text-[14px] text-muted-foreground max-w-[28ch]">{hint}</p>}
      </div>
      <div className="col-span-12 md:col-span-8 space-y-8">{children}</div>
    </fieldset>
  );
}

function ChoiceGroup({ options, value, onChange, multiple, name, invalid }: { options: { value: string; label: string }[]; value: string[]; onChange: (v: string[]) => void; multiple?: boolean; name: string; invalid?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2" role={multiple ? 'group' : 'radiogroup'} aria-invalid={invalid}>
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button
            type="button"
            key={o.value}
            role={multiple ? 'checkbox' : 'radio'}
            aria-checked={on}
            onClick={() => onChange(multiple ? (on ? value.filter((v) => v !== o.value) : [...value, o.value]) : [o.value])}
            className={`inline-flex items-center gap-2 min-h-11 px-4 text-[15px] border transition-colors ${on ? 'bg-primary text-primary-foreground border-primary' : `bg-transparent hover:border-foreground ${invalid ? 'border-destructive/60' : 'border-input/70'}`}`}
            data-testid={`choice-${name}-${o.value.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`}
          >
            {multiple && <span className={`h-3.5 w-3.5 border flex items-center justify-center ${on ? 'border-primary-foreground' : 'border-current opacity-50'}`}>{on && <Check className="h-3 w-3" />}</span>}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export default function QuotePage() {
  useSeo({
    title: 'Demander une soumission — Imagine Entrepreneurs',
    description: 'Parlez-nous de votre patio, balcon, clôture, pergola ou projet de rénovation à Montréal ou sur la Rive-Sud. Joignez photos et plans à votre demande de soumission.',
    image: img.pergolaTerrasse,
    path: '/soumission',
  });
  const search = useSearch();
  const preselect = useMemo(() => {
    const s = new URLSearchParams(search).get('service');
    const t = projectTypes.find((p) => p.id === s);
    return t ? [t.label] : [];
  }, [search]);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', city: '', postalCode: '', projectTypes: preselect, material: '', budget: '', timeline: '', description: '', consent: false, website: '' },
    mode: 'onTouched',
  });
  useEffect(() => {
    if (preselect.length) form.setValue('projectTypes', preselect);
  }, [preselect, form]);

  const selected = form.watch('projectTypes');
  const hasOutdoor = selected.some((l) => projectTypes.find((p) => p.label === l)?.outdoor);
  const description = form.watch('description');

  const [uploads, setUploads] = useState<Upl[]>([]);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{ reference: string; message: string; emailSent: boolean } | null>(null);
  const [privacy, setPrivacy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const activeUploadIds = useRef(new Set<string>());
  const resultRef = useRef<HTMLDivElement>(null);

  const createQuote = useCreateQuote();
  const requestUpload = useRequestQuoteUpload();
  const requestUploadRef = useRef(requestUpload.mutateAsync);
  requestUploadRef.current = requestUpload.mutateAsync;

  const patch = (id: string, p: Partial<Upl>) => setUploads((u) => u.map((x) => (x.id === id ? { ...x, ...p } : x)));

  async function startUpload(id: string, original: File) {
    const file = await maybeCompress(original);
    if (!activeUploadIds.current.has(id)) return;
    const contentType = ACCEPT[file.type];
    patch(id, { status: 'uploading', size: file.size, name: file.name, progress: 0 });
    try {
      const ticket = await requestUploadRef.current({ data: { name: file.name.slice(0, 180), size: file.size, contentType } });
      if (!activeUploadIds.current.has(id)) return;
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
      patch(id, { status: 'error', token: undefined, xhr: undefined, error: apiMessage(err) === 'Connexion impossible. Vérifiez votre connexion Internet et réessayez.' ? 'Le téléversement a échoué. Retirez le fichier et réessayez.' : apiMessage(err) });
    }
  }

  function addFiles(list: FileList | File[]) {
    setUploadNotice(null);
    const files = Array.from(list);
    const room = MAX_FILES - uploads.length;
    const notes: string[] = [];
    if (files.length > room) notes.push(`Maximum de ${MAX_FILES} fichiers par demande.`);
    files.slice(0, Math.max(0, room)).forEach((f) => {
      if (!ACCEPT[f.type]) { notes.push(`« ${f.name} » : format non accepté (JPG, PNG, WEBP ou PDF).`); return; }
      if (f.size > MAX_BYTES) { notes.push(`« ${f.name} » dépasse 15 Mo.`); return; }
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      activeUploadIds.current.add(id);
      setUploads((u) => [...u, { id, name: f.name, size: f.size, kind: f.type === 'application/pdf' ? 'pdf' : 'image', status: f.type.startsWith('image/') && f.size >= 3 * 1024 * 1024 ? 'compressing' : 'uploading', progress: 0 }]);
      void startUpload(id, f);
    });
    if (notes.length) setUploadNotice(notes.join(' '));
  }

  function removeUpload(id: string) {
    activeUploadIds.current.delete(id);
    setUploads((u) => {
      u.find((x) => x.id === id)?.xhr?.abort();
      return u.filter((x) => x.id !== id);
    });
  }

  const busyUploads = uploads.some((u) => u.status === 'uploading' || u.status === 'compressing');

  function onSubmit(values: Values) {
    if (createQuote.isPending || busyUploads) return;
    if (uploads.some((u) => u.status === 'error')) {
      setSubmitError('Une pièce jointe n’a pas pu être téléversée. Retirez-la, puis ajoutez-la de nouveau avant d’envoyer votre demande.');
      return;
    }
    setSubmitError(null);
    createQuote.mutate(
      {
        data: {
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          city: values.city.trim(),
          postalCode: values.postalCode?.trim() || undefined,
          projectTypes: values.projectTypes,
          material: hasOutdoor && values.material ? values.material : undefined,
          budget: values.budget,
          timeline: values.timeline,
          description: values.description.trim(),
          consent: true,
          website: values.website ?? '',
          uploadTokens: uploads.filter((u) => u.status === 'done' && u.token).map((u) => u.token!),
        },
      },
      {
        onSuccess: (r) => {
          setReceipt(r);
          window.setTimeout(() => resultRef.current?.focus(), 50);
          window.scrollTo({ top: 0 });
        },
        onError: (err) => setSubmitError(apiMessage(err)),
      },
    );
  }

  return (
    <SiteLayout>
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100dvh-72px)]">
        {/* Colonne éditoriale */}
        <aside className="lg:col-span-5 relative lg:border-r border-border">
          <div className="lg:sticky lg:top-[72px] lg:h-[calc(100dvh-72px)] flex flex-col">
            <div className="px-[var(--gutter)] lg:pr-12 pt-12 sm:pt-16 pb-10">
              <p className="label text-muted-foreground" data-reveal>Demande de soumission</p>
              <h1 className="display mt-6 text-[clamp(52px,7vw,104px)]" data-reveal>
                Imaginons <span className="serif-i text-accent">la suite.</span>
              </h1>
              <p className="mt-8 text-[17px] leading-relaxed max-w-[42ch]" data-reveal>
                Parlez-nous de votre propriété, de vos idées et des travaux que vous envisagez. Nous pourrons ainsi mieux comprendre votre projet et vous proposer les prochaines étapes.
              </p>
              <div className="mt-10 grid grid-cols-2 gap-6 max-w-md">
                <div>
                  <p className="caption text-muted-foreground">Par téléphone</p>
                  <a href={business.phoneHref} className="mt-1 inline-flex items-center gap-2 text-[17px] link-u" data-testid="link-quote-phone"><Phone className="h-4 w-4" />{business.phoneDisplay}</a>
                </div>
                <div>
                  <p className="caption text-muted-foreground">Territoire</p>
                  <p className="mt-1 text-[15px]">{business.area}</p>
                </div>
              </div>
            </div>
            <figure className="relative flex-1 min-h-[260px] hidden sm:block mx-[var(--gutter)] lg:mx-0 mb-10 lg:mb-0">
              <ResponsiveImage src={img.pergolaTerrasse} alt="Terrasse de jardin avec pergola de bois" className="absolute inset-0 h-full w-full object-cover" loading="eager" sizes="(min-width: 1024px) 40vw, 100vw" />
              <figcaption className="absolute bottom-3 left-3 caption bg-background/85 px-2 py-1">Image de démonstration</figcaption>
            </figure>
          </div>
        </aside>

        {/* Formulaire */}
        <div className="lg:col-span-7 px-[var(--gutter)] lg:pl-16 pt-12 sm:pt-16 pb-24">
          {receipt ? (
            <div ref={resultRef} tabIndex={-1} className="outline-none max-w-2xl" role="status" aria-live="polite" data-testid="status-quote-success">
              <span className="inline-flex h-12 w-12 items-center justify-center bg-primary text-primary-foreground"><Check className="h-5 w-5" /></span>
              <h2 className="display mt-8 text-[clamp(36px,4.6vw,60px)]">Demande enregistrée.</h2>
              <p className="mt-6 text-[17px] leading-relaxed">{receipt.message}</p>
              <dl className="mt-10 border-t border-b border-border py-6 grid grid-cols-2 gap-6">
                <div>
                  <dt className="caption text-muted-foreground">Numéro de référence</dt>
                  <dd className="mt-2 text-[24px] tracking-tight font-medium" data-testid="text-quote-reference">{receipt.reference}</dd>
                </div>
                <div>
                  <dt className="caption text-muted-foreground">Fichiers joints</dt>
                  <dd className="mt-2 text-[24px] tracking-tight font-medium">{uploads.filter((u) => u.status === 'done').length}</dd>
                </div>
              </dl>
              {!receipt.emailSent && (
                <div className="mt-8 flex gap-3 bg-secondary/70 p-5 text-[14.5px] leading-relaxed" data-testid="notice-demo-email">
                  <AlertCircle className="h-5 w-5 shrink-0 text-accent mt-0.5" />
                  <p>Site de démonstration : votre demande est conservée de façon sécurisée, mais aucune notification par courriel n’est encore envoyée à l’entreprise. Pour un projet urgent, appelez le <a href={business.phoneHref} className="underline">{business.phoneDisplay}</a>.</p>
                </div>
              )}
              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/" className="group inline-flex items-center gap-2 h-12 px-6 bg-primary text-primary-foreground hover:bg-accent transition-colors" data-testid="link-success-home">Retour à l’accueil <ArrowUpRight className="h-4 w-4 arrow-move" /></Link>
              </div>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} noValidate aria-busy={createQuote.isPending} data-testid="form-quote">
                <div className="mb-12 flex gap-3 border-l-2 border-accent pl-4 text-[14px] text-muted-foreground max-w-2xl" data-testid="notice-demo">
                  <p>Version de démonstration. Les demandes sont enregistrées, mais l’entreprise n’en reçoit pas encore de notification par courriel.</p>
                </div>

                {/* Pot de miel anti-pourriel */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label>Site Web<input type="text" tabIndex={-1} autoComplete="off" {...form.register('website')} /></label>
                </div>

                <Section n="01" title="Coordonnées" hint="Pour vous joindre au sujet de votre demande.">
                  <div className="grid sm:grid-cols-2 gap-x-8 gap-y-8">
                    {([
                      ['name', 'Prénom et nom', 'name', 'text'],
                      ['email', 'Adresse courriel', 'email', 'email'],
                      ['phone', 'Numéro de téléphone', 'tel', 'tel'],
                      ['city', 'Ville du projet', 'address-level2', 'text'],
                    ] as const).map(([n, label, ac, type]) => (
                      <FormField key={n} control={form.control} name={n} render={({ field, fieldState }) => (
                        <FormItem className="space-y-0">
                          <FormLabel className="caption text-muted-foreground">{label} <span className="text-accent">*</span></FormLabel>
                          <FormControl>
                            <input {...field} type={type} autoComplete={ac} className="field-line" aria-invalid={!!fieldState.error} data-testid={`input-${n}`} />
                          </FormControl>
                          <FormMessage className="text-[13px] mt-2" />
                        </FormItem>
                      )} />
                    ))}
                    <FormField control={form.control} name="postalCode" render={({ field }) => (
                      <FormItem className="space-y-0">
                        <FormLabel className="caption text-muted-foreground">Code postal <span className="opacity-60">(facultatif)</span></FormLabel>
                        <FormControl><input {...field} autoComplete="postal-code" className="field-line uppercase" maxLength={10} data-testid="input-postalCode" /></FormControl>
                        <FormMessage className="text-[13px] mt-2" />
                      </FormItem>
                    )} />
                  </div>
                </Section>

                <Section n="02" title="Type de projet" hint="Plusieurs choix possibles.">
                  <FormField control={form.control} name="projectTypes" render={({ field, fieldState }) => (
                    <FormItem className="space-y-3">
                      <FormLabel className="sr-only">Type de projet</FormLabel>
                      <ChoiceGroup name="type" multiple invalid={!!fieldState.error} value={field.value} onChange={field.onChange} options={projectTypes.map((p) => ({ value: p.label, label: p.label }))} />
                      <FormMessage className="text-[13px]" />
                    </FormItem>
                  )} />
                  {hasOutdoor && (
                    <FormField control={form.control} name="material" render={({ field }) => (
                      <FormItem className="space-y-3 pt-2 animate-in fade-in slide-in-from-top-1 duration-300">
                        <FormLabel className="caption text-muted-foreground">Matériau envisagé <span className="opacity-60">(facultatif)</span></FormLabel>
                        <ChoiceGroup name="material" value={field.value ? [field.value] : []} onChange={(v) => field.onChange(v[0] === field.value ? '' : v[0])} options={materialOptions.map((m) => ({ value: m, label: m }))} />
                      </FormItem>
                    )} />
                  )}
                </Section>

                <Section n="03" title="Budget et échéancier" hint="Ces fourchettes servent à orienter la discussion ; elles ne constituent pas un minimum.">
                  <FormField control={form.control} name="budget" render={({ field, fieldState }) => (
                    <FormItem className="space-y-3">
                      <FormLabel className="caption text-muted-foreground">Budget approximatif <span className="text-accent">*</span></FormLabel>
                      <ChoiceGroup name="budget" invalid={!!fieldState.error} value={field.value ? [field.value] : []} onChange={(v) => { field.onChange(v[0]); field.onBlur(); }} options={budgetOptions.map((m) => ({ value: m, label: m }))} />
                      <FormMessage className="text-[13px]" />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="timeline" render={({ field, fieldState }) => (
                    <FormItem className="space-y-3">
                      <FormLabel className="caption text-muted-foreground">Échéancier <span className="text-accent">*</span></FormLabel>
                      <ChoiceGroup name="timeline" invalid={!!fieldState.error} value={field.value ? [field.value] : []} onChange={(v) => { field.onChange(v[0]); field.onBlur(); }} options={timelineOptions.map((m) => ({ value: m, label: m }))} />
                      <FormMessage className="text-[13px]" />
                    </FormItem>
                  )} />
                </Section>

                <Section n="04" title="Votre projet" hint="Dimensions, état actuel, idées, contraintes du terrain : tout ce qui nous aide à comprendre.">
                  <FormField control={form.control} name="description" render={({ field, fieldState }) => (
                    <FormItem className="space-y-0">
                      <FormLabel className="caption text-muted-foreground">Description du projet <span className="text-accent">*</span></FormLabel>
                      <FormControl>
                        <textarea {...field} rows={7} className="field-line resize-y leading-relaxed min-h-[180px]" aria-invalid={!!fieldState.error} data-testid="input-description"
                          placeholder="Par exemple : remplacer une terrasse d’environ 4 x 5 m, accès par la porte-patio, cour exposée plein sud…" />
                      </FormControl>
                      <div className="flex justify-between mt-2">
                        <FormMessage className="text-[13px]" />
                        <span className={`caption ml-auto ${description.trim().length < 20 ? 'text-muted-foreground' : 'text-[hsl(var(--olive))]'}`}>{description.trim().length} / 20 min.</span>
                      </div>
                    </FormItem>
                  )} />

                  <div>
                    <p className="caption text-muted-foreground" id="files-label">Photos, plans ou documents <span className="opacity-60">(facultatif)</span></p>
                    <div
                      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                      onDragLeave={() => setDragging(false)}
                      onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files); }}
                      className={`mt-3 border border-dashed transition-colors ${dragging ? 'border-accent bg-accent/5' : 'border-input/80'} ${uploads.length >= MAX_FILES ? 'opacity-50' : ''}`}
                    >
                      <button type="button" disabled={uploads.length >= MAX_FILES} onClick={() => fileInput.current?.click()} aria-describedby="files-label files-help"
                        className="w-full flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 text-left disabled:cursor-not-allowed" data-testid="button-add-files">
                        <span className="h-11 w-11 flex items-center justify-center bg-secondary"><Upload className="h-4 w-4" /></span>
                        <span className="flex-1">
                          <span className="block text-[15.5px]">Glissez vos fichiers ici ou <span className="underline underline-offset-4">parcourez</span></span>
                          <span id="files-help" className="block caption text-muted-foreground mt-1">JPG, PNG, WEBP ou PDF — 15 Mo max. par fichier — {MAX_FILES} fichiers max.</span>
                        </span>
                      </button>
                      <input ref={fileInput} type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf" className="sr-only" tabIndex={-1}
                        onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ''; }} data-testid="input-files" />
                    </div>
                    {uploadNotice && <p className="mt-3 text-[13px] text-destructive" role="alert" data-testid="text-upload-notice">{uploadNotice}</p>}
                    {uploads.length > 0 && (
                      <ul className="mt-4 divide-y divide-border border-y border-border" aria-live="polite">
                        {uploads.map((u) => (
                          <li key={u.id} className="flex items-center gap-4 py-3" data-testid={`row-upload-${u.id}`}>
                            <span className="h-9 w-9 shrink-0 flex items-center justify-center bg-secondary">{u.kind === 'pdf' ? <FileText className="h-4 w-4" /> : <ImageIcon className="h-4 w-4" />}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between gap-3">
                                <span className="truncate text-[14.5px]">{u.name}</span>
                                <span className="caption text-muted-foreground shrink-0">{fmtSize(u.size)}</span>
                              </div>
                              {u.status === 'error' ? (
                                <p className="text-[12.5px] text-destructive mt-1">{u.error}</p>
                              ) : (
                                <div className="mt-2 flex items-center gap-3">
                                  <div className="h-[3px] flex-1 bg-border overflow-hidden" role="progressbar" aria-valuenow={u.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Téléversement de ${u.name}`}>
                                    <div className={`h-full origin-left transition-transform duration-200 ${u.status === 'done' ? 'bg-[hsl(var(--olive))]' : 'bg-accent'}`} style={{ transform: `scaleX(${u.progress / 100})` }} />
                                  </div>
                                  <span className="caption text-muted-foreground w-24 text-right">
                                    {u.status === 'compressing' ? 'Optimisation…' : u.status === 'uploading' ? `${u.progress} %` : 'Téléversé'}
                                  </span>
                                </div>
                              )}
                            </div>
                            <button type="button" onClick={() => removeUpload(u.id)} className="h-11 w-11 shrink-0 flex items-center justify-center hover:text-destructive" aria-label={`Retirer ${u.name}`} data-testid={`button-remove-upload-${u.id}`}><X className="h-4 w-4" /></button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-3 caption text-muted-foreground">Les grandes photos sont optimisées avant l’envoi ; les plans PDF sont transmis tels quels. Fichiers conservés en privé.</p>
                  </div>
                </Section>

                <div className="border-t border-border pt-10">
                  <FormField control={form.control} name="consent" render={({ field, fieldState }) => (
                    <FormItem className="space-y-2">
                      <label className="flex items-start gap-4 cursor-pointer max-w-2xl">
                        <input type="checkbox" checked={field.value} onChange={(e) => field.onChange(e.target.checked)} onBlur={field.onBlur} aria-invalid={!!fieldState.error}
                          className="mt-1 h-5 w-5 shrink-0 accent-[hsl(var(--spruce))]" data-testid="checkbox-consent" />
                        <span className="text-[15px] leading-relaxed">
                          J’accepte qu’Imagine Entrepreneurs me contacte au sujet de cette demande et conserve les renseignements fournis à cette fin.{' '}
                          <button type="button" className="underline underline-offset-4" onClick={(e) => { e.preventDefault(); setPrivacy(true); }} data-testid="button-open-privacy">Politique de confidentialité</button>
                        </span>
                      </label>
                      <FormMessage className="text-[13px] pl-9" />
                    </FormItem>
                  )} />

                  {submitError && (
                    <div className="mt-8 flex gap-3 border-l-2 border-destructive bg-destructive/5 p-4 text-[14.5px]" role="alert" data-testid="text-submit-error">
                      <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
                      <div>
                        <p>{submitError}</p>
                        <button type="submit" className="mt-2 inline-flex items-center gap-2 underline underline-offset-4" data-testid="button-retry-submit"><RotateCcw className="h-3.5 w-3.5" /> Réessayer</button>
                      </div>
                    </div>
                  )}

                  <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-5">
                    <button type="submit" disabled={createQuote.isPending || busyUploads}
                      className="group inline-flex items-center justify-between gap-6 h-14 px-7 bg-primary text-primary-foreground hover:bg-accent transition-colors font-medium text-[15.5px] disabled:opacity-60 disabled:hover:bg-primary disabled:cursor-not-allowed"
                      data-testid="button-submit-quote">
                      {createQuote.isPending ? (<><span>Envoi en cours…</span><Loader2 className="h-4 w-4 animate-spin" /></>) : (<><span>Envoyer ma demande de soumission</span><ArrowUpRight className="h-4 w-4 arrow-move" /></>)}
                    </button>
                    {busyUploads && <span className="caption text-muted-foreground">Patientez jusqu’à la fin du téléversement.</span>}
                  </div>
                  {Object.keys(form.formState.errors).length > 0 && form.formState.submitCount > 0 && (
                    <p className="mt-4 text-[13px] text-destructive" role="alert">Quelques champs demandent votre attention ci-dessus.</p>
                  )}
                </div>
              </form>
            </Form>
          )}
        </div>
      </div>
      <PrivacyDialog open={privacy} onOpenChange={setPrivacy} />
    </SiteLayout>
  );
}
