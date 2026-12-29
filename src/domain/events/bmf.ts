import { getDivision, getFighter, totalRecord, type Career } from '../career/career.ts';
import { daysBetween } from '../calendar/gameDate.ts';
import type { Random } from '../random/random.ts';
import type { Bout, FightEvent } from './event.ts';

/** O cinturão BMF é do UFC e não tem categoria fixa: aparece de vez em quando, num evento grande. */
export const BMF_ORG = 'ufc';
const MIN_GAP_DAYS = 180;
/** Chance em cada evento grande depois do intervalo mínimo. */
const CHANCE = 0.4;
const RANKED = 15;
/** Se o dono não o coloca em jogo por esse tempo, outros dois disputam o cinturão. */
const MAX_REIGN_DAYS = 540;

const daysSinceLast = ({ bmf }: Career, { date }: FightEvent) => daysBetween(bmf.lastDate, date);

export function canHostBmf(career: Career, event: FightEvent): boolean {
  return (
    event.orgId === BMF_ORG &&
    event.tier !== 'fightNight' &&
    daysSinceLast(career, event) >= MIN_GAP_DAYS &&
    !career.events.some(({ isDone, bouts }) => !isDone && bouts.some(({ isBmf }) => isBmf))
  );
}

/** Quem pode aceitar a luta: ranqueados da divisão, sem contar o campeão dela. */
const contendersOf = (career: Career, divisionId: string) =>
  getDivision(career, BMF_ORG, divisionId).ladder.order.slice(0, RANKED);

/** Sem estatística de nocaute nos dados, "porradeiro" é quem tem mais lutas na carreira. */
const mileage = (career: Career, id: string) => {
  const { wins, losses, draws } = totalRecord(getFighter(career, id));
  return wins + losses + draws;
};

export function pickBmfBout(
  career: Career,
  event: FightEvent,
  isFree: (id: string) => boolean,
  random: Random,
): Bout | null {
  if (!canHostBmf(career, event) || random() >= CHANCE) return null;
  const { championId } = career.bmf;
  const divisions = career.divisions.filter(({ orgId, id }) => orgId === BMF_ORG && !id.startsWith('womens-'));
  const isVacant = championId === null || daysSinceLast(career, event) >= MAX_REIGN_DAYS;
  const options = divisions.flatMap(({ id: divisionId }) => {
    const free = contendersOf(career, divisionId)
      .filter(isFree)
      .sort((a, b) => mileage(career, b) - mileage(career, a));
    const [first, second] = isVacant ? free : [championId, ...free.filter((id) => id !== championId)];
    const isValid = first && second && (isVacant || free.includes(first));
    return isValid ? [{ divisionId, redId: first, blueId: second }] : [];
  });
  const option = options[Math.floor(random() * options.length)];
  return option ? { ...option, isTitleFight: false, isBmf: true, rounds: 5, result: null } : null;
}
