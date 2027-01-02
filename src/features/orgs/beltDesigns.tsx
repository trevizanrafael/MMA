import type { ReactNode } from 'react';
import { bothSides, burst, Gem, gems, path, polygon, Relief } from './beltParts';

interface Paints {
  metal: string;
  bevel: string;
  dome: string;
  second: string;
  secondDome: string;
}

export interface BeltDesign {
  metal: readonly [string, string, string, string];
  second: readonly [string, string, string, string];
  leather: readonly [light: string, dark: string];
  stitch: string;
  draw: (paints: Paints) => ReactNode;
}

const GOLD = ['#fff6cf', '#f3cf73', '#c98f27', '#6b420b'] as const;
const SILVER = ['#ffffff', '#dfe5ea', '#98a3ad', '#4a535c'] as const;
const COPPER = ['#ffe9cc', '#f0a767', '#b2602a', '#5c2a0c'] as const;
const BLACK_LEATHER = ['#3c3b3d', '#131214'] as const;
const WHITE = '#e9f6ff';
const RUBY = '#e01030';

/** Fio de corda em volta da placa. */
const rope = (d: string, stroke: string, width = 5) => (
  <>
    <path d={d} fill="none" stroke="#1b1003" strokeWidth={width + 2} />
    <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeDasharray="5 2.5" />
  </>
);

/** Oito lados, como a grade: ouro, esmalte preto e rubis nos cantos. */
const ufc: BeltDesign['draw'] = ({ metal, bevel, dome }) => {
  const side = (
    <>
      <path d={path(polygon(8, 58))} fill={metal} />
      <path d={path(polygon(8, 50))} fill="#17100a" />
      <path d={path(polygon(8, 45))} fill={dome} />
      <path d={burst(8, 34, 15)} fill={bevel} stroke="#3c2404" strokeWidth="1.5" />
      <Gem at={[0, 0]} size={11} color={RUBY} />
    </>
  );
  return (
    <>
      {bothSides(262, side, 0.72)}
      {bothSides(176, side)}
      <path d={path(polygon(8, 148))} fill={metal} stroke="#2a1802" strokeWidth="2" />
      <path d={path(polygon(8, 138))} fill={bevel} />
      {rope(path(polygon(8, 124)), '#ffe9a8')}
      <path d={path(polygon(8, 112))} fill="#120d0b" />
      <path d={path(polygon(8, 104))} fill="none" stroke={metal} strokeWidth="3" />
      {polygon(8, 104).map(([x, y], index) => <path key={index} d={`M${x} ${y}L${x * 0.62} ${y * 0.62}`} stroke={metal} strokeWidth="2.5" />)}
      <path d={path(polygon(8, 66))} fill={dome} stroke="#3c2404" strokeWidth="2" />
      <path d="M-112-27H112L100 27H-100Z" fill={metal} stroke="#2a1802" strokeWidth="2" />
      <path d="M-102-20H102L93 20H-93Z" fill="#8d0f0a" />
      <Relief y={17} size={50} fill="#fff3cf">UFC</Relief>
      <Relief y={-62} size={22} fill="#ffe9a8">CAMPEÃO</Relief>
      <Relief y={77} size={18} fill="#ffe9a8">DO MUNDO</Relief>
      {gems(polygon(8, 131), 6.5, [RUBY, WHITE])}
    </>
  );
};

