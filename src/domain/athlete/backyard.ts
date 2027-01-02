import { addDays, weekday, type GameDate } from '../calendar/gameDate.ts';
import { getFighter, ownDivision, type Career, type CareerFighter } from '../career/career.ts';
import type { CareerFight } from '../career/fights.ts';
import { winProbability } from '../career/odds.ts';
import { stepDay } from '../events/week.ts';
import type { FightChoice } from '../fight/choice.ts';
import { isValidEnding } from '../fight/ending.ts';
import { EMPTY_RECORD, RESULT_FOR_RED } from '../fighter/record.ts';
import { createRandom, deriveSeed, pick, randomInt } from '../random/random.ts';
import { inventName, NICKNAMES } from './names.ts';
import type { BackyardFight } from './profile.ts';

/** Na terceira noite, o convite vem mesmo sem vitória: perder não encerra a carreira. */
export const MAX_NIGHTS = 3;
export const BACKYARD_ORG = 'quintal';
export const BACKYARD_ROUNDS = 3;
const OPPONENT_OVR = { min: 48, max: 57 };
const SATURDAY = 6;
const PLACES = ['Quintal da Dona Neide', 'Quintal do Carlão', 'Fundos da oficina do Beto', 'Quintal da Vó Zuleica'] as const;

const nextSaturday = (date: GameDate) => addDays(date, ((SATURDAY - weekday(date) + 6) % 7) + 1);

/** Proposta do empresário para o sábado seguinte. */
export function offerBackyardFight(career: Career): BackyardFight {
  const { created, seed } = career;
  if (!created) throw new Error('Só atleta criado luta no quintal');
  const number = created.backyard.length + 1;
  const id = `backyard-${number}`;
  const random = createRandom(deriveSeed(seed, id));
  const used = created.backyard.map(({ place }) => place);
  const taken = new Set(Object.values(career.fighters).map(({ name }) => name));
  const invent = () => inventName(random, career.divisionId.startsWith('womens-'), created.origin.country).name;
  let name = invent();
  while (taken.has(name)) name = invent();
  const opponent = {
    name,
    nickname: pick(random, NICKNAMES),
    ovr: randomInt(random, OPPONENT_OVR.min, OPPONENT_OVR.max),
  };
  return {
    id,
    date: nextSaturday(career.gameDate),
    place: pick(random, PLACES.filter((place) => !used.includes(place))),
    opponent,
    winProbability: winProbability(getFighter(career, career.athleteId).ovr, opponent.ovr),
    seed: deriveSeed(seed, `${id}-result`),
    outcome: null,
    origin: null,
    ending: null,
  };
}

export const isInBackyard = ({ created }: Career) => created !== null && !created.isPro;

/** O convite da liga regional chega depois de uma vitória ou da última noite. */
export function hasInvitation({ created }: Career): boolean {
  const last = created?.backyard.at(-1);
  if (!created || created.isPro || !last || last.outcome === null) return false;
  return last.outcome === 'win' || created.backyard.length >= MAX_NIGHTS;
}

/** Fecha a luta do quintal. Repetir o pedido devolve a mesma carreira. */
export function resolveBackyard(career: Career, fightId: string, choice: FightChoice): Career {
  const current = career.created?.backyard.at(-1);
  if (!isInBackyard(career) || current?.id !== fightId || current.outcome !== null) return career;
  const ending = choice.origin === 'simulated' ? null : (choice.ending ?? null);
  if (choice.origin !== 'simulated' && ending && !isValidEnding(ending, choice.outcome, BACKYARD_ROUNDS)) return career;
  const draft = structuredClone(career);
  const fight = draft.created?.backyard.at(-1);
  if (!draft.created || !fight) return career;
  const simulated = createRandom(fight.seed)() < fight.winProbability ? 'win' : 'loss';
  fight.outcome = choice.origin === 'simulated' ? simulated : choice.outcome;
  fight.origin = choice.origin;
  fight.ending = ending;
  // O resto do mundo continua lutando enquanto isso.
  while (draft.gameDate < fight.date) stepDay(draft);
  if (!hasInvitation(draft)) draft.created.backyard.push(offerBackyardFight(draft));
  return draft;
}

export function signWithRegional(career: Career): Career {
  if (!career.created || !hasInvitation(career)) return career;
  // O contrato começa a valer no dia da assinatura.
  const contracts = career.contracts.map((contract) => ({ ...contract, startDate: career.gameDate }));
  return { ...career, contracts, created: { ...career.created, isPro: true } };
}

/** O adversário existe só nesta noite: a transmissão recebe uma cópia da carreira com ele dentro. */
export function backyardBout(career: Career, fight: BackyardFight): { career: Career; bout: CareerFight } {
  const { opponent, outcome, ending } = fight;
  const rival: CareerFighter = {
    id: fight.id,
    ...opponent,
    country: null,
    age: null,
    heightCm: null,
    kind: 'fictional',
    realRecord: EMPTY_RECORD,
    gameRecord: EMPTY_RECORD,
    lastFight: null,
  };
  return {
    career: {
      ...career,
      fighters: { ...career.fighters, [rival.id]: rival },
      organizations: [{ id: BACKYARD_ORG, name: 'Luta informal', isFictional: true, eventCount: 0, nextEventDate: fight.date }],
      divisions: [{ ...ownDivision(career), orgId: BACKYARD_ORG }],
    },
    bout: {
      divisionId: career.divisionId,
      redId: career.athleteId,
      blueId: rival.id,
      isTitleFight: false,
      isBmf: false,
      rounds: BACKYARD_ROUNDS,
      result: outcome && RESULT_FOR_RED[outcome],
      date: fight.date,
      orgId: BACKYARD_ORG,
      eventName: fight.place,
      eventId: null,
      own: null,
      ending,
    },
  };
}
