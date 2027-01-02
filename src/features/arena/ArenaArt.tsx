import { SetPiece } from './SetPiece';
import styles from './Arena.module.css';

const LAMPS = [250, 480, 710, 940, 1170];
/** Câmeras da plateia, atrás do alambrado. */
const FLASHES = [
  [70, 520], [330, 590], [455, 500], [610, 560], [815, 510], [905, 600], [1090, 540], [1330, 575], [1400, 495],
] as const;

/** Ilustração própria: refletores da arena sobre a lona, com o alambrado ao fundo. */
export function ArenaArt({ className, orgId }: { className?: string | undefined; orgId?: string | null }) {
  return (
    <svg className={className} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="arena-beam" x1="0" y1="0" x2="0" y2="1">
          <stop className={styles.beamColor} offset="0" stopOpacity=".34" />
          <stop className={styles.beamColor} offset="1" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="arena-floor">
          <stop offset="0" stopColor="#87947f" />
          <stop offset=".55" stopColor="#3b4540" />
          <stop className={styles.floorEdge} offset="1" />
        </radialGradient>
        <linearGradient id="arena-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".5" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <pattern id="arena-mesh" width="34" height="34" patternUnits="userSpaceOnUse">
          <path d="M0 0L34 34M34 0L0 34" stroke="#5b6861" strokeWidth="1.6" />
        </pattern>
        <mask id="arena-mesh-mask">
          <rect y="330" width="1440" height="330" fill="url(#arena-fade)" />
        </mask>
      </defs>
      <rect className={styles.wall} width="1440" height="900" />
      {orgId && <SetPiece orgId={orgId} />}
      {FLASHES.map(([x, y], index) => (
        <circle key={x} className={styles.flash} style={{ animationDelay: `${index * -1.7}s` }} cx={x} cy={y} r="5" />
      ))}
      <ellipse cx="720" cy="800" rx="980" ry="210" fill="url(#arena-floor)" />
      <ellipse className={styles.floorGlow} cx="720" cy="800" rx="980" ry="210" />
      <g mask="url(#arena-mesh-mask)">
        <rect y="330" width="1440" height="330" fill="url(#arena-mesh)" />
      </g>
      <path d="M0 660H1440" stroke="#7b8781" strokeWidth="10" />
      <path d="M190 330V664M1250 330V664" stroke="#29312d" strokeWidth="20" />
      <path d="M0 40H1440M0 84H1440" stroke="#29312d" strokeWidth="7" />
      <path d={`M0 84${'l44 -44l44 44'.repeat(17)}`} fill="none" stroke="#29312d" strokeWidth="4" />
      {LAMPS.map((x, index) => {
        const target = 720 + (x - 720) * 0.45;
        return (
          <g key={x}>
            <path
              className={styles.beam}
              style={{ transformOrigin: `${x}px 112px`, animationDelay: `${index * -2.3}s` }}
              d={`M${x - 20} 112H${x + 20}L${target + 210} 830H${target - 210}Z`}
              fill="url(#arena-beam)"
            />
            <rect x={x - 26} y="84" width="52" height="26" fill="#29312d" />
            <rect x={x - 20} y="106" width="40" height="7" fill="#f6ffe2" />
          </g>
        );
      })}
    </svg>
  );
}
