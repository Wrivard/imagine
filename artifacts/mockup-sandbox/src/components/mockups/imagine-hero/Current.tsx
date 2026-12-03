import './_group.css';

const heroPhoto = '/images/projects/responsive/patio-contemporain-optimized-1024.webp';
const detailPhoto = '/images/projects/responsive/patio-detail-optimized-768.webp';

export function Current() {
  return (
    <section className="relative min-h-screen bg-background pt-10 pb-20 text-foreground sm:pt-16 sm:pb-28" aria-labelledby="hero-current-title">
      <div className="wrap">
        <div className="grid grid-cols-12 items-end gap-x-6 gap-y-10">
          <div className="col-span-12 lg:col-span-8">
            <p className="label text-muted-foreground">Patios depuis 2004</p>
            <h1 id="hero-current-title" className="display mt-6 text-[clamp(44px,6.2vw,88px)]">
              Patios à <span className="serif-i text-accent-ink underline decoration-primary decoration-[3px] underline-offset-8">Montréal</span>
              <br />
              et sur la Rive-Sud.
            </h1>
          </div>
          <div className="col-span-12 lg:col-span-4 lg:pb-3">
            <p className="max-w-[38ch] text-[17px] leading-relaxed sm:text-[18px]">
              Nous réalisons aussi des terrasses, balcons, clôtures, pergolas et rénovations résidentielles.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-start">
              <span className="inline-flex h-13 items-center justify-between gap-4 bg-primary px-6 py-4 text-[15px] font-medium text-primary-foreground">
                Demander une soumission <span aria-hidden="true">↗</span>
              </span>
              <span className="link-u w-fit py-3 text-[15px]">Découvrir nos réalisations →</span>
            </div>
          </div>
        </div>
        <div className="wrap mt-14 sm:mt-20">
          <div className="relative grid grid-cols-12 gap-x-6">
            <figure className="relative col-span-12 lg:col-span-10">
              <div className="aspect-[4/5] overflow-hidden bg-muted sm:aspect-[16/9]">
                <img src={heroPhoto} alt="Patio contemporain en ipé avec coin détente et garde-corps vitré à Montréal" className="h-full w-full object-cover" />
              </div>
              <figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground sm:flex-col">
                <span>Patio contemporain en ipé — Montréal</span>
                <span>Projet Imagine Entrepreneurs</span>
              </figcaption>
            </figure>
            <figure className="absolute -bottom-14 right-0 z-10 hidden w-[32%] sm:block lg:w-[24%]">
              <div className="aspect-[3/4] overflow-hidden border-[10px] border-background bg-muted">
                <img src={detailPhoto} alt="Détail d’un patio en bois" className="h-full w-full object-cover" />
              </div>
              <figcaption className="mt-2 pl-[10px] text-[12.5px] text-muted-foreground">Un patio pensé pour les beaux jours</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
