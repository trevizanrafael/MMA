import { REGIONAL_ORG } from '../athlete/regionalLeague.ts';
import { weekday } from '../calendar/gameDate.ts';
import { ownDivision, RANKED_LIMIT, type Career } from '../career/career.ts';
import { schedulePlayerFight } from '../career/matchmaking.ts';
import { MONDAY, openWeek, stepDay } from '../events/week.ts';
import { currentContract, isFreeAgent, type Offer } from './contract.ts';
import { CHAMPION_FIGHTS, LAST_CHANCE_FIGHTS, leagueOf } from './leagues.ts';
import { isEligible, isSlumping } from './requirements.ts';

const WAIT_WEEKS = 4;

/** Propostas do momento: a renovação primeiro, depois as ligas que chamaram, da maior para a menor. */
export function makeOffers(career: Career): Offer[] {
  const { orgId, athleteId } = career;
  const isChampion = ownDivision(career).ladder.championId === athleteId;
  const offers: Offer[] = [];
  if (orgId === REGIONAL_ORG || !isSlumping(career)) {
    offers.push({ orgId, kind: 'renewal', fights: isChampion ? CHAMPION_FIGHTS : leagueOf(orgId).fights });
  }
  const invites = career.organizations
    .filter(({ id }) => id !== orgId && isEligible(career, id))
    .map(({ id }): Offer => ({ orgId: id, kind: 'invite', fights: leagueOf(id).fights }))
    .sort((a, b) => leagueOf(b.orgId).level - leagueOf(a.orgId).level);
  offers.push(...invites);
  // Três derrotas seguidas fecham a porta, mas a carreira nunca fica sem saída.
  return offers.length > 0 ? offers : [{ orgId, kind: 'lastChance', fights: LAST_CHANCE_FIGHTS }];
}

/** Encerra o contrato e abre as propostas. Altera a carreira recebida (rascunho). */
export function openNegotiation(draft: Career): void {
  const contract = currentContract(draft);
  if (contract) contract.endDate = draft.gameDate;
  draft.nextFight = null;
  draft.offers = makeOffers(draft);
}

/** Recém-chegado não fura a fila: entra fora do ranking, na altura do próprio OVR. */
function entryIndex({ fighters, athleteId }: Career, order: readonly string[]): number {
  const ovrOf = (id: string) => fighters[id]?.ovr ?? 0;
  const first = Math.min(RANKED_LIMIT, Math.floor(order.length / 2));
  const weaker = order.findIndex((id, index) => index >= first && ovrOf(id) < ovrOf(athleteId));
  return weaker < 0 ? order.length : weaker;
}

/** Posição em que o atleta começaria na liga; null se ela não tem a categoria dele. */
export function entryPosition(career: Career, orgId: string): number | null {
  const division = career.divisions.find((item) => item.orgId === orgId && item.id === career.divisionId);
  return division ? entryIndex(career, division.ladder.order) + 1 : null;
}

/** Tira o atleta da liga antiga, com cinturões e tudo, e o coloca na nova. */
function transfer(draft: Career, orgId: string): void {
  const { athleteId, divisionId } = draft;
  for (const division of draft.divisions) {
    if (division.orgId !== draft.orgId) continue;
    const { championId, order } = division.ladder;
    division.ladder = {
      championId: championId === athleteId ? null : championId,
      order: order.filter((id) => id !== athleteId),
    };
    division.movement = Object.fromEntries(Object.entries(division.movement).filter(([id]) => id !== athleteId));
  }
  if (draft.bmf.championId === athleteId) draft.bmf = { ...draft.bmf, championId: null };

  const target = draft.divisions.find((division) => division.orgId === orgId && division.id === divisionId);
  if (!target) throw new Error(`A liga não tem a categoria: ${orgId}/${divisionId}`);
  const { order } = target.ladder;
  const index = entryIndex(draft, order);
  target.ladder = { ...target.ladder, order: [...order.slice(0, index), athleteId, ...order.slice(index)] };
  draft.orgId = orgId;
}

/** Assina com uma liga. As outras propostas ficam registradas como recusadas. */
export function signOffer(career: Career, orgId: string): Career {
  const offer = career.offers.find((item) => item.orgId === orgId);
  if (!isFreeAgent(career) || !offer) return career;
  const draft = structuredClone(career);
  if (orgId !== draft.orgId) transfer(draft, orgId);
  const { gameDate, divisionId } = draft;
  draft.refusals.push(...draft.offers.filter((item) => item.orgId !== orgId).map((item) => ({ orgId: item.orgId, date: gameDate })));
  draft.offers = [];
  draft.contracts.push({
    orgId,
    divisionId,
    startDate: gameDate,
    endDate: null,
    fights: offer.fights,
    fought: 0,
    isRenewal: offer.kind !== 'invite',
  });
  draft.nextFight = schedulePlayerFight(draft);
  openWeek(draft);
  return draft;
}

export function refuseOffer(career: Career, orgId: string): Career {
  if (!isFreeAgent(career) || !career.offers.some((offer) => offer.orgId === orgId)) return career;
  return {
    ...career,
    offers: career.offers.filter((offer) => offer.orgId !== orgId),
    refusals: [...career.refusals, { orgId, date: career.gameDate }],
  };
}

/** Passa quatro semanas sem contrato e ouve as ligas de novo. */
export function waitForOffers(career: Career): Career {
  if (!isFreeAgent(career)) return career;
  const draft = structuredClone(career);
  for (let weeks = 0; weeks < WAIT_WEEKS; ) {
    stepDay(draft);
    if (weekday(draft.gameDate) === MONDAY) weeks += 1;
  }
  draft.offers = makeOffers(draft);
  return draft;
}
