import type { ComponentProps } from 'react';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import './_group.css';
import './_refined.css';
import type { ImgHTMLAttributes } from 'react';

type PhotoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src: string };

/** Project photographs and illustrative material textures have optimized variants. */
function ResponsiveImage({
  src, sizes = '(min-width: 1024px) 50vw, 100vw',
  loading = 'lazy', decoding = 'async', ...props
}: PhotoProps) {
  const hasVariants = /\/images\/(?:demo|projects)\//.test(src) && src.endsWith('.webp');
  const variant = (width: number) => src
    .replace(/\/images\/(demo|projects)\//, '/images/$1/responsive/')
    .replace(/\.webp$/, `-${width}.webp`);
  return (
    <img
      width={1024}
      height={1024}
      {...props}
      src={hasVariants ? variant(1024) : src}
      srcSet={hasVariants ? [480, 768, 1024].map(w => `${variant(w)} ${w}w`).join(', ') : undefined}
      sizes={hasVariants ? sizes : undefined}
      loading={loading}
      decoding={decoding}
    />
  );
}

const img={hero:'/__mockup/images/imagine-color-patio.webp',pergolaDetail:'/__mockup/images/imagine-color-detail.webp'};
function Link(props: ComponentProps<'a'>){return <a {...props} target="_blank" rel="noopener noreferrer"/>;}
function NavHashLink({testId,...props}:ComponentProps<'a'>&{testId?:string}){return <a {...props} data-testid={testId} target="_blank" rel="noopener noreferrer"/>;}
function PhotoCredit({ className = '' }: { className?: string }) {
  return <span className={`caption ${className}`}>Projet Imagine Entrepreneurs</span>;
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
              <Link href="/soumission" className="group inline-flex items-center justify-between gap-4 h-13 py-4 px-6 bg-primary text-primary-foreground hover:bg-ember transition-colors font-medium text-[15px]" data-testid="link-hero-quote">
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
              <ResponsiveImage src={img.hero} alt="Patio contemporain en ipé avec coin détente et garde-corps vitré à Montréal" className="h-full w-full object-cover" loading="eager" fetchPriority="high" sizes="(min-width:1024px) 80vw, 100vw" />
            </div>
            <figcaption className="mt-3 flex flex-wrap sm:flex-col gap-x-4 gap-y-1 text-muted-foreground">
              <span className="caption">Patio contemporain en ipé — Montréal</span>
              <PhotoCredit />
            </figcaption>
          </figure>
          <figure className="hidden sm:block absolute right-0 -bottom-14 w-[32%] lg:w-[24%] z-10">
            <div className="aspect-[3/4] overflow-hidden border-[10px] border-background bg-muted">
              <ResponsiveImage src={img.pergolaDetail} alt="Coin repas sur un patio en ipé et cèdre rouge à Longueuil" className="h-full w-full object-cover" sizes="(min-width:1024px) 24vw, 32vw" />
            </div>
            <figcaption className="caption mt-2 text-muted-foreground pl-[10px]">Un patio pensé pour les beaux jours</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}


export function Refined(){return <div className="min-h-screen bg-background text-foreground font-sans"><Hero/></div>;}
