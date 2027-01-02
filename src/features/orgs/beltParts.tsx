import type { ReactNode } from 'react';

export type Point = readonly [x: number, y: number];

/** Polígono regular centrado na origem; `turn` em frações de lado. */
export const polygon = (sides: number, radius: number, turn = 0.5) =>
  Array.from({ length: sides }, (_, index) => {
    const angle = ((index + turn) / sides) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius] as const;
  });

export const path = (points: readonly Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

/** Estrela ou engrenagem: alterna dois raios. */
export const burst = (tips: number, outer: number, inner: number) =>
  path(
    Array.from({ length: tips * 2 }, (_, index) => {
      const angle = (index / (tips * 2)) * Math.PI * 2 - Math.PI / 2;
      const radius = index % 2 ? inner : outer;
      return [Math.cos(angle) * radius, Math.sin(angle) * radius] as const;
    }),
  );

interface MetalProps {
  id: string;
  /** Do brilho à sombra. */
  tones: readonly [shine: string, light: string, body: string, shadow: string];
}

/** Dois degradês do mesmo metal, um contra o outro: é o que dá o chanfro. */
export function Metal({ id, tones: [shine, light, body, shadow] }: MetalProps) {
  const stops = [[0, shine], [0.18, light], [0.36, body], [0.5, shine], [0.62, body], [0.82, shadow], [1, light]] as const;
  return (
    <>
      <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
        {stops.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />)}
      </linearGradient>
      <linearGradient id={`${id}-b`} x1="1" y1="1" x2="0" y2="0">
        {stops.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />)}
      </linearGradient>
      <radialGradient id={`${id}-c`} cx=".4" cy=".3" r=".9">
        <stop offset="0" stopColor={light} />
        <stop offset=".55" stopColor={body} />
        <stop offset="1" stopColor={shadow} />
      </radialGradient>
    </>
  );
}

/** Pedra lapidada com garras. */
export function Gem({ at: [x, y], size, color }: { at: Point; size: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={size * 1.3} fill="#0b0906" opacity=".55" />
      <path d={path(polygon(8, size))} fill={color} />
      <path d={path(polygon(8, size * 0.56))} fill="#fff" opacity=".34" />
      <path d={`M${-size * 0.8} ${-size * 0.3}L${-size * 0.2} ${-size * 0.85}L${size * 0.1} ${-size * 0.3}Z`} fill="#fff" opacity=".85" />
      <path d={`M${size * 0.8} ${size * 0.35}L${size * 0.1} ${size * 0.9}L${size * 0.15} ${size * 0.4}Z`} fill="#000" opacity=".3" />
    </g>
  );
}

export const gems = (points: readonly Point[], size: number, colors: readonly string[]) =>
  points.map((at, index) => <Gem key={index} at={at} size={size} color={colors[index % colors.length] ?? '#fff'} />);

/** Letras em relevo: sombra, metal e um fio de luz. */
export function Relief({ y, size, fill, edge = '#1a0f02', children, width }: { y: number; size: number; fill: string; edge?: string; width?: number; children: string }) {
  const text = {
    textAnchor: 'middle' as const,
    fontFamily: "'Barlow Condensed', 'Arial Narrow', sans-serif",
    fontStyle: 'italic',
    fontWeight: 800,
    fontSize: size,
    ...(width ? { textLength: width, lengthAdjust: 'spacingAndGlyphs' as const } : {}),
  };
  return (
    <>
      <text {...text} x="0" y={y + size * 0.045} fill={edge} stroke={edge} strokeWidth={size * 0.09} strokeLinejoin="round">{children}</text>
      <text {...text} x="0" y={y} fill={fill}>{children}</text>
    </>
  );
}

/** Correia de couro com costura, fivelas de pressão e as pontas mais finas. */
export function Strap({ id, leather, stitch }: { id: string; leather: readonly [light: string, dark: string]; stitch: string }) {
  return (
    <>
      <linearGradient id={`${id}-strap`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={leather[0]} />
        <stop offset=".25" stopColor={leather[1]} />
        <stop offset=".8" stopColor={leather[1]} />
        <stop offset="1" stopColor={leather[0]} />
      </linearGradient>
      <path d="M-352-34C-250-58-190-84-100-92H100C190-84 250-58 352-34V34C250 58 190 84 100 92H-100C-190 84-250 58-352 34Z" fill={`url(#${id}-strap)`} />
      <path
        d="M-344-27C-250-49-190-75-100-83H100C190-75 250-49 344-27V27C250 49 190 75 100 83H-100C-190 75-250 49-344 27Z"
        fill="none" stroke={stitch} strokeWidth="2" strokeDasharray="7 5" opacity=".75"
      />
      {[-330, -312, 312, 330].map((x) => <circle key={x} cx={x} r="4.5" fill="#c9cdd2" stroke="#000" strokeOpacity=".5" />)}
    </>
  );
}

/** Repete uma placa lateral espelhada dos dois lados. */
export const bothSides = (x: number, plate: ReactNode, scale = 1) =>
  [-1, 1].map((side) => (
    <g key={side} transform={`translate(${side * x} 0) scale(${side * scale} ${scale})`}>
      {plate}
    </g>
  ));
