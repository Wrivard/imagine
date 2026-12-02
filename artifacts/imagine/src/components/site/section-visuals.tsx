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

// Schéma indicatif du territoire — non à l'échelle.
export function AreaSketch({ className = '' }: { className?: string }) {
  const pts: [number, number, string][] = [
    [118, 96, 'Montréal'], [96, 82, 'Outremont'], [88, 104, 'Westmount'], [104, 66, 'Mont-Royal'],
    [210, 92, 'Boucherville'], [196, 132, 'Longueuil'], [172, 158, 'Saint-Lambert'], [162, 190, 'Brossard'],
    [262, 128, 'Saint-Bruno'], [256, 92, 'Sainte-Julie'], [130, 228, 'Candiac'],
  ];
  return (
    <svg viewBox="0 0 320 260" className={className} role="img" aria-label="Schéma indicatif du territoire desservi, non à l’échelle">
      <path d="M40 70 C80 40 150 40 170 70 C185 95 150 130 110 130 C70 130 30 105 40 70Z" fill="hsl(var(--secondary))" />
      <path d="M0 210 C70 190 120 150 160 120 C200 92 250 70 320 40" fill="none" stroke="hsl(var(--wood))" strokeWidth="14" strokeLinecap="round" opacity=".35" />
      <path d="M0 210 C70 190 120 150 160 120 C200 92 250 70 320 40" fill="none" stroke="hsl(var(--wood))" strokeWidth="1" strokeDasharray="3 5" />
      {pts.map(([x, y, n], i) => (
        <g key={n}>
          <circle cx={x} cy={y} r={i === 0 ? 5 : 3} fill={i === 0 ? 'hsl(var(--accent))' : 'hsl(var(--foreground))'} />
          <text x={x + 7} y={n === 'Sainte-Julie' ? y + 17 : n === 'Boucherville' ? y - 7 : y + 4} fontSize="9.5" fill="hsl(var(--muted-foreground))" fontFamily="var(--app-font-sans)">{n}</text>
        </g>
      ))}
      <text x="310" y="30" textAnchor="end" fontSize="9" fill="hsl(var(--muted-foreground))" fontStyle="italic" fontFamily="var(--app-font-serif)">fleuve Saint-Laurent</text>
    </svg>
  );
}