/** Decágono dentro de decágono: prata, esmalte azul e um fio vermelho. */
const pfl: BeltDesign['draw'] = ({ metal, bevel, second }) => {
  const side = (
    <>
      <path d="M-44-50H30L50 0L30 50H-44L-30 0Z" fill={metal} stroke="#0b1020" strokeWidth="2" />
      <path d="M-32-40H24L40 0L24 40H-32L-18 0Z" fill="#0f2f9a" />
      <path d="M-14-26H14L27 0L14 26H-14L-1 0Z" fill={bevel} />
      <path d="M-4-12H7L13 0L7 12H-4L2 0Z" fill="#d81326" />
    </>
  );
  return (
    <>
      {bothSides(268, side, 0.74)}
      {bothSides(184, side)}
      <path d={path(polygon(10, 146, 0))} fill={metal} stroke="#0b1020" strokeWidth="2" />
      <path d={path(polygon(10, 135, 0))} fill="#0c2784" />
      {polygon(10, 135, 0).map(([x, y], index) => <path key={index} d={`M${x} ${y}L${x * 0.76} ${y * 0.76}`} stroke={metal} strokeWidth="4" />)}
      <path d={path(polygon(10, 106, 0.5))} fill={bevel} stroke="#0b1020" strokeWidth="2" />
      <path d={path(polygon(10, 97, 0.5))} fill="#d81326" />
      <path d={path(polygon(10, 92, 0.5))} fill="#0a1a52" />
      {[...Array(5).keys()].map((index) => <path key={index} d={`M${-70 + index * 9} ${34 + index * 9}H${70 - index * 9}`} stroke={second} strokeWidth="3" opacity={0.9 - index * 0.14} />)}
      <Relief y={22} size={78} fill={metal} edge="#050b22">PFL</Relief>
      <Relief y={-52} size={20} fill="#dfe9ff" edge="#050b22">CAMPEÃO</Relief>
      {gems(polygon(10, 120.5, 0.5), 6, [WHITE, '#3c7bff'])}
    </>
  );
};

/** Placa redonda e maciça, coroa no topo, sete pedras vermelhas e fileiras de brancas nas laterais. */
const one: BeltDesign['draw'] = ({ metal, bevel, dome }) => {
  const rows = [-30, -15, 0, 15, 30].flatMap((y) => [-24, -8, 8, 24].map((x) => [x, y] as const));
  const side = (
    <>
      <path d="M-46-62H40Q56 0 40 62H-46Q-34 0-46-62Z" fill={metal} stroke="#2a1802" strokeWidth="2" />
      <path d="M-36-50H31Q44 0 31 50H-36Q-26 0-36-50Z" fill="#100c07" />
      {gems(rows, 5, [WHITE])}
    </>
  );
  const ruby = Array.from({ length: 7 }, (_, index) => {
    const angle = Math.PI * (0.08 + (index / 6) * 0.84);
    return [Math.cos(angle) * 117, Math.sin(angle) * 117] as const;
  });
  return (
    <>
      {bothSides(262, side, 0.74)}
      {bothSides(178, side)}
      <path d="M-74-104L-90-146L-46-124L-26-149L0-122L26-149L46-124L90-146L74-104Z" fill={metal} stroke="#2a1802" strokeWidth="2" />
      <circle r="134" cy="8" fill={metal} stroke="#2a1802" strokeWidth="2" />
      <circle r="125" cy="8" fill={bevel} />
      <circle r="106" cy="8" fill="none" stroke="#1b1003" strokeWidth="7" />
      <circle r="106" cy="8" fill="none" stroke="#ffe9a8" strokeWidth="5" strokeDasharray="5 2.5" />
      <circle r="98" cy="8" fill="#0f0c08" />
      {Array.from({ length: 24 }, (_, index) => <path key={index} d="M0-60L4-92H-4Z" transform={`translate(0 8) rotate(${index * 15})`} fill={metal} opacity=".55" />)}
      <circle r="62" cy="8" fill={dome} stroke="#3c2404" strokeWidth="2" />
      <path d="M-96-20H96V36H-96Z" fill="#0f0c08" stroke={metal} strokeWidth="4" />
      <Relief y={29} size={58} fill={metal}>ONE</Relief>
      <Relief y={-44} size={19} fill="#ffe9a8">CAMPEÃO</Relief>
      <g transform="translate(0 8)">{gems(ruby, 8, [RUBY])}</g>
      <Gem at={[0, -117]} size={8} color={WHITE} />
    </>
  );
};

const feathers = (count: number) =>
  Array.from({ length: count }, (_, index) => {
    const length = 92 - Math.abs(index - 2) * 9;
    return <path key={index} d={`M0-8Q${length * 0.55}-15 ${length} 0Q${length * 0.5} 11 0 8Z`} transform={`rotate(${-62 + index * 21})`} />;
  });

