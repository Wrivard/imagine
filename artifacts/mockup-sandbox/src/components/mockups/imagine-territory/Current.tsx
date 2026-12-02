import { useState } from 'react';
import { ArrowUpRight, MapPinned } from 'lucide-react';
import './_group.css';

// Source extraction: home.tsx/Areas and service-area-map.tsx, before this redesign.
const areas = ['Montréal', 'Boucherville', 'Longueuil', 'Saint-Lambert', 'Brossard', 'Saint-Bruno-de-Montarville', 'Sainte-Julie', 'Candiac', 'Westmount', 'Outremont', 'Ville Mont-Royal'];
const embedUrl = 'https://www.openstreetmap.org/export/embed.html?bbox=-73.75%2C45.34%2C-73.20%2C45.69&layer=mapnik';
const mapUrl = 'https://www.openstreetmap.org/#map=10/45.52/-73.49';

function ServiceAreaMap() {
  const [active, setActive] = useState(false);
  return (
    <figure className="mt-10">
      <div className="border border-border bg-secondary">
        <iframe
          id="territory-map" src={embedUrl} title="Carte de Montréal et de la Rive-Sud"
          aria-describedby="territory-map-caption" width="520" height="380"
          loading="lazy" referrerPolicy="no-referrer" tabIndex={active ? 0 : -1}
          className={`block h-[340px] sm:h-[380px] w-full border-0 ${active ? '' : 'pointer-events-none'}`}
        />
      </div>
      <figcaption id="territory-map-caption" className="mt-3 space-y-3">
        <p className="caption text-muted-foreground">Montréal et la Rive-Sud — fond cartographique OpenStreetMap.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-[14px]">
          <button type="button" onClick={() => setActive(value => !value)} aria-pressed={active} aria-controls="territory-map" className="inline-flex min-h-11 items-center gap-2 border border-border px-3 hover:border-foreground transition-colors">
            <MapPinned className="h-4 w-4 text-accent" aria-hidden="true" />
            {active ? 'Désactiver la carte' : 'Activer la carte'}
          </button>
          <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 link-u">
            Ouvrir la carte <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <p className="caption text-muted-foreground">{active ? 'La carte est interactive. Désactivez-la pour reprendre le défilement sur cette zone.' : 'Activez la carte pour la déplacer ou zoomer sans ouvrir un autre onglet.'}</p>
      </figcaption>
    </figure>
  );
}

export function Current() {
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
