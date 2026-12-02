import { useState } from 'react';
import { ArrowUpRight, MapPinned, Phone } from 'lucide-react';
import './_group.css';

const areas = ['Montréal', 'Boucherville', 'Longueuil', 'Saint-Lambert', 'Brossard', 'Saint-Bruno-de-Montarville', 'Sainte-Julie', 'Candiac', 'Westmount', 'Outremont', 'Ville Mont-Royal'] as const;
const business = { phoneHref: 'tel:+15146174787', phoneDisplay: '514 617-4787' };

const embedUrl = 'https://www.openstreetmap.org/export/embed.html?bbox=-73.75%2C45.34%2C-73.20%2C45.69&layer=mapnik';
const mapUrl = 'https://www.openstreetmap.org/#map=10/45.52/-73.49';

type Area = (typeof areas)[number];
// Geographic grouping of the 11 published service areas — no added locations.
const areaGroups: { id: string; title: string; note: string; cities: Area[] }[] = [
  { id: 'ile', title: 'Île de Montréal', note: 'Centre et ouest', cities: ['Montréal', 'Westmount', 'Outremont', 'Ville Mont-Royal'] },
  { id: 'rive-sud-ouest', title: 'Rive-Sud, le long du fleuve', note: 'Longueuil à Candiac', cities: ['Longueuil', 'Saint-Lambert', 'Brossard', 'Candiac'] },
  { id: 'rive-sud-est', title: 'Rive-Sud, vers l’est', note: 'Boucherville et Montérégie', cities: ['Boucherville', 'Saint-Bruno-de-Montarville', 'Sainte-Julie'] },
];

function ServiceAreaMap() {
  const [active, setActive] = useState(false);
  return (
    <figure className="border border-border bg-card">
      <div className="bg-secondary">
        <iframe
          id="territory-map"
          src={embedUrl}
          title="Carte de Montréal et de la Rive-Sud"
          aria-describedby="territory-map-caption"
          width="1200"
          height="460"
          loading="lazy"
          referrerPolicy="no-referrer"
          tabIndex={active ? 0 : -1}
          className={`block h-[300px] sm:h-[400px] lg:h-[460px] w-full border-0 ${active ? '' : 'pointer-events-none'}`}
        />
      </div>
      <figcaption id="territory-map-caption" className="flex flex-col md:flex-row md:items-center justify-between gap-x-6 gap-y-3 border-t border-border px-4 py-3">
        <p className="caption text-muted-foreground max-w-[60ch]">
          Fond cartographique OpenStreetMap. {active ? 'Carte interactive : désactivez-la pour reprendre le défilement.' : 'Activez la carte pour la déplacer ou zoomer.'}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]">
          <button
            type="button"
            onClick={() => setActive(value => !value)}
            aria-pressed={active}
            aria-controls="territory-map"
            className={`inline-flex min-h-11 items-center gap-2 border px-3 transition-colors ${active ? 'border-accent text-accent' : 'border-border hover:border-foreground'}`}
            data-testid="button-map-toggle"
          >
            <MapPinned className="h-4 w-4 text-accent" aria-hidden="true" />
            {active ? 'Désactiver la carte' : 'Activer la carte'}
          </button>
          <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 link-u" data-testid="link-map-open">
            Ouvrir dans OpenStreetMap <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </figcaption>
    </figure>
  );
}

export function Reworked() {
  return (
    <section id="zones-desservies" className="py-24 sm:py-36 bg-secondary/60" aria-labelledby="areas-title">
      <div className="wrap">
        <div className="grid grid-cols-12 gap-x-6 gap-y-6 items-end">
          <div className="col-span-12 lg:col-span-8">
            <p className="label text-accent">Zones desservies — {areas.length} secteurs</p>
            <h2 id="areas-title" className="display mt-6 text-[clamp(34px,4.6vw,64px)]">
              Montréal, la Rive-Sud <span className="serif-i">et les environs.</span>
            </h2>
          </div>
          <p className="col-span-12 lg:col-span-4 text-[16px] leading-relaxed text-foreground/80 max-w-[40ch]">
            Retrouvez nos principaux secteurs d’intervention pour vos travaux extérieurs et vos rénovations résidentielles.
          </p>
        </div>

        <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-3 border-t border-foreground/80" data-testid="list-service-areas">
          {areaGroups.map((g, gi) => (
            <div key={g.id} className={`pt-6 pb-8 md:pr-6 ${gi ? 'border-t md:border-t-0 md:pl-6 md:border-l' : ''} border-border`}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[15px] font-semibold tracking-tight">{g.title}</h3>
                <span className="caption text-muted-foreground">0{gi + 1}</span>
              </div>
              <p className="caption text-muted-foreground mt-1">{g.note}</p>
              <ul className="mt-5 space-y-0">
                {g.cities.map((c) => (
                  <li key={c} className="flex items-center gap-3 py-2 border-b border-border/70 last:border-b-0 text-[clamp(19px,1.8vw,24px)] tracking-[-0.015em]" data-testid={`text-area-${c}`}>
                    <span className="h-1.5 w-1.5 shrink-0 bg-accent" aria-hidden="true" />
                    <span className="min-w-0 break-words">{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <ServiceAreaMap />
        </div>

        <div className="mt-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-t border-border pt-8">
          <p className="text-[15.5px] leading-relaxed text-foreground/80 max-w-[56ch]">
            Votre propriété est ailleurs dans la région? Écrivez-nous quand même : nous vous dirons franchement si nous pouvons réaliser votre projet.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center shrink-0">
            <a href="/soumission" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center justify-between gap-4 py-4 px-6 bg-primary text-primary-foreground hover:bg-accent transition-colors font-medium text-[15px]" data-testid="link-areas-quote">
              Parler de mon projet <ArrowUpRight className="h-4 w-4 arrow-move" />
            </a>
            <a href={business.phoneHref} className="inline-flex min-h-11 items-center gap-2 text-[15px] link-u w-fit" data-testid="link-areas-phone">
              <Phone className="h-4 w-4 text-accent" aria-hidden="true" /> {business.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
