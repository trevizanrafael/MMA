const BULBS = Array.from({ length: 17 }, (_, index) => {
  const x = index * 90;
  // Dois varais de lâmpadas, presos nas pontas e no poste do meio.
  const swing = (x % 720) / 720;
  return { x, y: 150 + 4 * 78 * swing * (1 - swing) };
});
const SHIRTS = [
  [905, '#e8e4d2'],
  [1010, '#c9271b'],
  [1115, '#f2c230'],
  [1220, '#2d6cc9'],
] as const;
/** Cabeças de quem assiste por cima do muro; algumas filmam. */
const NEIGHBOURS = [
  [90, 0], [170, 1], [245, 0], [330, 1], [470, 0], [560, 0], [650, 1], [790, 0], [870, 1], [1290, 0], [1370, 1],
] as const;
const CHAIRS = [120, 1230] as const;

function Neighbour({ x, isFilming }: { x: number; isFilming: boolean }) {
  return (
    <g transform={`translate(${x} ${388 + (x % 4) * 5})`}>
      <path d="M-34 62Q-34 24 0 24Q34 24 34 62Z" fill="#1c1a2b" />
      <circle r="21" cy="6" fill="#1c1a2b" />
      {isFilming && (
        <>
          <path d="M22 44L36 6" stroke="#1c1a2b" strokeWidth="11" />
          <rect x="24" y="-18" width="19" height="30" rx="3" fill="#dff1ff" />
        </>
      )}
    </g>
  );
}

function Dog() {
  return (
    <g transform="translate(1010 640)" fill="#c98a45">
      <path d="M10 62Q6 20 48 18L104 20Q128 26 124 62L122 104H108L104 70H50L44 104H30L28 72Z" />
      <path d="M122 30Q150 22 146 -8" fill="none" stroke="#c98a45" strokeWidth="9" strokeLinecap="round" />
      <path d="M-26 2Q-22 -22 6 -22Q34 -20 34 6Q32 28 8 28Q-4 28 -10 22L-34 18Q-38 8 -26 2Z" />
      <path d="M10 -20Q30 -34 36 -8L28 10Z" fill="#8f5a26" />
      <circle cx="-4" cy="-2" r="3.4" fill="#16110b" />
      <circle cx="-34" cy="11" r="5" fill="#16110b" />
      <path d="M28 24L36 44" stroke="#c9271b" strokeWidth="8" />
    </g>
  );
}

/** Ilustração própria: noite de luta num quintal, com varal, vizinhança no muro e um caramelo. */
export function BackyardArt() {
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="yard-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12142c" />
          <stop offset="1" stopColor="#5a3550" />
        </linearGradient>
        <radialGradient id="yard-ground" cx=".5" cy=".35" r=".7">
          <stop offset="0" stopColor="#c0814a" />
          <stop offset=".55" stopColor="#7a4a2c" />
          <stop offset="1" stopColor="#2c1a15" />
        </radialGradient>
        <radialGradient id="yard-bulb">
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffb648" stopOpacity="0" />
        </radialGradient>
        <pattern id="yard-bricks" width="72" height="44" patternUnits="userSpaceOnUse">
          <rect width="72" height="44" fill="#4f2a24" />
          <path d="M2 2h66v17H2zM-34 24h66v17H-34zM38 24h66v17H38z" fill="#8c4632" />
        </pattern>
        <linearGradient id="yard-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#150d18" stopOpacity=".1" />
          <stop offset="1" stopColor="#150d18" stopOpacity=".6" />
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#yard-sky)" />
      <circle cx="1220" cy="92" r="44" fill="#f4e7c4" />
      <path d="M0 330V250H130V200H270V286H400V236H560V320H720V262H850V216H1010V300H1150V240H1300V290H1440V430H0Z" fill="#221d38" />
      <path d="M48 276h22v26H48zM176 226h22v26h-22zM456 262h22v26h-22zM888 244h22v26h-22zM1196 268h22v26h-22z" fill="#f0b659" />
      <path d="M296 286V250h44v36M1050 300v-32h40v32" fill="#31608f" />
      {NEIGHBOURS.map(([x, isFilming]) => (
        <Neighbour key={x} x={x} isFilming={isFilming === 1} />
      ))}
      <rect y="440" width="1440" height="230" fill="url(#yard-bricks)" />
      <rect y="440" width="1440" height="230" fill="url(#yard-shade)" />
      <rect y="428" width="1440" height="18" fill="#a59a8d" />
      <path d="M0 662H1440V900H0Z" fill="url(#yard-ground)" />
      <ellipse cx="720" cy="800" rx="560" ry="92" fill="none" stroke="#efe0c0" strokeWidth="9" strokeDasharray="60 16" opacity=".55" />
      <path d="M850 474Q1075 500 1300 474" fill="none" stroke="#d8cdbd" strokeWidth="3" />
      {SHIRTS.map(([x, color]) => (
        <path key={x} d={`M${x - 24} 484L${x - 42} 508L${x - 28} 518L${x - 22} 510V566H${x + 22}V510L${x + 28} 518L${x + 42} 508L${x + 24} 484Q${x} 498 ${x - 24} 484Z`} fill={color} />
      ))}
      {CHAIRS.map((x) => (
        <path key={x} d={`M${x} 590h74l6 74h12v13h-10l8 62h-13l-8-48H${x + 4}l-8 48h-13l8-62h-10v-13h12zM${x + 14} 604v50M${x + 37} 604v50M${x + 60} 604v50`} fill="#e9ecee" stroke="#aab2b8" strokeWidth="3" />
      ))}
      <g fill="none" stroke="#17151b" strokeWidth="24">
        <ellipse cx="330" cy="700" rx="46" ry="20" />
        <ellipse cx="330" cy="672" rx="46" ry="20" />
        <ellipse cx="330" cy="644" rx="46" ry="20" />
      </g>
      <Dog />
      <path d="M720 150V440" stroke="#2a2331" strokeWidth="12" />
      <path d="M0 150Q360 306 720 150Q1080 306 1440 150" fill="none" stroke="#17151b" strokeWidth="4" />
      {BULBS.map(({ x, y }) => (
        <g key={x}>
          <circle cx={x} cy={y + 12} r="62" fill="url(#yard-bulb)" />
          <circle cx={x} cy={y + 12} r="9" fill="#fff0c2" />
        </g>
      ))}
    </svg>
  );
}
