export type Check = (value: unknown) => boolean;
export type Shape = Record<string, Check>;

export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
export const isText = (value: unknown): value is string => typeof value === 'string';
export const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
export const isCount: Check = (value) => Number.isInteger(value) && (value as number) >= 0;
export const isFlag: Check = (value) => typeof value === 'boolean';
export const isNullOr =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const isOneOf =
  (...options: unknown[]): Check =>
  (value) =>
    options.includes(value);
export const isListOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
export const isMapOf =
  (check: Check): Check =>
  (value) =>
    isObject(value) && Object.values(value).every(check);
export const isDate: Check = (value) =>
  isText(value) && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
export const matches =
  (shape: Shape): Check =>
  (value) =>
    isObject(value) && Object.entries(shape).every(([key, check]) => check(value[key]));

export const isRecord = matches({ wins: isCount, losses: isCount, draws: isCount, noContests: isCount });
export const isLadder = matches({ championId: isNullOr(isText), order: isListOf(isText) });

// Campos presentes em todas as versões do save.
export const FIGHTER: Shape = {
  id: isText,
  name: isText,
  nickname: isNullOr(isText),
  country: isNullOr(isText),
  age: isNullOr(isCount),
  heightCm: isNullOr(isCount),
  ovr: isNumber,
  realRecord: isRecord,
  gameRecord: isRecord,
};
export const FIGHT: Shape = {
  id: isText,
  date: isDate,
  opponentId: isText,
  rounds: isOneOf(3, 5),
  isTitleFight: isFlag,
};
export const RESULT: Shape = {
  ...FIGHT,
  outcome: isOneOf('win', 'loss', 'draw', 'nc'),
  origin: isOneOf('simulated', 'manual', 'played'),
  winProbability: isNumber,
  seed: isCount,
  positionBefore: isCount,
  positionAfter: isCount,
};
export const CAREER: Shape = {
  saveId: isText,
  revision: isCount,
  datasetVersion: isText,
  dataDate: isDate,
  athleteId: isText,
  seed: isCount,
  gameDate: isDate,
  updatedAt: isText,
};
