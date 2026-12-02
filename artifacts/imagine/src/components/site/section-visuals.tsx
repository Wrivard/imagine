import { useId } from 'react';

// Petits visuels SVG statiques, sans animation — coût de rendu minimal.

export function RatingBar({ value = 4.9 }: { value?: number }) {
  const id = useId();
  return (
    <div className="flex items-center gap-4" aria-hidden="true">
      <svg viewBox="0 0 120 22" className="h-6 w-[132px]">
        <defs>
          <path id={`${id}-star`} d="M11 1.5l2.8 6 6.5.7-4.9 4.4 1.4 6.4L11 15.7 5.2 19l1.4-6.4L1.7 8.2l6.5-.7z" />
          {[0, 1, 2, 3, 4].map(i => (
            <clipPath key={i} id={`${id}-fill-${i}`}>
              <rect x="0" y="0" width={22 * Math.max(0, Math.min(1, value - i))} height="22" />
            </clipPath>
          ))}
        </defs>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${i * 24} 0)`}>
            <use href={`#${id}-star`} fill="none" stroke="hsl(var(--border))" strokeWidth="1.2" />
            <use href={`#${id}-star`} fill="hsl(var(--accent))" clipPath={`url(#${id}-fill-${i})`} />
          </g>
        ))}
      </svg>
      <span className="caption text-muted-foreground">{value.toString().replace('.', ',')} / 5</span>
    </div>
  );
}

// Coupe d'une planche : cernes de croissance — repère pour la section indicateurs.
export function GrowthRings({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" fill="none" stroke="hsl(var(--accent))">
      {[54, 46, 39, 31, 24, 17, 11, 6].map((r, i) => (
        <ellipse key={r} cx={62 - i * 0.6} cy={58 + i * 0.4} rx={r} ry={r * 0.92} strokeWidth={i % 3 === 0 ? 1.4 : 0.7} opacity={0.35 + i * 0.07} />
      ))}
      <line x1="62" y1="58" x2="112" y2="40" strokeWidth="0.8" opacity="0.6" />
    </svg>
  );
}

