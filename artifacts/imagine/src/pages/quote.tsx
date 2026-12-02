import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearch } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/v4';
import {
  AlertCircle, ArrowLeft, ArrowRight, ArrowUpRight, Bath, Building2, Check, ChevronDown, CookingPot, Fence, FileText, Hammer,
  HardHat, HousePlus, Image as ImageIcon, LayoutGrid, Loader2, Paperclip, Phone, Plus, RotateCcw, Star, Sun, Warehouse, X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useCreateQuote } from '@workspace/api-client-react';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { SiteLayout } from '@/components/site/layout';
import { ResponsiveImage } from '@/components/site/responsive-image';
import { PrivacyDialog } from '@/components/site/privacy-dialog';
import { useSeo } from '@/lib/seo';
import { business, img, projectTypes, materialOptions, budgetOptions, timelineOptions, professionalLogos } from '@/content/site';
import { useQuoteUploads, apiMessage, fmtSize, MAX_FILES } from '@/hooks/use-quote-uploads';

const NEUTRAL = 'À déterminer';
const withNeutral = (o: string[]) => (o.includes(NEUTRAL) ? o : [...o, NEUTRAL]);

const schema = z.object({
  name: z.string().trim().min(2, 'Indiquez votre prénom et votre nom.').max(150),
  email: z.string().trim().min(1, 'Indiquez votre adresse courriel.').email('Cette adresse courriel ne semble pas valide.').max(254),
  phone: z.string().trim().min(7, 'Indiquez un numéro de téléphone valide.').max(30).regex(/^[0-9+().\s-]+$/, 'Indiquez un numéro de téléphone valide.'),
  city: z.string().trim().min(2, 'Indiquez la ville du projet.').max(120),
  postalCode: z.string().trim().max(10, 'Code postal trop long.').refine((v) => !v || /^[A-Z]\d[A-Z][ -]?\d[A-Z]\d$/i.test(v), 'Indiquez un code postal canadien valide.').optional(),
  projectTypes: z.array(z.string()).min(1, 'Choisissez au moins un type de projet.'),
  material: z.string().optional(),
  budget: z.string().min(1, 'Choisissez une fourchette de budget.'),
  timeline: z.string().min(1, 'Choisissez un échéancier.'),
  description: z.string().trim().min(20, 'Décrivez votre projet en quelques phrases (20 caractères minimum).').max(10000),
  consent: z.boolean().refine((v) => v === true, 'Votre consentement est nécessaire pour traiter la demande.'),
  website: z.string().optional(),
});
type Values = z.infer<typeof schema>;

const STEPS = [
  { label: 'Projet', title: 'Quel projet avez-vous en tête ?', sub: 'Choisissez tout ce qui s’applique. Vous pourrez préciser à l’étape suivante.', fields: ['projectTypes'] },
  { label: 'Détails', title: 'Racontez-nous en quelques mots.', sub: 'Pas besoin de plans ni de chiffres précis. Une courte description suffit.', fields: ['description', 'material', 'budget', 'timeline'] },
  { label: 'Coordonnées', title: 'Où pouvons-nous vous joindre ?', sub: 'Uniquement pour faire suite à cette demande.', fields: ['name', 'email', 'phone', 'city', 'postalCode', 'consent'] },
] as const satisfies readonly { label: string; title: string; sub: string; fields: readonly (keyof Values)[] }[];

const ICONS: Record<string, LucideIcon> = {
  patio: LayoutGrid, balcon: Building2, cloture: Fence, pergola: Sun, structure: Hammer,
  cuisine: CookingPot, 'salle-de-bain': Bath, 'sous-sol': Warehouse, agrandissement: HousePlus, 'renovation-majeure': HardHat, autre: Plus,
};
const autre = projectTypes.find((p) => p.id === 'autre')!;
const GROUPS = {
  ext: [...projectTypes.filter((p) => p.outdoor), autre],
  int: [...projectTypes.filter((p) => !p.outdoor && p.id !== 'autre'), autre],
};

const selectCls = 'w-full h-12 px-3 bg-background border border-input/70 text-[15.5px] focus:outline-none focus:border-foreground transition-colors';

