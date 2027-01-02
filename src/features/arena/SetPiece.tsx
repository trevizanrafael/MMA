import type { ReactNode } from 'react';
import { arenaLookOf } from '../orgs/orgTheme';
import { burst, path, polygon } from '../orgs/beltParts';
import styles from './Arena.module.css';

const RINGS = [330, 262, 196];

/** Arcos de neon com o número de lados da grade da organização. */
const neon = (shape: (radius: number) => ReactNode) => (
  <g transform="translate(720 400)" fill="none">
    {RINGS.map((radius, index) => (
      <g key={radius} className={index % 2 ? styles.neonSecond : styles.neon} style={{ animationDelay: `${index * -1.4}s` }}>
        {shape(radius)}
      </g>
    ))}
  </g>
);

/** Panos pendurados do teto, de cada lado da grade. */
const banners = (draw: (side: number) => ReactNode) =>
  [-1, 1].map((side) => (
    <g key={side} transform={`translate(${720 + side * 520} 110) scale(${side} 1)`}>
      {draw(side)}
    </g>
  ));

const ufc = (
  <>
    {banners(() => (
      <>
        <path className={styles.cloth} d="M-110 0H110V380L0 440L-110 380Z" />
        <path className={styles.trim} d="M-88 0V366L0 414L88 366V0" />
        <path className={styles.trim} d={path(polygon(8, 62))} transform="translate(0 190)" />
      </>
    ))}
    {neon((radius) => <path d={path(polygon(8, radius))} />)}
  </>
);

const pfl = (
  <>
    {[-1, 1].map((side) => (
      <g key={side} transform={`translate(720 0) scale(${side} 1)`}>
        {[0, 1, 2, 3].map((step) => (
          <path key={step} className={step % 2 ? styles.clothSecond : styles.cloth} d="M0 0H74L254 330L74 660H0L180 330Z" transform={`translate(${300 + step * 112} 0)`} opacity={1 - step * 0.16} />
        ))}
      </g>
    ))}
    {neon((radius) => <path d={path(polygon(10, radius, 0))} />)}
  </>
);

const one = (
  <>
    <g transform="translate(720 400)">
      {Array.from({ length: 36 }, (_, index) => (
        <path key={index} className={styles.ray} d="M0-345L26-1100H-26Z" transform={`rotate(${index * 10})`} opacity={index % 2 ? 0.5 : 1} />
      ))}
    </g>
    {neon((radius) => <circle r={radius} />)}
  </>
);

const ksw = (
  <>
    {[-1, 1].map((side) => (
      <g key={side} transform={`translate(${720 + side * 250} 560) scale(${side} 1)`}>
        {Array.from({ length: 11 }, (_, index) => (
          <path
            key={index} className={index % 2 ? styles.clothSecond : styles.feather} transform={`rotate(${-84 + index * 9.5})`}
            d={`M0-16Q${300 - index * 6}-44 ${560 - index * 18} 0Q${300 - index * 6} 30 0 16Z`}
          />
        ))}
      </g>
    ))}
    {neon((radius) => <path d={path(polygon(6, radius, 0))} />)}
  </>
);

/** Varal de bandeirinhas entre dois pontos, com a barriga que a corda faz. */
function Bunting({ y, sag, flags }: { y: number; sag: number; flags: number }) {
  return (
    <>
      <path d={`M0 ${y}Q720 ${y + sag * 2} 1440 ${y}`} fill="none" stroke="#5a4534" strokeWidth="3" />
      {Array.from({ length: flags }, (_, index) => {
        const along = (index + 0.5) / flags;
        const drop = y + 4 * sag * along * (1 - along);
        return <path key={index} className={styles[`flag${index % 4}`]} d="M-19 0H19V46L0 30L-19 46Z" transform={`translate(${along * 1440} ${drop}) rotate(${(0.5 - along) * 14})`} />;
      })}
    </>
  );
}

const viraLata = (
  <>
    <g className={styles.bricks}>
      {Array.from({ length: 13 }, (_, row) => <path key={row} d={`M0 ${130 + row * 42}H1440M${row % 2 ? 0 : 48} ${130 + row * 42}${'v42m96 -42'.repeat(15)}`} />)}
    </g>
    <g className={styles.graffiti} transform="translate(720 390)">
      <path d="M-64 96C-104 84-112 34-72 20C-50 12-38-34 0-34S50 12 72 20C112 34 104 84 64 96C40 104 24 84 0 84S-40 104-64 96Z" />
      {[[-108, -34, -24], [-44, -96, -8], [44, -96, 8], [108, -34, 24]].map(([x, y, turn]) => <ellipse key={x} rx="27" ry="40" transform={`translate(${x} ${y}) rotate(${turn})`} />)}
    </g>
    <path className={styles.neonSecond} d={burst(21, 262, 236)} transform="translate(720 390)" fill="none" />
    <Bunting y={120} sag={70} flags={22} />
    <Bunting y={190} sag={120} flags={22} />
  </>
);

const SETS: Readonly<Record<string, ReactNode>> = { ufc, pfl, one, ksw, 'vira-lata': viraLata };

/** O palco da organização: o que ela pendura em volta da grade e o nome correndo no painel de LED. */
export function SetPiece({ orgId }: { orgId: string }) {
  const set = SETS[orgId];
  if (!set) return null;
  const { name } = arenaLookOf(orgId);
  return (
    <g key={orgId} className={styles.set}>
      {set}
      <path className={styles.ledBoard} d="M0 596H1440V650H0Z" />
      <path className={styles.ledEdge} d="M0 596H1440M0 650H1440" />
      <g className={styles.led}>
        {Array.from({ length: 20 }, (_, index) => <text key={index} x={index * 180} y="639" textLength="120" lengthAdjust="spacingAndGlyphs">{name.toUpperCase()}</text>)}
      </g>
    </g>
  );
}
