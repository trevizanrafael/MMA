import { useId, type ReactNode } from 'react';
import { beltDesigns, type BeltDesign } from './beltDesigns';
import { Metal, Strap } from './beltParts';

const HOUSE_BELT = 'bmf';

/** Cinturão desenhado para o jogo: um por organização, mais o BMF. Nenhum copia a peça oficial. */
export function Belt({ orgId, isBmf = false, className }: { orgId: string; isBmf?: boolean; className?: string | undefined }) {
  // O React usa caracteres que não valem dentro de url(#...).
  const id = `belt${useId().replace(/[^a-z0-9]/gi, '')}`;
  const design = (isBmf ? undefined : beltDesigns[orgId]) ?? (beltDesigns[HOUSE_BELT] as BeltDesign);
  const plates: ReactNode = design.draw({ metal: `url(#${id}-m-a)`, bevel: `url(#${id}-m-b)`, dome: `url(#${id}-m-c)`, second: `url(#${id}-s-a)`, secondDome: `url(#${id}-s-c)` });
  return (
    <svg className={className} viewBox="-360 -150 720 300" aria-hidden="true">
      <defs>
        <Metal id={`${id}-m`} tones={design.metal} />
        <Metal id={`${id}-s`} tones={design.second} />
      </defs>
      <Strap id={id} leather={design.leather} stitch={design.stitch} />
      {plates}
    </svg>
  );
}
