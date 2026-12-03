import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { ResponsiveImage } from './responsive-image';
import { NavHashLink } from './layout';
import { img } from '@/content/site';

const slides = [
  { image: img.hero, alt: 'Patio contemporain en ipé avec coin détente et garde-corps vitré à Montréal' },
  { image: img.cedre, alt: 'Balcon et terrasse à deux niveaux en cèdre rouge' },
  { image: img.atelier, alt: 'Véranda et garage résidentiels' },
  { image: img.cuisine, alt: 'Cuisine rénovée à Varennes' },
];

const slideIntervalMs = 6200;
const fadeDurationMs = 950;

export function HomeHero() {
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const activeRef = useRef(0);
  const transitionTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setReducedMotion(media.matches);
    updateMotionPreference();
    media.addEventListener('change', updateMotionPreference);
    return () => media.removeEventListener('change', updateMotionPreference);
  }, []);

  const goTo = (next: number) => {
    if (next === activeRef.current) return;
    if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
    const last = activeRef.current;
    activeRef.current = next;
    setPrevious(last);
    setActive(next);

    if (reducedMotion) {
      setPrevious(null);
      setTransitioning(false);
      return;
    }

    setTransitioning(false);
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => setTransitioning(true)));
    transitionTimer.current = window.setTimeout(() => {
      setPrevious(null);
      setTransitioning(false);
    }, fadeDurationMs);
  };

  useEffect(() => {
    if (paused || hoverPaused || focusPaused || reducedMotion) return;
    const timer = window.setInterval(() => goTo((activeRef.current + 1) % slides.length), slideIntervalMs);
    return () => window.clearInterval(timer);
  }, [paused, hoverPaused, focusPaused, reducedMotion]);

  useEffect(() => () => {
    if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
  }, []);

  return (
    <section
      className="relative isolate flex min-h-[700px] items-end overflow-hidden bg-[#1B1B1B] text-white sm:min-h-[min(820px,calc(100svh-72px))]"
      aria-labelledby="hero-title"
      aria-roledescription="carrousel"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={() => setFocusPaused(true)}
      onBlur={(event) => {
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
          setFocusPaused(false);
        }
      }}
    >
      {previous !== null && (
        <ResponsiveImage
          key={`previous-${previous}`}
          src={slides[previous].image}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          className={`home-hero-photo transition-opacity duration-[950ms] ease-in-out absolute inset-0 h-full w-full object-cover ${transitioning ? 'opacity-0' : 'opacity-100'}`}
          sizes="100vw"
        />
      )}
      <ResponsiveImage
        key={`active-${active}`}
        src={slides[active].image}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        fetchPriority={active === 0 ? 'high' : 'auto'}
        className={`home-hero-photo transition-opacity duration-[950ms] ease-in-out absolute inset-0 h-full w-full object-cover ${previous !== null && !transitioning ? 'opacity-0' : 'opacity-100'}`}
        sizes="100vw"
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-[#1B1B1B] via-[#1B1B1B]/75 to-[#1B1B1B]/20" aria-hidden="true" />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-[#1B1B1B]/70 via-transparent to-[#1B1B1B]/15" aria-hidden="true" />

      <div className="relative z-10 wrap w-full pb-24 pt-28 sm:pb-28">
        <div className="max-w-[860px]">
          <p className="label text-primary">Patios depuis 2004</p>
          <h1 id="hero-title" className="display mt-6 text-[clamp(48px,8vw,108px)]">
            Patios à <span className="serif-i text-primary">Montréal</span>
            <br />
            et sur la Rive-Sud.
          </h1>
          <p className="mt-7 max-w-[42ch] text-[17px] leading-relaxed text-white/85 sm:text-[19px]">
            Nous réalisons aussi des terrasses, balcons, clôtures, pergolas et rénovations résidentielles.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/soumission" className="group inline-flex h-13 items-center justify-between gap-4 bg-primary px-6 py-4 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover" data-testid="link-hero-quote">
              Demander une soumission <ArrowUpRight className="h-4 w-4 arrow-move" />
            </Link>
            <NavHashLink href="/#realisations" className="group flex w-fit items-center gap-2 py-3 text-[15px] text-white underline underline-offset-4 hover:text-primary" testId="link-hero-realisations">
              Découvrir nos réalisations <ArrowRight className="h-4 w-4 arrow-move" />
            </NavHashLink>
          </div>
        </div>

        <div className="absolute bottom-7 right-[var(--gutter)] flex items-center gap-3 text-white">
          <span className="caption tabular-nums">{String(active + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
          <button type="button" onClick={() => goTo((active + slides.length - 1) % slides.length)} className="flex h-10 w-10 items-center justify-center border border-white/50 transition-colors hover:bg-white/10" aria-label="Image précédente">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => goTo((active + 1) % slides.length)} className="flex h-10 w-10 items-center justify-center border border-white/50 transition-colors hover:bg-white/10" aria-label="Image suivante">
            <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setPaused(value => !value)} className="flex h-10 w-10 items-center justify-center border border-white/50 transition-colors hover:bg-white/10" aria-label={paused ? 'Reprendre le défilement' : 'Mettre le défilement en pause'}>
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