export default function QuotePage() {
  useSeo({
    title: 'Demander une soumission — Imagine Entrepreneurs',
    description: 'Parlez-nous de votre patio, balcon, clôture, pergola ou projet de rénovation à Montréal ou sur la Rive-Sud. Trois étapes, aucune paperasse.',
    image: img.pergolaTerrasse,
    path: '/soumission',
  });
  const search = useSearch();
  const preType = useMemo(() => projectTypes.find((p) => p.id === new URLSearchParams(search).get('service')), [search]);
  const preselect = useMemo(() => (preType ? [preType.label] : []), [preType]);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', city: '', postalCode: '', projectTypes: preselect, material: '', budget: NEUTRAL, timeline: NEUTRAL, description: '', consent: false, website: '' },
    mode: 'onTouched',
    shouldUnregister: false,
  });

  const [group, setGroup] = useState<'ext' | 'int'>(preType && !preType.outdoor && preType.id !== 'autre' ? 'int' : 'ext');
  useEffect(() => {
    if (preselect.length) form.setValue('projectTypes', preselect);
    if (preType && !preType.outdoor && preType.id !== 'autre') setGroup('int');
  }, [preselect, preType, form]);

  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [showFiles, setShowFiles] = useState(false);
  const [showPostal, setShowPostal] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [uploadBlock, setUploadBlock] = useState(false);
  const [receipt, setReceipt] = useState<{ reference: string; message: string; emailSent: boolean } | null>(null);
  const [privacy, setPrivacy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const filesRef = useRef<HTMLDivElement>(null);
  const focusNext = useRef(false);
  const submitting = useRef(false);

  const up = useQuoteUploads();
  const createQuote = useCreateQuote();

  const selected = form.watch('projectTypes');
  const hasOutdoor = selected.some((l) => projectTypes.find((p) => p.label === l)?.outdoor);
  const description = form.watch('description');

  useEffect(() => {
    if (focusNext.current) { focusNext.current = false; headingRef.current?.focus(); }
  }, [step]);

  function go(n: number) {
    focusNext.current = true;
    setStep(n);
    setMaxStep((m) => Math.max(m, n));
    if (n === step) headingRef.current?.focus();
  }

  async function next() {
    const ok = await form.trigger([...STEPS[step].fields], { shouldFocus: true });
    if (ok) {
      go(step + 1);
    } else {
      // A manual step check is not a form submission. Mark invalid fields as
      // touched so onTouched mode clears their errors as the visitor corrects them.
      for (const name of STEPS[step].fields) {
        if (form.getFieldState(name).error) {
          form.setValue(name, form.getValues(name), { shouldTouch: true });
        }
      }
    }
  }

  async function jump(n: number) {
    if (n <= step) return go(n);
    if (n > maxStep) return;
    for (let i = step; i < n; i++) {
      const ok = await form.trigger([...STEPS[i].fields]);
      if (!ok) return go(i);
    }
    go(n);
  }

  function toAttachments() {
    setShowFiles(true);
    go(1);
    window.setTimeout(() => filesRef.current?.scrollIntoView({ block: 'center' }), 60);
  }

  function onSubmit(values: Values) {
    if (submitting.current || createQuote.isPending) return;
    if (up.busy || up.failed) {
      setUploadBlock(true);
      setSubmitError(up.busy ? 'Une pièce jointe est encore en cours de téléversement. Patientez quelques secondes avant d’envoyer.' : 'Une pièce jointe n’a pas pu être téléversée. Retirez-la, puis ajoutez-la de nouveau avant d’envoyer votre demande.');
      return;
    }
    setUploadBlock(false);
    setSubmitError(null);
    submitting.current = true;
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
          uploadTokens: up.tokens,
        },
      },
      {
        onSuccess: (r) => {
          setReceipt(r);
          window.scrollTo({ top: 0 });
          window.setTimeout(() => resultRef.current?.focus(), 50);
        },
        onError: (err) => setSubmitError(apiMessage(err)),
        onSettled: () => { submitting.current = false; },
      },
    );
  }

  function onInvalid(errors: Partial<Record<keyof Values, unknown>>) {
    const i = STEPS.findIndex((s) => s.fields.some((f) => errors[f]));
    if (i >= 0 && i !== step) go(i);
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step < 2) { void next(); return; }
    void form.handleSubmit(onSubmit, onInvalid)(e);
  }

  const cur = STEPS[step];

  return (
    <SiteLayout>
      <section className="relative isolate overflow-hidden bg-[hsl(var(--charcoal))] text-[hsl(38_30%_92%)]">
        <ResponsiveImage src={img.pergolaTerrasse} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" loading="eager" sizes="100vw" />
        <div className="absolute inset-0 -z-10 bg-[hsl(24_12%_9%/0.78)] lg:bg-[linear-gradient(90deg,hsl(24_12%_9%/0.9)_0%,hsl(24_12%_9%/0.72)_55%,hsl(24_12%_9%/0.55)_100%)]" aria-hidden="true" />

        <div className="wrap grid lg:grid-cols-12 gap-10 lg:gap-14 py-12 sm:py-16 lg:py-20 min-h-[calc(100dvh-72px)] items-start">
          {/* Colonne rassurante */}
          <aside className="lg:col-span-5 lg:sticky lg:top-[96px]">
            <p className="label text-[hsl(var(--wood))]">Un projet, une équipe établie</p>
            <h1 className="display mt-5 text-[clamp(44px,5.6vw,84px)]">
              Parlons de <span className="serif-i text-[hsl(var(--wood))]">votre projet.</span>
            </h1>
            <p className="mt-6 text-[17px] leading-relaxed max-w-[44ch] text-[hsl(38_30%_92%/0.82)]">
              Patios, balcons, clôtures, pergolas et rénovations résidentielles. Trois étapes courtes, aucune paperasse : nous vous rappelons pour la suite.
            </p>

            <p className="mt-5 text-[13px] leading-relaxed text-white/75 lg:hidden">
              Depuis {business.founded} <span aria-hidden="true">·</span> RBQ {business.rbq} <span aria-hidden="true">·</span> 4,9/5 sur Houzz
            </p>
            <ul className="mt-9 hidden lg:grid grid-cols-2 gap-3 max-w-[460px]">
              <li className="border border-[hsl(38_30%_92%/0.16)] bg-[hsl(24_12%_9%/0.55)] p-4 sm:p-5">
                <p className="text-[30px] font-medium tracking-tight leading-none">{business.founded}</p>
                <p className="mt-2 caption text-[hsl(38_30%_92%/0.7)]">Année de fondation</p>
              </li>
              <li className="border border-[hsl(38_30%_92%/0.16)] bg-[hsl(24_12%_9%/0.55)] p-4 sm:p-5">
                <img src={professionalLogos.rbq} alt="Régie du bâtiment du Québec" width={568} height={172} className="h-7 w-auto brightness-0 invert opacity-85" loading="lazy" />
                <p className="mt-3 text-[14px] font-medium">Licence RBQ</p>
                <p className="caption text-[hsl(38_30%_92%/0.7)] tabular-nums" data-testid="text-rbq">{business.rbq}</p>
              </li>
              <li className="border border-[hsl(38_30%_92%/0.16)] bg-[hsl(24_12%_9%/0.55)] p-4 sm:p-5">
                <img src={professionalLogos.acq} alt="Association de la construction du Québec" width={1080} height={219} className="h-7 w-auto brightness-0 invert opacity-85" loading="lazy" />
                <p className="mt-3 text-[13.5px] leading-snug">Membre de l’Association de la construction du Québec</p>
              </li>
              <li>
                <a href={business.houzzReviewsUrl} target="_blank" rel="noopener noreferrer" className="group block h-full border border-[hsl(38_30%_92%/0.16)] bg-[hsl(24_12%_9%/0.55)] p-4 sm:p-5 hover:border-[hsl(var(--wood))] transition-colors" data-testid="link-houzz-reviews">
                  <span className="flex gap-0.5 text-[hsl(var(--wood))]" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}</span>
                  <span className="mt-2 block text-[22px] font-medium tracking-tight">4,9 sur 5</span>
                  <span className="caption text-[hsl(38_30%_92%/0.7)] inline-flex items-center gap-1">68 avis sur Houzz <ArrowUpRight className="h-3 w-3 arrow-move" /></span>
                </a>
              </li>
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
              <a href={business.phoneHref} className="inline-flex items-center gap-2 min-h-11 link-u" data-testid="link-quote-phone"><Phone className="h-4 w-4 text-[hsl(var(--wood))]" />{business.phoneDisplay}</a>
              <span className="text-[hsl(38_30%_92%/0.65)]">{business.area}</span>
            </div>
          </aside>

          {/* Panneau formulaire */}
          <div className="lg:col-span-7 bg-[hsl(var(--card))] text-foreground shadow-[0_30px_60px_-30px_hsl(24_30%_4%/0.6)]">
            {receipt ? (
              <div ref={resultRef} tabIndex={-1} className="outline-none p-6 sm:p-10" role="status" aria-live="polite" data-testid="status-quote-success">
                <span className="inline-flex h-12 w-12 items-center justify-center bg-primary text-primary-foreground"><Check className="h-5 w-5" /></span>
                <h2 className="display mt-7 text-[clamp(32px,4vw,52px)]">Demande enregistrée.</h2>
                <p className="mt-5 text-[16.5px] leading-relaxed">{receipt.message}</p>
                <dl className="mt-8 border-y border-border py-5 grid grid-cols-2 gap-6">
                  <div>
                    <dt className="caption text-muted-foreground">Numéro de référence</dt>
                    <dd className="mt-2 text-[22px] tracking-tight font-medium" data-testid="text-quote-reference">{receipt.reference}</dd>
                  </div>
                  <div>
                    <dt className="caption text-muted-foreground">Fichiers joints</dt>
                    <dd className="mt-2 text-[22px] tracking-tight font-medium">{up.tokens.length}</dd>
                  </div>
                </dl>
                {!receipt.emailSent && (
                  <div className="mt-7 flex gap-3 bg-secondary/70 p-5 text-[14.5px] leading-relaxed" data-testid="notice-demo-email">
                    <AlertCircle className="h-5 w-5 shrink-0 text-accent mt-0.5" />
                    <p>Site de démonstration : votre demande est conservée de façon sécurisée, mais aucune notification par courriel n’a été envoyée à l’entreprise. Pour un projet urgent, appelez le <a href={business.phoneHref} className="underline">{business.phoneDisplay}</a>.</p>
                  </div>
                )}
                <Link href="/" className="group mt-8 inline-flex items-center gap-2 h-12 px-6 bg-primary text-primary-foreground hover:bg-accent transition-colors" data-testid="link-success-home">Retour à l’accueil <ArrowUpRight className="h-4 w-4 arrow-move" /></Link>
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={handleFormSubmit} noValidate aria-busy={createQuote.isPending} data-testid="form-quote">
                  {/* Progression */}
                  <nav aria-label="Étapes de la demande" className="bg-secondary/60 border-b border-border px-5 sm:px-10 pt-5 pb-4">
                    <ol className="relative grid grid-cols-3">
                      <span aria-hidden="true" className="absolute left-[16.66%] right-[16.66%] top-[18px] h-px bg-input/60" />
                      <span aria-hidden="true" className="absolute left-[16.66%] top-[18px] h-px w-[66.66%] bg-accent origin-left transition-transform duration-300" style={{ transform: `scaleX(${step / 2})` }} />
                      {STEPS.map((s, i) => {
                        const done = i < step, on = i === step, reachable = i <= maxStep;
                        return (
                          <li key={s.label} className="relative flex justify-center">
                            <button type="button" onClick={() => void jump(i)} disabled={!reachable} aria-current={on ? 'step' : undefined}
                              aria-label={`Étape ${i + 1} sur 3 : ${s.label}${done ? ' (complétée)' : ''}`}
                              className="flex flex-col items-center gap-1.5 min-w-11 min-h-11 disabled:cursor-not-allowed group/s" data-testid={`button-step-${i + 1}`}>
                              <span className={`h-9 w-9 flex items-center justify-center rounded-full border text-[13.5px] font-medium transition-colors ${on ? 'border-accent bg-card text-accent ring-4 ring-accent/15' : done ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card text-muted-foreground'}`}>
                                {done ? <Check className="h-4 w-4" /> : i + 1}
                              </span>
                              <span className={`caption ${on ? 'text-foreground' : 'text-muted-foreground'}`}>{s.label}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </nav>

                  <div className="p-5 sm:p-10">
                    <h2 ref={headingRef} tabIndex={-1} className="outline-none text-[clamp(22px,2.4vw,28px)] font-medium tracking-[-0.02em]">
                      <span className="sr-only">Étape {step + 1} sur 3. </span>{cur.title}
                    </h2>
                    <p className="mt-2 text-[15px] text-muted-foreground">{cur.sub}</p>

                    {/* Pot de miel */}
                    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                      <label>Site Web<input type="text" tabIndex={-1} autoComplete="off" {...form.register('website')} /></label>
                    </div>

                    {/* Étape 1 */}
                    <div hidden={step !== 0} className="mt-7">
                      <div role="tablist" aria-label="Catégorie" className="inline-flex border border-input/70 p-1 gap-1">
                        {([['ext', 'Extérieur'], ['int', 'Intérieur']] as const).map(([k, l]) => {
                          const count = selected.filter((s) => GROUPS[k].some((p) => p.label === s && p.id !== 'autre')).length;
                          return (
                            <button key={k} type="button" role="tab" aria-selected={group === k} onClick={() => setGroup(k)}
                              className={`min-h-10 px-4 text-[14.5px] inline-flex items-center gap-2 transition-colors ${group === k ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`} data-testid={`tab-group-${k}`}>
                              {l}{count > 0 && <span className={`text-[11.5px] px-1.5 tabular-nums ${group === k ? 'bg-primary-foreground/20' : 'bg-accent text-accent-foreground'}`}>{count}</span>}
                            </button>
                          );
                        })}
                      </div>
                      <FormField control={form.control} name="projectTypes" render={({ field, fieldState }) => (
                        <FormItem className="mt-5 space-y-3">
                          <FormLabel className="sr-only">Type de projet</FormLabel>
                          <div role="group" aria-label={group === 'ext' ? 'Projets extérieurs' : 'Projets intérieurs'} className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {GROUPS[group].map((p) => {
                              const on = field.value.includes(p.label);
                              const Icon = ICONS[p.id];
                              return (
                                <button key={p.id} type="button" role="checkbox" aria-checked={on}
                                  onClick={() => { field.onChange(on ? field.value.filter((v) => v !== p.label) : [...field.value, p.label]); }}
                                  className={`relative flex flex-col items-center justify-center gap-3 min-h-[112px] p-3 text-center border transition-colors ${on ? 'border-accent bg-accent/[0.06] text-foreground' : `bg-card hover:border-foreground ${fieldState.error ? 'border-destructive/60' : 'border-input/60'}`}`}
                                  data-testid={`choice-type-${p.id}`}>
                                  {on && <span className="absolute top-2 right-2 h-5 w-5 flex items-center justify-center bg-accent text-accent-foreground"><Check className="h-3 w-3" /></span>}
                                  <Icon className={`h-6 w-6 ${on ? 'text-accent' : 'text-muted-foreground'}`} strokeWidth={1.5} />
                                  <span className="text-[14.5px] font-medium leading-snug">{p.label}</span>
                                </button>
                              );
                            })}
                          </div>
                          <FormMessage className="text-[13px]" />
                        </FormItem>
                      )} />
                      {selected.length > 0 && (
                        <p className="mt-4 text-[13.5px] text-muted-foreground" data-testid="text-selected-types">Sélection : {selected.join(', ')}</p>
                      )}
                    </div>

                    {/* Étape 2 */}
                    <div hidden={step !== 1} className="mt-7 space-y-7">
                      <FormField control={form.control} name="description" render={({ field, fieldState }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-[14px] font-medium">Votre projet en quelques phrases <span className="text-accent">*</span></FormLabel>
                          <FormControl>
                            <textarea {...field} rows={5} className="w-full p-3 bg-background border border-input/70 text-[15.5px] leading-relaxed resize-y focus:outline-none focus:border-foreground transition-colors aria-[invalid=true]:border-destructive" aria-invalid={!!fieldState.error} data-testid="input-description"
                              placeholder="Par exemple : remplacer une terrasse d’environ 4 x 5 m, accès par la porte-patio, cour exposée plein sud." />
                          </FormControl>
                          <div className="flex justify-between gap-3">
                            <FormMessage className="text-[13px]" />
                            <span className={`caption ml-auto shrink-0 ${description.trim().length < 20 ? 'text-muted-foreground' : 'text-[hsl(var(--olive))]'}`}>{description.trim().length} / 20 min.</span>
                          </div>
                        </FormItem>
                      )} />

                      {hasOutdoor && (
                        <FormField control={form.control} name="material" render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel className="text-[14px] font-medium">Matériau envisagé <span className="text-muted-foreground font-normal">(facultatif)</span></FormLabel>
                            <div className="flex flex-wrap gap-2" role="radiogroup">
                              {materialOptions.map((m) => {
                                const on = field.value === m;
                                return (
                                  <button key={m} type="button" role="radio" aria-checked={on} onClick={() => field.onChange(on ? '' : m)}
                                    className={`min-h-11 px-4 text-[14.5px] border transition-colors ${on ? 'bg-primary text-primary-foreground border-primary' : 'border-input/70 hover:border-foreground'}`}
                                    data-testid={`choice-material-${m.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`}>{m}</button>
                                );
                              })}
                            </div>
                          </FormItem>
                        )} />
                      )}

                      <div className="grid sm:grid-cols-2 gap-5">
                        {([['budget', 'Budget approximatif', budgetOptions], ['timeline', 'Échéancier souhaité', timelineOptions]] as const).map(([n, l, opts]) => (
                          <FormField key={n} control={form.control} name={n} render={({ field }) => (
                            <FormItem className="space-y-2">
                              <FormLabel className="text-[14px] font-medium">{l} <span className="text-muted-foreground font-normal">(facultatif)</span></FormLabel>
                              <FormControl>
                                <select {...field} className={selectCls} data-testid={`select-${n}`}>
                                  {withNeutral([...opts]).map((o) => <option key={o} value={o}>{o}</option>)}
                                </select>
                              </FormControl>
                              <FormMessage className="text-[13px]" />
                            </FormItem>
                          )} />
                        ))}
                      </div>

                      <div ref={filesRef} className="border-t border-border pt-5">
                        <button type="button" onClick={() => setShowFiles((v) => !v)} aria-expanded={showFiles} aria-controls="quote-files"
                          className="w-full flex items-center justify-between gap-3 min-h-11 text-left" data-testid="button-toggle-files">
                          <span className="inline-flex items-center gap-2 text-[14.5px]"><Paperclip className="h-4 w-4 text-muted-foreground" />Ajouter des photos ou un plan <span className="text-muted-foreground">(facultatif)</span>
                            {up.uploads.length > 0 && <span className={`text-[11.5px] px-1.5 ${up.failed ? 'bg-destructive text-destructive-foreground' : 'bg-secondary'}`}>{up.uploads.length}</span>}
                          </span>
                          <ChevronDown className={`h-4 w-4 transition-transform ${showFiles ? 'rotate-180' : ''}`} />
                        </button>
                        <div id="quote-files" hidden={!showFiles} className="mt-3">
                          <div
                            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files?.length) up.addFiles(e.dataTransfer.files); }}
                            className={`border border-dashed transition-colors ${dragging ? 'border-accent bg-accent/5' : 'border-input/80'} ${up.uploads.length >= MAX_FILES ? 'opacity-50' : ''}`}>
                            <button type="button" disabled={up.uploads.length >= MAX_FILES} onClick={() => fileInput.current?.click()} aria-describedby="files-help"
                              className="w-full flex items-center gap-4 p-4 text-left disabled:cursor-not-allowed" data-testid="button-add-files">
                              <span className="flex-1">
                                <span className="block text-[15px]">Glissez vos fichiers ici ou <span className="underline underline-offset-4">parcourez</span></span>
                                <span id="files-help" className="block caption text-muted-foreground mt-1">JPG, PNG, WEBP ou PDF, 15 Mo max. par fichier, {MAX_FILES} fichiers max. Conservés en privé.</span>
                              </span>
                            </button>
                            <input ref={fileInput} type="file" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf" className="sr-only" tabIndex={-1}
                              onChange={(e) => { if (e.target.files) up.addFiles(e.target.files); e.target.value = ''; }} data-testid="input-files" />
                          </div>
                          {up.notice && <p className="mt-3 text-[13px] text-destructive" role="alert" data-testid="text-upload-notice">{up.notice}</p>}
                          {up.uploads.length > 0 && (
                            <ul className="mt-3 divide-y divide-border border-y border-border" aria-live="polite">
                              {up.uploads.map((u) => (
                                <li key={u.id} className="flex items-center gap-3 py-2.5" data-testid={`row-upload-${u.id}`}>
                                  <span className="h-9 w-9 shrink-0 flex items-center justify-center bg-secondary">{u.kind === 'pdf' ? <FileText className="h-4 w-4" /> : <ImageIcon className="h-4 w-4" />}</span>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex justify-between gap-3">
                                      <span className="truncate text-[14px]">{u.name}</span>
                                      <span className="caption text-muted-foreground shrink-0">{fmtSize(u.size)}</span>
                                    </div>
                                    {u.status === 'error' ? (
                                      <p className="text-[12.5px] text-destructive mt-1">{u.error}</p>
                                    ) : (
                                      <div className="mt-1.5 flex items-center gap-3">
                                        <div className="h-[3px] flex-1 bg-border overflow-hidden" role="progressbar" aria-valuenow={u.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Téléversement de ${u.name}`}>
                                          <div className={`h-full origin-left transition-transform duration-200 ${u.status === 'done' ? 'bg-[hsl(var(--olive))]' : 'bg-accent'}`} style={{ transform: `scaleX(${u.progress / 100})` }} />
                                        </div>
                                        <span className="caption text-muted-foreground w-20 text-right">{u.status === 'compressing' ? 'Optimisation' : u.status === 'uploading' ? `${u.progress} %` : 'Téléversé'}</span>
                                      </div>
                                    )}
                                  </div>
                                  <button type="button" onClick={() => up.remove(u.id)} className="h-11 w-11 shrink-0 flex items-center justify-center hover:text-destructive" aria-label={`Retirer ${u.name}`} data-testid={`button-remove-upload-${u.id}`}><X className="h-4 w-4" /></button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Étape 3 */}
                    <div hidden={step !== 2} className="mt-7 space-y-5">
                      <div className="grid sm:grid-cols-2 gap-5">
                        {([
                          ['name', 'Prénom et nom', 'name', 'text'],
                          ['phone', 'Téléphone', 'tel', 'tel'],
                          ['email', 'Courriel', 'email', 'email'],
                          ['city', 'Ville du projet', 'address-level2', 'text'],
                        ] as const).map(([n, label, ac, type]) => (
                          <FormField key={n} control={form.control} name={n} render={({ field, fieldState }) => (
                            <FormItem className="space-y-2">
                              <FormLabel className="text-[14px] font-medium">{label} <span className="text-accent">*</span></FormLabel>
                              <FormControl>
                                <input {...field} type={type} autoComplete={ac} className={`${selectCls} aria-[invalid=true]:border-destructive`} aria-invalid={!!fieldState.error} data-testid={`input-${n}`} />
                              </FormControl>
                              <FormMessage className="text-[13px]" />
                            </FormItem>
                          )} />
                        ))}
                      </div>
                      {!showPostal ? (
                        <button type="button" onClick={() => setShowPostal(true)} className="inline-flex items-center gap-1.5 min-h-11 text-[14px] text-muted-foreground hover:text-foreground underline underline-offset-4" data-testid="button-show-postal">
                          <Plus className="h-3.5 w-3.5" /> Ajouter un code postal (facultatif)
                        </button>
                      ) : (
                        <FormField control={form.control} name="postalCode" render={({ field }) => (
                          <FormItem className="space-y-2 max-w-[220px]">
                            <FormLabel className="text-[14px] font-medium">Code postal <span className="text-muted-foreground font-normal">(facultatif)</span></FormLabel>
                            <FormControl><input {...field} autoComplete="postal-code" className={`${selectCls} uppercase`} maxLength={10} data-testid="input-postalCode" /></FormControl>
                            <FormMessage className="text-[13px]" />
                          </FormItem>
                        )} />
                      )}
                      <FormField control={form.control} name="consent" render={({ field, fieldState }) => (
                        <FormItem className="space-y-2 pt-1">
                          <label className="flex items-start gap-3 cursor-pointer">
                            <input type="checkbox" checked={field.value} onChange={(e) => field.onChange(e.target.checked)} onBlur={field.onBlur} aria-invalid={!!fieldState.error}
                              className="mt-0.5 h-5 w-5 shrink-0 accent-[hsl(var(--cedar))]" data-testid="checkbox-consent" />
                            <span className="text-[14.5px] leading-relaxed">
                              J’accepte qu’Imagine Entrepreneurs me contacte au sujet de cette demande et conserve les renseignements fournis à cette fin.{' '}
                              <button type="button" className="underline underline-offset-4" onClick={(e) => { e.preventDefault(); setPrivacy(true); }} data-testid="button-open-privacy">Politique de confidentialité</button>
                            </span>
                          </label>
                          <FormMessage className="text-[13px] pl-8" />
                        </FormItem>
                      )} />
                      <p className="flex gap-2 border-l-2 border-accent pl-3 text-[13px] text-muted-foreground" data-testid="notice-demo">
                        Version de démonstration. Les demandes sont enregistrées, mais l’entreprise n’en reçoit pas encore de notification par courriel.
                      </p>
                    </div>

                    {submitError && step === 2 && (
                      <div className="mt-6 flex gap-3 border-l-2 border-destructive bg-destructive/5 p-4 text-[14.5px]" role="alert" data-testid="text-submit-error">
                        <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
                        <div>
                          <p>{submitError}</p>
                          {uploadBlock ? (
                            <button type="button" onClick={toAttachments} className="mt-2 inline-flex items-center gap-2 min-h-11 underline underline-offset-4" data-testid="button-goto-attachments"><Paperclip className="h-3.5 w-3.5" /> Voir les pièces jointes</button>
                          ) : (
                            <button type="submit" disabled={createQuote.isPending} className="mt-2 inline-flex items-center gap-2 min-h-11 underline underline-offset-4" data-testid="button-retry-submit"><RotateCcw className="h-3.5 w-3.5" /> Réessayer</button>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-8 pt-6 border-t border-border flex items-center justify-between gap-4">
                      {step > 0 ? (
                        <button type="button" onClick={() => go(step - 1)} className="inline-flex items-center gap-2 min-h-11 px-2 -ml-2 text-[15px] text-muted-foreground hover:text-foreground transition-colors" data-testid="button-back">
                          <ArrowLeft className="h-4 w-4" /> Retour
                        </button>
                      ) : <span className="caption text-muted-foreground">Environ 2 minutes</span>}
                      {step < 2 ? (
                        <button type="submit" className="group inline-flex items-center gap-3 h-12 px-6 bg-primary text-primary-foreground hover:bg-accent transition-colors font-medium text-[15px]" data-testid="button-next">
                          Suivant <ArrowRight className="h-4 w-4 arrow-move" />
                        </button>
                      ) : (
                        <button type="submit" disabled={createQuote.isPending}
                          className="group inline-flex items-center gap-3 h-12 px-6 bg-accent text-accent-foreground hover:bg-primary transition-colors font-medium text-[15px] disabled:opacity-60 disabled:cursor-not-allowed"
                          data-testid="button-submit-quote">
                          {createQuote.isPending ? (<><span>Envoi en cours</span><Loader2 className="h-4 w-4 animate-spin" /></>) : (<><span>Envoyer ma demande</span><ArrowUpRight className="h-4 w-4 arrow-move" /></>)}
                        </button>
                      )}
                    </div>
                    {step === 2 && up.busy && <p className="mt-3 caption text-muted-foreground text-right">Téléversement en cours : patientez avant d’envoyer.</p>}
                  </div>
                </form>
              </Form>
            )}
          </div>
        </div>
      </section>
      <PrivacyDialog open={privacy} onOpenChange={setPrivacy} />
    </SiteLayout>
  );
}
