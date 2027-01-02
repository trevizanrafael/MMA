import { CAREER_SCHEMA, type Career } from '../../domain/career/career';
import { AGE, BASES, MAX_NAME } from '../../domain/athlete/profile';
import { DECISIONS, isValidEnding, STOPPAGES, SUBMISSIONS } from '../../domain/fight/ending';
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
  result: isOneOf('red', 'blue', 'draw', 'nc', null),
});
const isCard: (value: unknown) => boolean = (value) => Array.isArray(value) && value.length === 2 && value.every(isCount);
const isStoppage = matches({ method: isOneOf(...STOPPAGES), round: isCount, second: isCount, submission: isOneOf(...SUBMISSIONS, null) });
const isDecision = matches({
  method: isOneOf('decision'),
  type: isOneOf(...DECISIONS),
  cards: isNullOr((value) => Array.isArray(value) && value.length === 3 && value.every(isCard)),
});
const isEnding = isNullOr((value) => isStoppage(value) || isDecision(value));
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
        outcome: isOneOf('win', 'loss', 'draw', 'nc', null),
        origin: isOneOf('simulated', 'manual', 'played', null),
        ending: isEnding,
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
      lastFight: isNullOr(matches({ date: isDate, opponentId: isText, outcome: isOneOf('win', 'loss', 'draw', 'nc') })),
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
  nextFight: isNullOr(matches({ ...FIGHT, isBmf: isFlag, eventName: isText })),
  history: isListOf(
    matches({
      ...RESULT,
      orgId: isText,
      divisionId: isText,
      ovrBefore: isNumber,
      ovrAfter: isNumber,
      isBmf: isFlag,
      eventName: isText,
      ending: isEnding,
      opponentPosition: isNullOr(isCount),
    }),
  ),
  contracts: isListOf(
    matches({
      orgId: isText,
      divisionId: isText,
      startDate: isDate,
      endDate: isNullOr(isDate),
      fights: isCount,
      fought: isCount,
      isRenewal: isFlag,
    }),
  ),
  offers: isListOf(matches({ orgId: isText, fights: isCount, kind: isOneOf('renewal', 'invite', 'lastChance') })),
  refusals: isListOf(matches({ orgId: isText, date: isDate })),
});

/**
 * Todo atleta está em alguma divisão (alguns, em duas), sem repetição dentro dela,
 * e toda luta marcada aponta para atletas da divisão em que acontece. Nas encerradas, alguém já pode ter trocado de liga.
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
  const exist = (ids: string[]) => ids.every((id) => everyone.has(id));
  const opponents = history.map(({ opponentId }) => opponentId);
  const open = career.contracts.filter(({ endDate }) => endDate === null);
  const isBooked =
    nextFight !== null &&
    open.length === 1 &&
    open[0]?.orgId === career.orgId &&
    nextFight.opponentId !== athleteId &&
    areIn(career.orgId, career.divisionId, [nextFight.opponentId]) &&
    events.some(
      ({ isDone, date, orgId, bouts }) =>
        !isDone && date === nextFight.date && orgId === career.orgId && bouts.some(({ redId }) => redId === athleteId),
    );
  const isFree = nextFight === null && open.length === 0 && career.contracts.length > 0;
  const orgs = new Set(career.organizations.map(({ id }) => id));
  return (
    members.size === divisions.length &&
    Object.entries(fighters).every(([id, fighter]) => fighter.id === id && everyone.has(id)) &&
    areIn(career.orgId, career.divisionId, [athleteId]) &&
    exist(opponents) &&
    history.every(({ ending, outcome, rounds }) => ending === null || isValidEnding(ending, outcome, rounds)) &&
    (isBooked || isFree) &&
    [...career.contracts, ...career.offers].every(({ orgId }) => orgs.has(orgId)) &&
    !opponents.includes(athleteId) &&
    (career.bmf.championId === null || everyone.has(career.bmf.championId)) &&
    pendingResults.every((item) => areIn(item.orgId, item.divisionId, [item.winnerId, item.loserId])) &&
    events.every(({ orgId, isDone, bouts }) =>
      bouts.every(({ divisionId, redId, blueId }) =>
        isDone ? members.has(keyOf(orgId, divisionId)) && exist([redId, blueId]) : areIn(orgId, divisionId, [redId, blueId]),
      ),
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
