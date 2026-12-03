import { useEffect, useRef, useState } from 'react';
import type { Map as MapInstance, StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

const bounds: [[number, number], [number, number]] = [[-73.75, 45.34], [-73.20, 45.69]];
const styleUrl = 'https://tiles.openfreemap.org/styles/positron';
const usefulLabels = new Set(['label_city', 'label_city_capital', 'label_town', 'water_name_point_label', 'water_name_line_label']);

function simplify(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    layers: style.layers.filter(layer => {
      if (layer.type === 'symbol') return usefulLabels.has(layer.id);
      return !/building|railway|aeroway|airport|landcover|landuse|boundary|highway_path|highway_minor|road_pier|road_area_pier/.test(layer.id);
    }).map(layer => {
      if (layer.type !== 'symbol') return layer;
      return {
        ...layer,
        layout: {
          ...layer.layout,
          'text-field': ['coalesce', ['get', 'name:fr'], ['get', 'name']],
        },
      };
    }),
  };
}

function setInteractive(map: MapInstance, active: boolean) {
  for (const handler of [map.dragPan, map.scrollZoom, map.boxZoom, map.doubleClickZoom, map.keyboard, map.touchZoomRotate]) {
    if (active) handler.enable();
    else handler.disable();
  }
  map.touchZoomRotate.disableRotation();
  map.getCanvas().tabIndex = active ? 0 : -1;
}

export function MinimalTerritoryMap({ active }: { active: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<MapInstance | null>(null);
  const activeRef = useRef(active);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    activeRef.current = active;
    if (map.current) setInteractive(map.current, active);
  }, [active]);

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let disposed = false;
    let resize: ResizeObserver | undefined;
    const abort = new AbortController();

    async function initialize() {
      try {
        // The map engine, styles and tiles load only near the viewport.
        const [lib, response] = await Promise.all([
          import('maplibre-gl'),
          fetch(styleUrl, { signal: abort.signal }),
          import('maplibre-gl/dist/maplibre-gl.css'),
        ]);
        if (!response.ok) throw new Error(`Map style: ${response.status}`);
        const style = simplify(await response.json() as StyleSpecification);
        if (disposed || !container) return;
        lib.setWorkerUrl(workerUrl);
        const instance = new lib.Map({
          container,
          style,
          bounds,
          fitBoundsOptions: { padding: 20, maxZoom: 10.5 },
          minZoom: 7,
          maxZoom: 13,
          attributionControl: false, // Credits stay visible in the figure caption.
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          maxPitch: 0,
          renderWorldCopies: false,
          fadeDuration: 0,
          pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
          locale: {
            'NavigationControl.ZoomIn': 'Agrandir la carte',
            'NavigationControl.ZoomOut': 'Réduire la carte',
          },
        });
        map.current = instance;
        instance.addControl(new lib.NavigationControl({ showCompass: false }), 'top-right');
        instance.getCanvas().setAttribute('aria-label', 'Carte simplifiée de Montréal et de la Rive-Sud');
        setInteractive(instance, activeRef.current);
        instance.on('load', () => { if (!disposed) setStatus('ready'); });
        instance.on('error', () => { if (!disposed) setStatus('error'); });
        resize = new ResizeObserver(() => {
          instance.resize();
          instance.fitBounds(bounds, { padding: 20, maxZoom: 10.5, duration: 0 });
        });
        resize.observe(container);
      } catch {
        if (!disposed) setStatus('error');
      }
    }

    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        void initialize();
      }
    }, { rootMargin: '400px' });
    observer.observe(container);
    return () => {
      disposed = true;
      abort.abort();
      observer.disconnect();
      resize?.disconnect();
      map.current?.remove();
      map.current = null;
    };
  }, []);

  return (
    <div className="relative h-full w-full bg-background">
      <div
        ref={host}
        inert={!active}
        className={`territory-map h-full w-full ${active ? '' : 'pointer-events-none [&_.maplibregl-ctrl-top-right]:hidden'}`}
      />
      {status !== 'ready' && (
        <p role="status" className="absolute inset-0 flex items-center justify-center px-6 text-center text-[14px] text-muted-foreground bg-background">
          {status === 'error'
            ? 'La carte est indisponible pour le moment. Vous pouvez l’ouvrir dans OpenStreetMap ci-dessous.'
            : 'Chargement de la carte…'}
        </p>
      )}
    </div>
  );
}
