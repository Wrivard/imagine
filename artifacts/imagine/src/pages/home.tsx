import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { ArrowUpRight, ArrowRight, Plus, Minus, CalendarDays, Star, MessageSquareText, Award, MessagesSquare, PencilRuler, FileText, Hammer, ClipboardCheck, Ruler } from 'lucide-react';
import { ResponsiveImage } from '@/components/site/responsive-image';
import { RatingBar, GrowthRings } from '@/components/site/section-visuals';
import { ServiceAreaMap } from '@/components/site/service-area-map';
import { houzzAwards } from '@/content/houzz-awards';
import { SiteLayout, NavHashLink } from '@/components/site/layout';
import { Lightbox } from '@/components/site/lightbox';
import { useSeo } from '@/lib/seo';
import {
  business, stats, statsNote, img, expertises, materials, projects, projectFilters,
  timeline, processSteps, areas, professionalLogos,
} from '@/content/site';


function DemoTag({ className = '' }: { className?: string }) {
  return <span className={`caption ${className}`}>Image de démonstration</span>;
}

function Hero() {
  return (
    <section className="relative pt-10 sm:pt-16 pb-20 sm:pb-28" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10 items-end">
          <div className="col-span-12 lg:col-span-8">
            <p className="label text-muted-foreground">Construction et rénovation — depuis 2004</p>
            <h1 id="hero-title" className="display mt-6 text-[clamp(52px,9.2vw,124px)]">
              L’art de vivre,<br />
              <span className="serif-i text-accent">dedans</span> comme<br className="sm:hidden" /> dehors.
            </h1>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:pb-3">
            <p className="text-[17px] sm:text-[18px] leading-relaxed max-w-[38ch]">
              Patios, terrasses, structures extérieures et rénovations résidentielles. Des espaces conçus autour de votre façon de vivre.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row lg:flex-col gap-3 sm:items-center lg:items-start">
              <Link href="/soumission" className="group inline-flex items-center justify-between gap-4 h-13 py-4 px-6 bg-primary text-primary-foreground hover:bg-accent transition-colors font-medium text-[15px]" data-testid="link-hero-quote">
                Demander une soumission <ArrowUpRight className="h-4 w-4 arrow-move" />
              </Link>
              <NavHashLink href="/#realisations" className="group inline-flex items-center gap-2 py-3 text-[15px] link-u w-fit" testId="link-hero-realisations">
                Découvrir nos réalisations <ArrowRight className="h-4 w-4 arrow-move" />
              </NavHashLink>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap mt-14 sm:mt-20">
        <div className="relative grid grid-cols-12 gap-x-6">
          <figure className="col-span-12 lg:col-span-10 relative">
            <div className="aspect-[4/5] sm:aspect-[16/9] overflow-hidden bg-muted">
              <ResponsiveImage src={img.hero} alt="Terrasse de cèdre sur deux niveaux à l’arrière d’une maison contemporaine" className="h-full w-full object-cover" loading="eager" fetchPriority="high" sizes="(min-width:1024px) 80vw, 100vw" />
            </div>
            <figcaption className="mt-3 flex flex-wrap sm:flex-col gap-x-4 gap-y-1 text-muted-foreground">
              <span className="caption">Terrasse sur deux niveaux — Rive-Sud</span>
              <DemoTag />
            </figcaption>
          </figure>
          <figure className="hidden sm:block absolute right-0 -bottom-14 w-[32%] lg:w-[24%] z-10">
            <div className="aspect-[3/4] overflow-hidden border-[10px] border-background bg-muted">
              <ResponsiveImage src={img.pergolaDetail} alt="Détail d’assemblage d’une pergola de bois avec quincaillerie noire" className="h-full w-full object-cover" sizes="(min-width:1024px) 24vw, 32vw" />
            </div>
            <figcaption className="caption mt-2 text-muted-foreground pl-[10px]">Détail — assemblage de pergola</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  return (
    <section aria-label="Indicateurs" className="pb-24 sm:pb-32">
      <div className="wrap">
        <dl className="grid grid-cols-2 lg:grid-cols-4 border-t border-foreground/80">
          {stats.map((s, i) => {
            const inner = (
              <>
                <StatIcon i={i} />
                <dt className="caption text-muted-foreground order-2 mt-3">{s.label}</dt>
                <dd className="order-1 text-[clamp(40px,5vw,64px)] font-medium tracking-[-0.04em] leading-none">{s.value}</dd>
                <span className="order-3 caption mt-1 text-accent flex items-center gap-1">{s.sub}{s.houzz && <ArrowUpRight className="h-3 w-3" />}</span>
              </>
            );
            const cls = `flex flex-col pt-6 pb-8 pr-4 ${i % 2 ? 'pl-5 border-l' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:pl-5 lg:border-l' : ''} border-border`;
            return s.houzz ? (
              <a key={s.label} href={i === 2 ? business.houzzReviewsUrl : business.houzzUrl} target="_blank" rel="noopener noreferrer" className={`${cls} hover:bg-muted/50 transition-colors`} data-testid={`link-stat-${i}`}>{inner}</a>
            ) : (
              <div key={s.label} className={cls}>{inner}</div>
            );
          })}
        </dl>
        <div className="mt-4 flex items-start gap-5"><GrowthRings className="hidden sm:block h-12 w-12 shrink-0" /><p className="caption text-muted-foreground max-w-2xl">{statsNote}</p></div>
      </div>
    </section>
  );
}

const statIcons = [CalendarDays, Star, MessageSquareText, Award];
function StatIcon({ i }: { i: number }) {
  const I = statIcons[i] ?? Award;
  return <I className="order-0 mb-5 h-[18px] w-[18px] text-accent" strokeWidth={1.5} aria-hidden="true" />;
}

function Intro() {
  return (
    <section className="py-24 sm:py-36 bg-secondary/60" aria-labelledby="intro-title">
      <div className="wrap grid grid-cols-12 gap-x-6 gap-y-14">
        <div className="col-span-12 lg:col-span-6 lg:col-start-1 relative">
          <div className="aspect-[4/5] w-[82%] overflow-hidden img-zoom">
            <ResponsiveImage src={img.pergolaTerrasse} alt="Terrasse de jardin avec banc intégré et pergola au coucher du soleil" className="h-full w-full object-cover" sizes="(min-width:1024px) 40vw, 82vw" />
          </div>
          <div className="absolute right-0 bottom-[-40px] w-[44%] aspect-square overflow-hidden border-[10px] border-[hsl(var(--secondary))]">
            <ResponsiveImage src={img.cedre} alt="Gros plan de planches de bois de couleur chaude" className="h-full w-full object-cover" sizes="(min-width:1024px) 22vw, 44vw" />
          </div>
          <DemoTag className="block mt-4 text-muted-foreground" />
        </div>
        <div className="col-span-12 lg:col-span-5 lg:col-start-8 flex flex-col justify-center">
          <p className="label text-accent">Imagine Entrepreneurs</p>
          <h2 id="intro-title" className="display mt-6 text-[clamp(38px,5vw,68px)]">
            Votre maison ne s’arrête pas à ses <span className="serif-i">quatre murs.</span>
          </h2>
          <p className="mt-8 text-[17px] leading-relaxed max-w-[46ch] text-foreground/85">
            Depuis 2004, Imagine Entrepreneurs réalise des projets de construction et de rénovation qui transforment les espaces de vie. Des structures extérieures aux rénovations intérieures, notre équipe intervient sur des projets adaptés à chaque propriété.
          </p>
          <p className="mt-5 text-[15px] leading-relaxed max-w-[46ch] text-muted-foreground">
            Une seule équipe, du premier croquis à la dernière planche : c’est ce qui permet de penser la terrasse en même temps que la cuisine qui y donne accès.
          </p>
        </div>
      </div>
    </section>
  );
}

function Expertises() {
  const [cat, setCat] = useState(0);
  const [active, setActive] = useState(0);
  const group = expertises[cat];
  const svc = group.services[active];
  return (
    <section id="expertises" className="py-24 sm:py-40" aria-labelledby="exp-title">
      <div className="wrap">
        <div className="grid grid-cols-12 gap-x-6 gap-y-8 items-end">
          <h2 id="exp-title" className="col-span-12 lg:col-span-8 display text-[clamp(38px,5.4vw,76px)]">
            Deux expertises.<br /><span className="text-muted-foreground">Une même attention aux détails.</span>
          </h2>
          <div className="col-span-12 lg:col-span-4 flex lg:justify-end" role="tablist" aria-label="Catégories d’expertise">
            {expertises.map((g, i) => (
              <button
                key={g.key}
                role="tab"
                aria-selected={cat === i}
                aria-controls="exp-panel"
                onClick={() => { setCat(i); setActive(0); }}
                className={`h-11 px-4 text-[14px] border-b-2 transition-colors ${cat === i ? 'border-accent text-foreground' : 'border-border text-muted-foreground hover:text-foreground'}`}
                data-testid={`tab-expertise-${g.key}`}
              >
                {i === 0 ? 'Extérieur' : 'Rénovation'}
              </button>
            ))}
          </div>
        </div>

        <div id="exp-panel" role="tabpanel" className="mt-14 sm:mt-20 grid grid-cols-12 gap-x-6 gap-y-10">
          <div className="col-span-12 lg:col-span-5">
            <p className="label text-muted-foreground">{group.index} — {group.title}</p>
            <p className="mt-4 text-[17px] leading-relaxed max-w-[44ch]">{group.lead}</p>
            <ul className="mt-10 border-t border-border">
              {group.services.map((s, i) => {
                const open = i === active;
                return (
                  <li key={s.id} className="border-b border-border">
                    <button
                      className="w-full flex items-baseline gap-5 py-5 text-left group"
                      aria-expanded={open}
                      onClick={() => setActive(i)}
                      onMouseEnter={() => window.matchMedia('(hover: hover)').matches && setActive(i)}
                      data-testid={`button-service-${s.id}`}
                    >
                      <span className={`caption w-6 ${open ? 'text-accent' : 'text-muted-foreground'}`}>0{i + 1}</span>
                      <span className={`flex-1 text-[clamp(22px,2.4vw,30px)] tracking-[-0.02em] transition-colors ${open ? 'text-foreground' : 'text-foreground/55 group-hover:text-foreground'}`}>{s.title}</span>
                      {open ? <Minus className="h-4 w-4 text-accent" /> : <Plus className="h-4 w-4 text-muted-foreground" />}
                    </button>
                    {open && (
                        <div className="pl-11 pb-6">
                          <div className="lg:hidden aspect-[16/10] overflow-hidden mb-5 bg-muted">
                            <ResponsiveImage key={s.id} src={s.image} alt="" className="h-full w-full object-cover" sizes="100vw" />
                          </div>
                          <p className="text-[15.5px] leading-relaxed text-foreground/80 max-w-[44ch]">{s.text}</p>
                          <Link href={`/soumission?service=${s.quote}`} className="group mt-4 inline-flex items-center gap-2 text-[14px] font-medium text-accent link-u" data-testid={`link-service-quote-${s.id}`}>
                            Soumission pour ce projet <ArrowUpRight className="h-4 w-4 arrow-move" />
                          </Link>
                        </div>
                      )}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="hidden lg:block col-span-6 col-start-7">
            <div className="sticky top-28">
              <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                <ResponsiveImage key={svc.id} src={svc.image} alt={svc.title} className="absolute inset-0 h-full w-full object-cover" sizes="(min-width:1024px) 45vw, 100vw" />
              </div>
              <div className="mt-3 flex justify-between text-muted-foreground">
                <span className="caption">{svc.title}</span>
                <DemoTag />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Materials() {
  const [m, setM] = useState(0);
  const mat = materials[m];
  return (
    <section id="materiaux" className="on-dark py-24 sm:py-40" aria-labelledby="mat-title">
      <div className="wrap grid grid-cols-12 gap-x-6 gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <p className="label opacity-60">Bibliothèque de matériaux</p>
          <h2 id="mat-title" className="display mt-6 text-[clamp(38px,5.2vw,72px)]">
            La différence commence par <span className="serif-i text-[hsl(var(--wood))]">la matière.</span>
          </h2>
          <p className="mt-8 text-[16px] leading-relaxed opacity-75 max-w-[42ch]">
            Le bois ne se choisit pas sur catalogue. Nous vous aidons à comparer les essences selon l’apparence recherchée, l’exposition et l’entretien que vous êtes prêts à faire.
          </p>
          <div className="mt-12 border-t border-white/15" role="tablist" aria-label="Matériaux">
            {materials.map((x, i) => (
              <button key={x.n} role="tab" aria-selected={m === i}
                onMouseEnter={() => setM(i)} onFocus={() => setM(i)} onClick={() => setM(i)}
                className={`w-full flex items-baseline gap-5 py-5 border-b border-white/15 text-left transition-opacity ${m === i ? 'opacity-100' : 'opacity-65 hover:opacity-90'}`}
                data-testid={`tab-material-${i}`}>
                <span className="caption w-6">{x.n}</span>
                <span className="flex-1 text-[clamp(22px,2.4vw,30px)] tracking-[-0.02em]">{x.name}</span>
                <span className={`h-2 w-2 rounded-full bg-[hsl(var(--wood))] transition-opacity ${m === i ? 'opacity-100' : 'opacity-0'}`} />
              </button>
            ))}
          </div>
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7" role="tabpanel">
          <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] overflow-hidden bg-black/20">
            <ResponsiveImage key={mat.n} src={mat.image} alt={`Texture illustrant ${mat.name}`} className="absolute inset-0 h-full w-full object-cover" sizes="(min-width:1024px) 45vw, 100vw" />
            <span className="absolute top-4 left-4 display text-[clamp(70px,11vw,150px)] text-[hsl(var(--ivory)/0.85)] leading-none mix-blend-overlay">{mat.n}</span>
          </div>
          <div className="mt-6 grid sm:grid-cols-[1fr_auto] gap-4">
            <p className="text-[16px] leading-relaxed opacity-85 max-w-[48ch]" aria-live="polite">{mat.text}</p>
            <div className="caption opacity-60 sm:text-right">
              <span className="block">Ton : {mat.tone}</span>
              <span className="block mt-1">Texture de démonstration (illustration)</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Portfolio() {
  const [filter, setFilter] = useState<(typeof projectFilters)[number]['id']>('tous');
  const [lb, setLb] = useState<number | null>(null);
  const list = useMemo(() => (filter === 'tous' ? projects : projects.filter((p) => p.cat === filter)), [filter]);
  const spans: Record<string, string> = {
    wide: 'sm:col-span-8',
    tall: 'sm:col-span-4',
    square: 'sm:col-span-4',
  };
  return (
    <section id="realisations" className="py-24 sm:py-40" aria-labelledby="port-title">
      <div className="wrap">
        <div className="grid grid-cols-12 gap-x-6 gap-y-8 items-end">
          <div className="col-span-12 lg:col-span-7">
            <p className="label text-muted-foreground">Réalisations choisies</p>
            <h2 id="port-title" className="display mt-6 text-[clamp(44px,7vw,104px)]">
              Des espaces <span className="serif-i">à découvrir.</span>
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-5 flex flex-wrap lg:justify-end gap-x-6 gap-y-2" role="group" aria-label="Filtrer les réalisations">
            {projectFilters.map((f) => (
              <button key={f.id} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id}
                className={`h-10 text-[14px] transition-colors ${filter === f.id ? 'text-foreground border-b-2 border-accent' : 'text-muted-foreground hover:text-foreground border-b-2 border-transparent'}`}
                data-testid={`button-filter-${f.id}`}>
                {f.label} <span className="caption opacity-60">{f.id === 'tous' ? projects.length : projects.filter((p) => p.cat === f.id).length}</span>
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-14 grid grid-cols-1 sm:grid-cols-12 gap-x-6 gap-y-12 sm:auto-rows-auto">
          {list.map((p, i) => (
            <li key={p.id} className={`${spans[p.layout]} ${list.length < 3 ? 'sm:col-span-6' : ''}`}>
              <button onClick={() => setLb(i)} className="group flex flex-col w-full h-full text-left" aria-label={`Agrandir : ${p.title}, ${p.place}`} data-testid={`button-project-${p.id}`}>
                <div className={`relative img-zoom overflow-hidden bg-muted w-full grow ${p.layout === 'wide' ? 'aspect-[16/10]' : p.layout === 'tall' ? 'aspect-[3/4]' : 'aspect-[4/5]'}`}>
                  <ResponsiveImage src={p.image} alt={p.alt} className="absolute inset-0 h-full w-full object-cover" sizes={list.length < 3 ? '(min-width:640px) 48vw, 100vw' : p.layout === 'wide' ? '(min-width:640px) 64vw, 100vw' : '(min-width:640px) 32vw, 100vw'} />
                </div>
                <div className="mt-3 w-full shrink-0 flex flex-col md:flex-row md:items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="text-[16px] tracking-tight">{p.title}</span>
                  <span className="caption text-muted-foreground">{p.place} — {p.catLabel}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-16 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-border pt-6">
          <p className="caption text-muted-foreground max-w-xl">Images de démonstration générées pour la maquette. Elles seront remplacées par des photographies de projets autorisées.</p>
          <a href={business.houzzUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 text-[15px] link-u" data-testid="link-houzz-portfolio">
            Voir les 32 projets publiés sur Houzz <ArrowUpRight className="h-4 w-4 arrow-move" />
          </a>
        </div>
      </div>
      <Lightbox items={list} index={lb} onIndex={setLb} onClose={() => setLb(null)} />
    </section>
  );
}

function About() {
  return (
    <section id="a-propos" className="py-24 sm:py-40 bg-secondary/60" aria-labelledby="about-title">
      <div className="wrap grid grid-cols-12 gap-x-6 gap-y-14">
        <div className="col-span-12 lg:col-span-6">
          <p className="label text-accent">À propos</p>
          <h2 id="about-title" className="display mt-6 text-[clamp(38px,5vw,68px)]">
            Une expertise qui se construit <span className="serif-i">depuis 2004.</span>
          </h2>
          <p className="mt-8 text-[17px] leading-relaxed max-w-[48ch]">
            Fondée par Mathieu Lacroix, l’entreprise a commencé par construire des patios. Les structures extérieures sont restées notre signature, et l’expérience de chantier nous a menés vers des rénovations de plus grande envergure.
          </p>
          <ol className="mt-12 border-t border-border">
            {timeline.map((t, i) => (
              <li key={t.year} className="grid grid-cols-[120px_1fr] sm:grid-cols-[160px_1fr] gap-4 py-5 border-b border-border">
                <span className="text-[22px] tracking-tight font-medium">{t.year}</span>
                <span className="text-[15.5px] leading-relaxed text-foreground/80">{t.text}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="col-span-12 lg:col-span-5 lg:col-start-8">
          <figure className="lg:mt-24">
            <div className="aspect-[3/4] overflow-hidden"><ResponsiveImage src={img.atelier} alt="Équerre, crayon et planches de cèdre fraîchement coupées sur un chevalet" className="h-full w-full object-cover" sizes="(min-width:1024px) 38vw, 100vw" /></div>
            <figcaption className="mt-3 flex justify-between text-muted-foreground"><span className="caption">Sur le chantier</span><DemoTag /></figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

const stepIcons = [MessagesSquare, PencilRuler, FileText, Hammer, ClipboardCheck];
function Process() {
  return (
    <section className="py-24 sm:py-40" aria-labelledby="proc-title">
      <div className="wrap">
        <h2 id="proc-title" className="display text-[clamp(38px,5.4vw,76px)] max-w-[16ch]">
          Du premier échange <span className="text-muted-foreground">au dernier détail.</span>
        </h2>
        <ol className="mt-16 sm:mt-24 grid grid-cols-1 md:grid-cols-5 border-t border-foreground/80">
          {processSteps.map((s, i) => (
            <li key={s.n} className={`pt-6 pb-10 md:pr-6 ${i ? 'md:pl-6 md:border-l' : ''} border-b md:border-b-0 border-border`}>
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 flex items-center justify-center border border-accent/40 text-accent">{(() => { const I = stepIcons[i]; return <I className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />; })()}</span>
                <span className="caption text-accent">{s.n}</span>
                {i < processSteps.length - 1 && <span className="hidden md:block flex-1 border-t border-dashed border-accent/40" aria-hidden="true" />}
              </div>
              <h3 className="mt-8 md:mt-14 text-[22px] tracking-[-0.02em] font-medium">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Reviews() {
  return (
    <section className="pb-24 sm:pb-40" aria-labelledby="rev-title">
      <div className="wrap grid grid-cols-12 gap-x-6 gap-y-10 border-t border-border pt-16 sm:pt-24">
        <div className="col-span-12 md:col-span-5">
          <p className="label text-muted-foreground">Avis clients</p>
          <h2 id="rev-title" className="display mt-6 text-[clamp(34px,4.2vw,56px)]">La parole à nos clients.</h2>
          <div className="mt-8 flex items-center gap-3 text-muted-foreground"><MessageSquareText className="h-5 w-5 text-accent" strokeWidth={1.5} aria-hidden="true" /><span className="caption">Avis vérifiables sur une plateforme tierce</span></div>
        </div>
        <div className="col-span-12 md:col-span-7">
          <div className="flex items-end gap-6 flex-wrap">
            <span className="text-[clamp(88px,13vw,176px)] leading-[.82] font-medium tracking-[-0.055em]">4,9</span>
            <span className="pb-3 text-[17px] text-muted-foreground">sur 5 — 68 avis<br />publiés sur Houzz</span>
          </div>
          <div className="mt-6"><RatingBar value={4.9} /></div>
          <p className="mt-10 text-[17px] leading-relaxed max-w-[52ch] text-foreground/85">
            Nous préférons vous laisser lire nos clients dans leurs propres mots, là où ils les ont publiés. Les témoignages seront reproduits ici une fois leur republication autorisée.
          </p>
          <a href={business.houzzReviewsUrl} target="_blank" rel="noopener noreferrer" className="group mt-8 inline-flex items-center gap-3 h-12 px-6 border border-foreground hover:bg-foreground hover:text-background transition-colors text-[15px]" data-testid="link-houzz-reviews">
            Lire les avis sur Houzz <ArrowUpRight className="h-4 w-4 arrow-move" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Credentials() {
  const items = [
    { k: 'Licence RBQ', v: business.rbq, logo: professionalLogos.rbq, alt: 'Régie du bâtiment du Québec', width: 568, height: 172 },
    { k: 'Association', v: 'Association de la construction du Québec', logo: professionalLogos.acq, alt: 'Association de la construction du Québec', width: 1080, height: 219 },
    { k: 'Entrepreneur général', v: 'Depuis 2009', logo: null, alt: '', width: 0, height: 0 },
  ];
  return (
    <section id="certifications" aria-label="Certifications et reconnaissance" className="bg-secondary/60 py-14">
      <dl className="wrap grid grid-cols-1 sm:grid-cols-3 gap-y-8 gap-x-6">
        {items.map((x) => (
          <div key={x.k} className="border-l border-accent/40 pl-4">
            <div className="h-20 flex items-center mb-5">
              {x.logo ? (
                <img src={x.logo} alt={x.alt} width={x.width} height={x.height} loading="lazy" decoding="async" className="h-full w-full max-w-[290px] object-contain object-left" />
              ) : (
                <Ruler className="h-8 w-8 text-accent" strokeWidth={1.5} aria-hidden="true" />
              )}
            </div>
            <dt className="caption text-muted-foreground">{x.k}</dt>
            <dd className="mt-2 text-[16px] tracking-tight">{x.v}</dd>
          </div>
        ))}
      </dl>
      <div className="wrap mt-12">
        <div className="border-t border-border pt-8">
          <h2 id="awards-title" className="text-[24px] tracking-tight font-medium">Best of Houzz — Service</h2>
          <p className="mt-2 text-[15px] text-muted-foreground">Neuf distinctions, de 2017 à 2025, présentées sur notre profil Houzz.</p>
          <ul className="mt-6 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-x-4 gap-y-6" aria-labelledby="awards-title">
            {houzzAwards.map(award => (
              <li key={award.year}>
                <a href={business.houzzUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex flex-col items-center gap-2" aria-label={`${award.title} — voir le profil Houzz`}>
                  <img src={award.image} alt={award.title} width={108} height={108} loading="lazy" decoding="async" className="h-auto w-full max-w-[108px]" />
                  <span className="caption text-muted-foreground group-hover:text-foreground">{award.year}</span>
                </a>
              </li>
            ))}
          </ul>
          <a href={business.houzzUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 text-[14px] link-u">
            Voir les distinctions sur Houzz <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Areas() {
  return (
    <section className="py-24 sm:py-36" aria-labelledby="areas-title">
      <div className="wrap grid grid-cols-12 gap-x-6 gap-y-10">
        <div className="col-span-12 lg:col-span-5">
          <h2 id="areas-title" className="display text-[clamp(34px,4.4vw,60px)]">
            Montréal, la Rive-Sud <span className="serif-i">et les environs.</span>
          </h2>
          <ServiceAreaMap />
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-[clamp(20px,2vw,26px)] leading-[1.45] tracking-[-0.01em]">
            {areas.map((a, i) => (
              <li key={a} className="max-w-full min-w-0 flex items-baseline gap-3">
                {i > 0 && <span className="shrink-0 text-accent" aria-hidden="true">/</span>}
                <span className="min-w-0 break-words">{a}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[15px] text-muted-foreground max-w-[46ch]">
            Votre propriété est ailleurs dans la région? Écrivez-nous quand même : nous vous dirons franchement si nous pouvons réaliser votre projet.
          </p>
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="relative on-dark overflow-hidden" aria-labelledby="cta-title">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="relative min-h-[360px] lg:min-h-[640px]">
          <ResponsiveImage src={img.balcon} alt="Balcon de bois avec garde-corps noir" className="absolute inset-0 h-full w-full object-cover" sizes="(min-width:1024px) 50vw, 100vw" />
          <DemoTag className="absolute bottom-4 left-4 bg-[hsl(var(--charcoal)/0.75)] px-2 py-1" />
        </div>
        <div className="px-[var(--gutter)] py-20 lg:py-28 flex flex-col justify-center">
          <h2 id="cta-title" className="display text-[clamp(42px,5.6vw,84px)]">
            Et si on repensait <span className="serif-i text-[hsl(var(--wood))]">votre espace?</span>
          </h2>
          <p className="mt-8 text-[17px] leading-relaxed opacity-80 max-w-[42ch]">
            Vous envisagez un nouveau patio, un agrandissement ou une rénovation? Parlons des possibilités pour votre propriété.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 sm:items-center">
            <Link href="/soumission" className="group inline-flex items-center justify-between gap-4 py-4 px-6 bg-accent text-accent-foreground hover:bg-[hsl(var(--ivory))] hover:text-[hsl(var(--charcoal))] transition-colors font-medium" data-testid="link-cta-quote">
              Demander une soumission <ArrowUpRight className="h-4 w-4 arrow-move" />
            </Link>
            <a href={business.phoneHref} className="text-[15px] link-u w-fit" data-testid="link-cta-phone">ou appelez le {business.phoneDisplay}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  useSeo({
    title: 'Imagine Entrepreneurs — Patios, terrasses et rénovations | Montréal et Rive-Sud',
    description: 'Depuis 2004, Imagine Entrepreneurs construit patios, terrasses, balcons, clôtures et pergolas, et réalise des rénovations résidentielles à Montréal et sur la Rive-Sud. Licence RBQ 5586-8962-01.',
    path: '/',
  });
  return (
    <SiteLayout>
      <Hero />
      <Stats />
      <Intro />
      <Expertises />
      <Materials />
      <Portfolio />
      <About />
      <Process />
      <Reviews />
      <Credentials />
      <Areas />
      <FinalCta />
    </SiteLayout>
  );
}