/** Asas de hussardo em prata abrindo de uma placa de seis lados, em vermelho e branco. */
const ksw: BeltDesign['draw'] = ({ metal, bevel, second }) => {
  const side = (
    <>
      <path d="M-40-46L0-60L40-46V46L0 60L-40 46Z" fill={metal} stroke="#1a0508" strokeWidth="2" />
      <path d="M-30-38L0-48L30-38V0H-30Z" fill="#f2f4f6" />
      <path d="M-30 0H30V38L0 48L-30 38Z" fill="#c40f2e" />
      <path d={burst(6, 20, 9)} fill={second} stroke="#3c2404" strokeWidth="1.5" />
    </>
  );
  return (
    <>
      {bothSides(276, side, 0.76)}
      {[-1, 1].map((wing) => (
        <g key={wing} transform={`translate(${wing * 96} 4) scale(${wing * 1.28} 1.28)`}>
          <g fill={metal} stroke="#2b1a20" strokeWidth="1.6">{feathers(7)}</g>
          <path d="M-8-30Q26-26 30 0Q26 30-8 36Z" fill={second} stroke="#3c2404" strokeWidth="1.5" />
        </g>
      ))}
      <path d={path(polygon(6, 142, 0))} fill={metal} stroke="#1a0508" strokeWidth="2" />
      <path d={path(polygon(6, 130, 0))} fill={second} />
      <path d={path(polygon(6, 121, 0))} fill={bevel} />
      <path d={path(polygon(6, 108, 0))} fill="#a30d27" />
      <path d="M-93.5-54L0-108L93.5-54V-10H-93.5Z" fill="#f2f4f6" />
      <path d="M-112-26H112V34H-112Z" fill={metal} stroke="#1a0508" strokeWidth="2" />
      <path d="M-104-19H104V27H-104Z" fill="#1a0a0e" />
      <Relief y={25} size={60} fill={metal} edge="#000">KSW</Relief>
      <Relief y={-46} size={22} fill="#a30d27" edge="#ffffff">CAMPEÃO</Relief>
      <path d={burst(5, 20, 8)} transform="translate(0 68)" fill={second} stroke="#3c2404" strokeWidth="1.5" />
      {gems(polygon(6, 126, 0), 7, [RUBY, WHITE])}
    </>
  );
};

const BONE = 'M-40-12C-48-34-74-30-70-10C-82-2-76 16-64 16C-58 30-40 26-38 12H38C40 26 58 30 64 16C76 16 82-2 70-10C74-30 48-34 40-12Z';

/** Tampinha de garrafa batida a martelo, ossos no lugar das placas e o caramelo no centro. */
const viraLata: BeltDesign['draw'] = ({ metal, bevel, dome, secondDome }) => (
  <>
    {bothSides(262, <path d={BONE} fill={secondDome} stroke="#2b1508" strokeWidth="3" />, 0.62)}
    {bothSides(182, <path d={BONE} transform="rotate(90)" fill={secondDome} stroke="#2b1508" strokeWidth="3" />, 0.78)}
    <path d={burst(21, 148, 130)} fill={metal} stroke="#2b1508" strokeWidth="3" strokeLinejoin="round" />
    <circle r="126" fill={bevel} />
    <circle r="112" fill="#17603b" />
    <circle r="104" fill="none" stroke="#f6d9a8" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
    <circle r="78" cy="-6" fill={dome} stroke="#2b1508" strokeWidth="3" />
    <g stroke="#2b1508" strokeWidth="4" strokeLinejoin="round">
      <path d="M-34-46C-60-60-70-34-62-6C-54-2-44-12-38-24Z" fill="#8a4a1c" />
      <path d="M34-46C60-60 70-34 62-6C54-2 44-12 38-24Z" fill="#8a4a1c" />
      <path d="M-40-34C-30-62 30-62 40-34C50-4 34 40 0 42C-34 40-50-4-40-34Z" fill="#d98b3f" />
      <path d="M-17 4C-24 30-12 41 0 41C12 41 24 30 17 4C8-8-8-8-17 4Z" fill="#f4dfc0" />
      <path d="M-10 2H10L0 13Z" fill="#1d0f06" />
      <path d="M0 13V22M-11 25Q0 32 11 25" fill="none" strokeLinecap="round" />
    </g>
    <circle cx="-17" cy="-15" r="6" fill="#1d0f06" />
    <circle cx="17" cy="-15" r="6" fill="#1d0f06" />
    <circle cx="-15" cy="-17" r="2" fill="#fff" />
    <circle cx="19" cy="-17" r="2" fill="#fff" />
    <path d="M-118 58H118L104 104H-104Z" fill={metal} stroke="#2b1508" strokeWidth="3" />
    <Relief y={94} size={38} fill="#fff1d8" edge="#2b1508" width={184}>VIRA-LATA</Relief>
    <Relief y={-88} size={18} fill="#ffe2b0" edge="#0b2c1b">CAMPEÃO</Relief>
  </>
);

