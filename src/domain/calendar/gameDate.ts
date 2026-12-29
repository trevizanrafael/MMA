/** Data de jogo em YYYY-MM-DD, sem hora nem fuso. */
export type GameDate = `${number}-${number}-${number}`;

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MS_PER_DAY = 86_400_000;

const toUtc = (date: GameDate) => Date.parse(`${date}T00:00:00Z`);

export function formatGameDate(date: GameDate): string {
  const [year, month, day] = date.split('-').map(Number);
  return `${day} ${MONTHS[(month ?? 1) - 1]} ${year}`;
}

export const daysBetween = (from: GameDate, to: GameDate) => Math.round((toUtc(to) - toUtc(from)) / MS_PER_DAY);
