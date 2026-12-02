import { useState } from 'react';
import { ArrowUpRight, MapPinned } from 'lucide-react';

const embedUrl = 'https://www.openstreetmap.org/export/embed.html?bbox=-73.75%2C45.34%2C-73.20%2C45.69&layer=mapnik';
const mapUrl = 'https://www.openstreetmap.org/#map=10/45.52/-73.49';

export function ServiceAreaMap() {
  const [active, setActive] = useState(false);
  return (
    <figure className="mt-10">
      <div className="border border-border bg-secondary">
        <iframe
          id="territory-map"
          src={embedUrl}
          title="Carte de Montréal et de la Rive-Sud"
          aria-describedby="territory-map-caption"
          width="520"
          height="380"
          loading="lazy"
          referrerPolicy="no-referrer"
          tabIndex={active ? 0 : -1}
          className={`block h-[340px] sm:h-[380px] w-full border-0 ${active ? '' : 'pointer-events-none'}`}
        />
      </div>
      <figcaption id="territory-map-caption" className="mt-3 space-y-3">
        <p className="caption text-muted-foreground">Montréal et la Rive-Sud — fond cartographique OpenStreetMap.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-[14px]">
          <button
            type="button"
            onClick={() => setActive(value => !value)}
            aria-pressed={active}
            aria-controls="territory-map"
            className="inline-flex min-h-11 items-center gap-2 border border-border px-3 hover:border-foreground transition-colors"
          >
            <MapPinned className="h-4 w-4 text-accent" aria-hidden="true" />
            {active ? 'Désactiver la carte' : 'Activer la carte'}
          </button>
          <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 link-u">
            Ouvrir la carte <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
        <p className="caption text-muted-foreground">
          {active ? 'La carte est interactive. Désactivez-la pour reprendre le défilement sur cette zone.' : 'Activez la carte pour la déplacer ou zoomer sans ouvrir un autre onglet.'}
        </p>
      </figcaption>
    </figure>
  );
}
