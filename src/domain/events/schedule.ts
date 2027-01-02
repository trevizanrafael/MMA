import { REGIONAL_ORG } from '../athlete/regionalLeague.ts';
import { addDays, weekday, type GameDate } from '../calendar/gameDate.ts';
import type { EventTier, FightEvent, OrgState } from './event.ts';

interface CardPlan {
  bouts: number;
  /** Quantidades possíveis de disputas de cinturão; repetir um número o deixa mais provável. */
  titles: readonly number[];
}

const NO_TITLES = [0];
const USUAL_TITLES = [2, 2, 1];
const HISTORIC_TITLES = [3];

export interface OrgSchedule {
  /** 0 = domingo, 6 = sábado. Cada organização tem o seu dia. */
  weekday: number;
  everyWeeks: number;
  /** De quantos em quantos eventos vem um evento grande. */
  mainEvery: number;
  names: { main: string; fightNight: string };
  /** Primeiro número de cada série dentro do jogo. */
  firstNumbers: { main: number; fightNight: number };
  cards: Record<EventTier, CardPlan>;
}

const UFC: OrgSchedule = {
  weekday: 6,
  everyWeeks: 1,
  mainEvery: 4,
  names: { main: 'UFC', fightNight: 'UFC Fight Night' },
  // Continuam a contagem real do fim de dezembro de 2026.
  firstNumbers: { main: 336, fightNight: 296 },
  cards: {
    fightNight: { bouts: 12, titles: NO_TITLES },
    main: { bouts: 13, titles: USUAL_TITLES },
    historic: { bouts: 14, titles: HISTORIC_TITLES },
  },
};

const PFL: OrgSchedule = {
  weekday: 4,
  everyWeeks: 1,
  mainEvery: 4,
  names: { main: 'PFL', fightNight: 'PFL Fight Night' },
  firstNumbers: { main: 1, fightNight: 1 },
  cards: {
    fightNight: { bouts: 6, titles: NO_TITLES },
    main: { bouts: 8, titles: USUAL_TITLES },
    historic: { bouts: 10, titles: HISTORIC_TITLES },
  },
};

/** O elenco de MMA do ONE é pequeno: com evento toda semana, todos lutariam sem parar. */
const ONE: OrgSchedule = {
  weekday: 5,
  everyWeeks: 2,
  mainEvery: 3,
  names: { main: 'ONE Championship', fightNight: 'ONE Fight Night' },
  firstNumbers: { main: 1, fightNight: 51 },
  cards: {
    fightNight: { bouts: 4, titles: NO_TITLES },
    main: { bouts: 5, titles: USUAL_TITLES },
    historic: { bouts: 6, titles: HISTORIC_TITLES },
  },
};

/** O KSW faz um evento numerado por mês, sem série menor. Continua a contagem real: o 124 foi em dezembro de 2026. */
const KSW: OrgSchedule = {
  weekday: 6,
  everyWeeks: 4,
  mainEvery: 1,
  names: { main: 'KSW', fightNight: 'KSW' },
  firstNumbers: { main: 125, fightNight: 125 },
  cards: {
    fightNight: { bouts: 9, titles: NO_TITLES },
    main: { bouts: 9, titles: [1, 1, 2] },
    historic: { bouts: 10, titles: HISTORIC_TITLES },
  },
};

/** Liga regional fictícia, onde começa quem cria o próprio atleta. */
const REGIONAL: OrgSchedule = {
  weekday: 0,
  everyWeeks: 1,
  mainEvery: 4,
  names: { main: 'Circuito Vira-Lata', fightNight: 'Vira-Lata na Quadra' },
  firstNumbers: { main: 12, fightNight: 41 },
  cards: {
    fightNight: { bouts: 6, titles: NO_TITLES },
    main: { bouts: 8, titles: USUAL_TITLES },
    historic: { bouts: 9, titles: HISTORIC_TITLES },
  },
};

const SCHEDULES: Record<string, OrgSchedule> = { ufc: UFC, pfl: PFL, one: ONE, ksw: KSW, [REGIONAL_ORG]: REGIONAL };
export const scheduleOf = (orgId: string): OrgSchedule => SCHEDULES[orgId] ?? PFL;

/** Um em cada cinco eventos grandes é histórico: UFC 340, UFC 345... */
const HISTORIC_EVERY = 5;
/** Até onde o calendário já está marcado, mesmo sem lutas anunciadas. */
export const CALENDAR_WEEKS = 20;

const nextWeekday = (date: GameDate, day: number) => addDays(date, ((day - weekday(date) + 6) % 7) + 1);

export function firstEventDate(orgId: string, start: GameDate): GameDate {
  return nextWeekday(start, scheduleOf(orgId).weekday);
}

/** Cria o próximo evento da organização e devolve o estado dela já avançado. */
export function createNextEvent(org: OrgState): { event: FightEvent; org: OrgState } {
  const { mainEvery, names, firstNumbers, everyWeeks } = scheduleOf(org.id);
  const mainsBefore = Math.floor(org.eventCount / mainEvery);
  const isMain = org.eventCount % mainEvery === mainEvery - 1;
  const number = isMain ? firstNumbers.main + mainsBefore : firstNumbers.fightNight + org.eventCount - mainsBefore;
  const mainTier = number % HISTORIC_EVERY === 0 ? 'historic' : 'main';
  return {
    event: {
      id: `${org.id}-${org.nextEventDate}`,
      orgId: org.id,
      name: `${isMain ? names.main : names.fightNight} ${number}`,
      tier: isMain ? mainTier : 'fightNight',
      date: org.nextEventDate,
      bouts: [],
      isDone: false,
    },
    org: { ...org, eventCount: org.eventCount + 1, nextEventDate: addDays(org.nextEventDate, everyWeeks * 7) },
  };
}
