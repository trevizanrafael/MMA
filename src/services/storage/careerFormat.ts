import { CAREER_SCHEMA, type Career } from '../../domain/career/career';

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string';
const isNullOr = (check: (value: unknown) => boolean) => (value: unknown) => value === null || check(value);
const isCount = (value: unknown) => Number.isInteger(value) && (value as number) >= 0;
const isNumber = (value: unknown) => typeof value === 'number' && Number.isFinite(value);
const isOneOf = (...options: unknown[]) => (value: unknown) => options.includes(value);
const isDate = (value: unknown) =>
  isText(value) && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

type Shape = Record<string, (value: unknown) => boolean>;
const matches = (shape: Shape) => (value: unknown) =>
  isObject(value) && Object.entries(shape).every(([key, check]) => check(value[key]));

const isRecord = matches({ wins: isCount, losses: isCount, draws: isCount, noContests: isCount });
const isFighter = matches({
  id: isText,
  name: isText,
  nickname: isNullOr(isText),
  country: isNullOr(isText),
  age: isNullOr(isCount),
  heightCm: isNullOr(isCount),
  ovr: isNumber,
  realRecord: isRecord,
  gameRecord: isRecord,
});
const FIGHT: Shape = {
  id: isText,
  date: isDate,
  opponentId: isText,
  rounds: isOneOf(3, 5),
  isTitleFight: isOneOf(true, false),
};
const isResult = matches({
  ...FIGHT,
  outcome: isOneOf('win', 'loss', 'draw'),
  origin: isOneOf('simulated', 'manual'),
  winProbability: isNumber,
  seed: isCount,
  positionBefore: isCount,
  positionAfter: isCount,
});
const isCareerShape = matches({
  saveId: isText,
  revision: isCount,
  datasetVersion: isText,
  dataDate: isDate,
  orgName: isText,
  division: matches({ name: isText, limitKg: isNumber }),
  realRankedCount: isCount,
  athleteId: isText,
  seed: isCount,
  gameDate: isDate,
  updatedAt: isText,
  fighters: (value) => isObject(value) && Object.entries(value).every(([id, f]) => isFighter(f) && (f as { id: string }).id === id),
  ladder: matches({ championId: isNullOr(isText), order: (value) => Array.isArray(value) && value.every(isText) }),
  nextFight: matches(FIGHT),
  history: (value) => Array.isArray(value) && value.every(isResult),
});

export type ParsedCareer = { ok: true; career: Career } | { ok: false; reason: 'newer' | 'invalid' };

/** Confere formato e referências antes de confiar num save, venha do banco ou de um arquivo. */
export function parseCareer(data: unknown): ParsedCareer {
  if (!isObject(data)) return { ok: false, reason: 'invalid' };
  if (isNumber(data.schemaVersion) && (data.schemaVersion as number) > CAREER_SCHEMA) {
    return { ok: false, reason: 'newer' };
  }
  if (data.schemaVersion !== CAREER_SCHEMA || !isCareerShape(data)) return { ok: false, reason: 'invalid' };
  const career = data as unknown as Career;
  const { championId, order } = career.ladder;
  const placed = championId === null ? order : [championId, ...order];
  const known = (id: string) => Object.hasOwn(career.fighters, id);
  const isConsistent =
    new Set(placed).size === placed.length &&
    placed.length === Object.keys(career.fighters).length &&
    placed.every(known) &&
    known(career.athleteId) &&
    [career.nextFight, ...career.history].every(({ opponentId }) => known(opponentId) && opponentId !== career.athleteId);
  return isConsistent ? { ok: true, career } : { ok: false, reason: 'invalid' };
}
