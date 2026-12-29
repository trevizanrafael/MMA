import { totalRecord, type CareerDivision, type CareerFighter } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { formatRecord } from '../../domain/fighter/record';
import { formatHeight, formatPercent, formatPosition } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import type { Comparison } from './Stage';

/** Medidas dos dois atletas antes da luta. `chance` é a do canto vermelho. */
export function compare(
  red: CareerFighter,
  blue: CareerFighter,
  { ladder }: CareerDivision,
  chance: number,
): Comparison['rows'] {
  const rounded = Math.round(chance * 100) / 100;
  const both = (label: string, read: (fighter: CareerFighter) => string | number) =>
    [label, read(red), read(blue)] as const;
  return [
    ['Chance', formatPercent(rounded), formatPercent(1 - rounded)],
    [...both('OVR', ({ ovr }) => ovr)],
    [...both(t.career.record, (fighter) => formatRecord(totalRecord(fighter)))],
    [...both('Ranking', ({ id }) => formatPosition(positionOf(ladder, id)))],
    [...both('Idade', ({ age }) => age ?? t.noData)],
    // Atleta criado ou fictício não tem altura.
    ...(red.heightCm || blue.heightCm
      ? [[...both('Altura', ({ heightCm }) => (heightCm ? formatHeight(heightCm) : t.noData))] as [string, string | number, string | number]]
      : []),
  ];
}
