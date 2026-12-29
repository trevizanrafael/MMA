/** Data de jogo em YYYY-MM-DD, sem hora nem fuso. */
export type GameDate = `${number}-${number}-${number}`;

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MS_PER_DAY = 86_400_000;

const toUtc = (date: GameDate) => Date.parse(`${date}T00:00:00Z`);

export function formatGameDate(date: GameDate): string {
  const [year, month, day] = date.split('-').map(Number);
  return `${day} ${MONTHS[(month ?? 1) - 1]} ${year}`;
}

export const addDays = (date: GameDate, days: number) =>
  new Date(toUtc(date) + days * MS_PER_DAY).toISOString().slice(0, 10) as GameDate;

/** 0 = domingo, 6 = sábado. */
export const weekday = (date: GameDate) => new Date(toUtc(date)).getUTCDay();

export const daysBetween = (from: GameDate, to: GameDate) => Math.round((toUtc(to) - toUtc(from)) / MS_PER_DAY);
