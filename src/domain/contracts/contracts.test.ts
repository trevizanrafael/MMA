import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { resolveBackyard, signWithRegional } from '../athlete/backyard.ts';
import type { AthleteProfile } from '../athlete/profile.ts';
import { REGIONAL_ORG } from '../athlete/regionalLeague.ts';
import { getFighter, ownDivision, RANKED_LIMIT, totalRecord, type Career } from '../career/career.ts';
import { createAthleteCareer, createCareer } from '../career/createCareer.ts';
import { advanceDay, advanceToFight, resolveFight } from '../career/engine.ts';
import { playNext } from '../career/fixtures.ts';
import { positionOf } from '../career/ladder.ts';
import type { Outcome } from '../fighter/record.ts';
import type { Catalog } from '../world/catalog.ts';
import { currentContract, fightsLeft, isFreeAgent } from './contract.ts';
import { makeOffers, refuseOffer, signOffer, waitForOffers } from './offers.ts';
import { isEligible, requirementsFor } from './requirements.ts';
import { trajectoryOf } from './trajectory.ts';

const catalog = JSON.parse(readFileSync('public/data/catalog.json', 'utf8')) as Catalog;
const profile: AthleteProfile = {
  firstName: 'Teste',
  lastName: 'da Silva',
  nickname: null,
  origin: { countryCode: 'BR', country: 'Brasil', region: null, city: 'Santos' },
  stance: 'right',
  base: 'bjj',
  age: 21,
  gym: null,
  photo: null,
};

function startCreated(seed = 1): Career {
  const career = createAthleteCareer({ catalog, profile, divisionId: 'lightweight', saveId: 's', seed, updatedAt: '' });
  return signWithRegional(resolveBackyard(career, 'backyard-1', { origin: 'manual', outcome: 'win' }));
}
function startReal(athleteId: string): Career {
  const division = catalog.divisions.find(({ roster }) => roster.includes(athleteId));
  if (!division) throw new Error(`fora do catálogo: ${athleteId}`);
  return createCareer({ catalog, division, athleteId, saveId: 's', seed: 2, updatedAt: '' });
}
const fight = (career: Career, outcome: Outcome) => {
  const ready = advanceToFight(career);
  return resolveFight(ready, ready.nextFight?.id ?? '', { origin: 'manual', outcome });
};
function fightOut(career: Career, outcome: Outcome): Career {
  let current = career;
  while (!isFreeAgent(current)) current = fight(current, outcome);
  return current;
}

describe('contrato', () => {
  it('conta as lutas e abre a negociação só quando acaba', () => {
    let career = startCreated();
    expect(fightsLeft(career)).toBe(3);
    career = fight(fight(career, 'win'), 'nc');
    expect(fightsLeft(career)).toBe(1);
    expect(career.offers).toEqual([]);
    career = fight(career, 'win');
    expect(isFreeAgent(career)).toBe(true);
    expect(currentContract(career)).toBeNull();
    expect(career.offers[0]).toMatchObject({ orgId: REGIONAL_ORG, kind: 'renewal' });
    expect(advanceDay(career)).toBe(career);
    expect(getFighter(career, career.athleteId).gameRecord).toEqual({ wins: 2, losses: 0, draws: 0, noContests: 1 });
  });

  it('recusar tira a proposta, e esperar traz outras sem perder nada', () => {
    const free = fightOut(startCreated(), 'win');
    const refused = refuseOffer(free, REGIONAL_ORG);
    expect(refused.offers).toHaveLength(free.offers.length - 1);
    expect(refused.refusals).toHaveLength(1);
    expect(refuseOffer(refused, REGIONAL_ORG)).toBe(refused);
    expect(signOffer(refused, REGIONAL_ORG)).toBe(refused);
    const later = waitForOffers(refused);
    expect(later.gameDate > refused.gameDate).toBe(true);
    expect(later.history).toEqual(refused.history);
    expect(later.offers.some(({ orgId }) => orgId === REGIONAL_ORG)).toBe(true);
    expect(signOffer(later, REGIONAL_ORG).nextFight).not.toBeNull();
  });
});

describe('ligas', () => {
  it('quem só vence sobe do regional ao UFC, e a trajetória guarda tudo', () => {
    let career = startCreated();
    const visited = [career.orgId];
    for (let fights = 0; fights < 60 && career.orgId !== 'ufc'; fights += 1) {
      career = fight(career, 'win');
      if (!isFreeAgent(career)) continue;
      const best = career.offers.find(({ kind }) => kind === 'invite') ?? career.offers[0];
      career = signOffer(career, best?.orgId ?? '');
      if (visited.at(-1) !== career.orgId) visited.push(career.orgId);
    }
    expect(career.orgId).toBe('ufc');
    const { ladder } = ownDivision(career);
    expect(positionOf(ladder, career.athleteId)).toBeGreaterThan(RANKED_LIMIT);
    const regional = career.divisions.filter(({ orgId }) => orgId === REGIONAL_ORG);
    expect(regional.every((division) => !division.ladder.order.includes(career.athleteId) && division.ladder.championId !== career.athleteId)).toBe(true);
    const stints = trajectoryOf(career);
    expect(stints.map(({ orgId }) => orgId)).toEqual([...visited].reverse());
    expect(stints.reduce((sum, { record }) => sum + record.wins, 0)).toBe(totalRecord(getFighter(career, career.athleteId)).wins);
    expect(playNext(career, { origin: 'simulated' }).orgId).toBe('ufc');
  });

  it('estreante não é chamado por liga grande, e os requisitos dizem o que falta', () => {
    const career = startCreated();
    expect(makeOffers(career).map(({ orgId }) => orgId)).toEqual([REGIONAL_ORG]);
    const needs = requirementsFor(career, 'ufc');
    expect(needs.map(({ id }) => id)).toEqual(['wins', 'position', 'beaten']);
    expect(needs.some(({ isMet }) => isMet)).toBe(false);
  });

  it('três derrotas seguidas custam a renovação, mas sempre há saída', () => {
    const career = fightOut(startReal('ufc-charles-oliveira'), 'loss');
    expect(career.offers.some(({ kind }) => kind === 'renewal')).toBe(false);
    expect(career.offers.length).toBeGreaterThan(0);
    expect(isEligible(career, 'pfl')).toBe(true);
    const signed = signOffer(career, 'pfl');
    expect(signed.orgId).toBe('pfl');
    expect(signed.nextFight?.eventName).toMatch(/^PFL/);
  });

  it('campeão que sai deixa o cinturão vago', () => {
    const start = startReal('ksw-marcin-held');
    expect(ownDivision(start).ladder.championId).toBe(start.athleteId);
    const free = fightOut(start, 'win');
    const signed = signOffer(free, 'ufc');
    expect(signed.orgId).toBe('ufc');
    expect(signed.divisions.find(({ orgId, id }) => orgId === 'ksw' && id === 'lightweight')?.ladder.championId).toBeNull();
    // A vida segue na liga antiga: o cinturão vago encontra um dono.
    let later = signed;
    for (let fights = 0; fights < 8; fights += 1) later = playNext(later, { origin: 'simulated' });
    expect(later.divisions.find(({ orgId, id }) => orgId === 'ksw' && id === 'lightweight')?.ladder.championId).not.toBeNull();
  });

  it('liga sem a categoria não chama', () => {
    const woman = catalog.divisions.find(({ orgId, id }) => orgId === 'ufc' && id === 'womens-bantamweight')?.roster[0] ?? '';
    expect(requirementsFor(startReal(woman), 'ksw')).toEqual([{ id: 'division', target: 1, current: 0, isMet: false }]);
  });
});
