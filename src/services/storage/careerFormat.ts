import { CAREER_SCHEMA, type Career } from '../../domain/career/career';
import { AGE, BASES, MAX_NAME } from '../../domain/athlete/profile';
import { isImageData } from '../images/imageData';
import {
  CAREER,
  FIGHT,
  FIGHTER,
  isCount,
  isDate,
  isFlag,
  isLadder,
  isListOf,
  isMapOf,
  isNullOr,
  isNumber,
  isObject,
  isOneOf,
  isText,
  matches,
  RESULT,
} from './shape';

const isBout = matches({
  divisionId: isText,
  redId: isText,
  blueId: isText,
  isTitleFight: isFlag,
  isBmf: isFlag,
  rounds: isOneOf(3, 5),
  result: isOneOf('red', 'blue', 'draw', null),
});
const isShortText = (value: unknown) => isText(value) && value.length > 0 && value.length <= MAX_NAME;
const isPlaceName = (value: unknown) => isText(value) && value.length <= 120;
const isCreated = matches({
  firstName: isShortText,
  lastName: isShortText,
  nickname: isNullOr(isShortText),
  origin: matches({
    countryCode: (value) => isText(value) && /^[A-Z]{2}$/.test(value),
    country: isPlaceName,
    region: isNullOr(isPlaceName),
    city: isPlaceName,
  }),
  stance: isOneOf('right', 'left'),
  base: isOneOf(...BASES),
  age: (value) => isNumber(value) && Number.isInteger(value) && value >= AGE.min && value <= AGE.max,
  gym: isNullOr(matches({ name: isShortText, logo: isNullOr(isImageData) })),
  photo: isNullOr(isImageData),
  isPro: isFlag,
  backyard: (value) =>
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      matches({
        id: isText,
        date: isDate,
        place: isText,
        opponent: matches({ name: isText, nickname: isText, ovr: isNumber }),
        winProbability: isNumber,
        seed: isCount,
        outcome: isOneOf('win', 'loss', 'draw', null),
        origin: isOneOf('simulated', 'manual', null),
      }),
    ),
});

const isCareerShape = matches({
  ...CAREER,
  created: isNullOr(isCreated),
  orgId: isText,
  divisionId: isText,
  rankingDate: isDate,
  organizations: isListOf(matches({ id: isText, name: isText, isFictional: isFlag, eventCount: isCount, nextEventDate: isDate })),
  divisions: isListOf(
    matches({
      id: isText,
      orgId: isText,
      name: isText,
      limitKg: isNumber,
      realRankedCount: isCount,
      ladder: isLadder,
      movement: isMapOf(isNumber),
    }),
  ),
  bmf: matches({ championId: isNullOr(isText), lastDate: isDate }),
  fighters: isMapOf(
    matches({
      ...FIGHTER,
      kind: isOneOf('real', 'fictional', 'created'),
      lastFight: isNullOr(matches({ date: isDate, opponentId: isText, outcome: isOneOf('win', 'loss', 'draw') })),
    }),
  ),
  events: isListOf(
    matches({
      id: isText,
      orgId: isText,
      name: isText,
      tier: isOneOf('fightNight', 'main', 'historic'),
      date: isDate,
      isDone: isFlag,
      bouts: isListOf(isBout),
    }),
  ),
  pendingResults: isListOf(
    matches({ orgId: isText, divisionId: isText, winnerId: isText, loserId: isText, isTitleFight: isFlag }),
  ),
  nextFight: matches({ ...FIGHT, isBmf: isFlag, eventName: isText }),
  history: isListOf(matches({ ...RESULT, ovrBefore: isNumber, ovrAfter: isNumber, isBmf: isFlag, eventName: isText })),
});

/**
 * Todo atleta está em alguma divisão (alguns, em duas), sem repetição dentro dela,
 * e toda luta aponta para atletas da divisão em que acontece.
 */
function isConsistent(career: Career): boolean {
  const { athleteId, nextFight, history, events, pendingResults, fighters, divisions } = career;
  const keyOf = (orgId: string, divisionId: string) => `${orgId}/${divisionId}`;
  const members = new Map<string, Set<string>>();
  for (const { id, orgId, ladder } of divisions) {
    const ids = ladder.championId === null ? ladder.order : [ladder.championId, ...ladder.order];
    const unique = new Set(ids);
    if (unique.size !== ids.length || !ids.every((fighterId) => Object.hasOwn(fighters, fighterId))) return false;
    members.set(keyOf(orgId, id), unique);
  }
  const everyone = new Set([...members.values()].flatMap((ids) => [...ids]));
  const areIn = (orgId: string, divisionId: string, ids: string[]) =>
    ids.every((id) => members.get(keyOf(orgId, divisionId))?.has(id));
  const opponents = [nextFight, ...history].map(({ opponentId }) => opponentId);
  return (
    members.size === divisions.length &&
    Object.entries(fighters).every(([id, fighter]) => fighter.id === id && everyone.has(id)) &&
    areIn(career.orgId, career.divisionId, [athleteId, ...opponents]) &&
    !opponents.includes(athleteId) &&
    (career.bmf.championId === null || everyone.has(career.bmf.championId)) &&
    pendingResults.every((item) => areIn(item.orgId, item.divisionId, [item.winnerId, item.loserId])) &&
    events.every(({ orgId, bouts }) =>
      bouts.every(({ divisionId, redId, blueId }) => areIn(orgId, divisionId, [redId, blueId])),
    ) &&
    events.some(
      ({ isDone, date, orgId, bouts }) =>
        !isDone && date === nextFight.date && orgId === career.orgId && bouts.some(({ redId }) => redId === athleteId),
    )
  );
}

export type ParsedCareer = { ok: true; career: Career } | { ok: false; reason: 'newer' | 'invalid' };

/** Confere formato e referências antes de confiar num save, venha do banco ou de um arquivo. */
export function parseCareer(data: unknown): ParsedCareer {
  if (!isObject(data)) return { ok: false, reason: 'invalid' };
  if (isNumber(data.schemaVersion) && data.schemaVersion > CAREER_SCHEMA) return { ok: false, reason: 'newer' };
  if (data.schemaVersion !== CAREER_SCHEMA || !isCareerShape(data)) return { ok: false, reason: 'invalid' };
  const career = data as unknown as Career;
  return isConsistent(career) ? { ok: true, career } : { ok: false, reason: 'invalid' };
}