/** O BMF não é de liga nenhuma: aço escurecido, tachas e uma caveira. */
const bmf: BeltDesign['draw'] = ({ metal, bevel, second }) => {
  const side = (
    <>
      <path d="M-40-54L44-40L34 40L-40 54L-28 0Z" fill={metal} stroke="#000" strokeWidth="2" />
      <path d="M-26-38L32-29L24 29L-26 38L-16 0Z" fill="#0d0d0f" />
      <path d="M-8-20L20 0L-8 20L0 0Z" fill={second} />
    </>
  );
  return (
    <>
      {bothSides(266, side, 0.74)}
      {bothSides(182, side)}
      <path d={burst(16, 150, 122)} fill={metal} stroke="#000" strokeWidth="2" />
      <circle r="117" fill={bevel} />
      <circle r="104" fill="#0d0d0f" />
      <circle r="98" fill="none" stroke={second} strokeWidth="3" />
      <g transform="translate(0 -40) scale(1.05)">
        <path d="M-38 6C-44-46 44-46 38 6L28 18V34H-28V18Z" fill={metal} stroke="#000" strokeWidth="2" />
        <path d="M-27-2L-7 4L-11 15L-25 12ZM27-2L7 4L11 15L25 12ZM-5 20L0 10L5 20Z" fill="#0d0d0f" />
        <path d="M-16 24V34M-5 24V34M5 24V34M16 24V34" stroke="#0d0d0f" strokeWidth="3" />
      </g>
      <path d="M-116 10H116L106 66H-106Z" fill={metal} stroke="#000" strokeWidth="2" />
      <path d="M-106 17H106L98 59H-98Z" fill="#0d0d0f" />
      <Relief y={58} size={56} fill={second} edge="#000">BMF</Relief>
      {gems(polygon(16, 110.5, 0.5).filter(([, y]) => y < -20 || y > 76), 4.5, [WHITE])}
    </>
  );
};

export const beltDesigns: Readonly<Record<string, BeltDesign>> = {
  ufc: { metal: GOLD, second: SILVER, leather: BLACK_LEATHER, stitch: '#8d7440', draw: ufc },
  pfl: { metal: SILVER, second: ['#ffd9dc', '#ff5a66', '#d81326', '#6c0712'], leather: ['#33405f', '#0c1224'], stitch: '#8fb0ff', draw: pfl },
  one: { metal: GOLD, second: SILVER, leather: ['#333130', '#0b0b0b'], stitch: '#d9b65a', draw: one },
  ksw: { metal: SILVER, second: GOLD, leather: ['#7a1a2c', '#3b0712'], stitch: '#f0d9dd', draw: ksw },
  'vira-lata': { metal: COPPER, second: ['#ffffff', '#f7ecd6', '#dcc8a2', '#8f7447'], leather: ['#9a5f34', '#4f2b14'], stitch: '#f0c590', draw: viraLata },
  bmf: { metal: ['#f4f6f8', '#9aa1a8', '#4f555b', '#17191c'], second: GOLD, leather: BLACK_LEATHER, stitch: '#9aa1a8', draw: bmf },
};
