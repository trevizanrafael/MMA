import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { daysBetween, weekday } from '../../domain/calendar/gameDate.ts';
import { getFighter, ownDivision, totalRecord } from '../../domain/career/career.ts';
import { createAthleteCareer } from '../../domain/career/createCareer.ts';
import { advanceToFight, resolveFight } from '../../domain/career/engine.ts';
import { storyOf } from '../../domain/career/fights.ts';
import { ovrAfterFight } from '../../domain/career/growth.ts';
import { tellFight } from '../../domain/fight/story.ts';
import type { Catalog } from '../../domain/world/catalog.ts';
import { catalogProblems } from '../../domain/world/catalog.ts';
import { parseCareer } from './careerFormat.ts';
import { backyardBout, hasInvitation, isInBackyard, resolveBackyard, signWithRegional } from '../../domain/athlete/backyard.ts';
import { cleanName, type AthleteProfile, type Base } from '../../domain/athlete/profile.ts';
import { CREATED_ID, REGIONAL_ORG, regionalDivisions, withRegionalLeague } from '../../domain/athlete/regionalLeague.ts';

const catalog = JSON.parse(readFileSync('public/data/catalog.json', 'utf8')) as Catalog;
const profile: AthleteProfile = {
  firstName: 'Teste',
  lastName: 'da Silva',
  nickname: null,
  origin: { countryCode: 'BR', country: 'Brasil', region: 'São Paulo', city: 'Guarujá' },
  stance: 'left',
  base: 'bjj',
  age: 21,
  gym: { name: 'Academia', logo: null },
  photo: null,
};
const start = (seed = 1, divisionId = 'lightweight') =>
  createAthleteCareer({ catalog, profile, divisionId, saveId: 's', seed, updatedAt: '' });
type Played = 'win' | 'loss' | 'draw';
const night = (career: ReturnType<typeof start>, outcome: Played) =>
  resolveBackyard(career, career.created?.backyard.at(-1)?.id ?? '', { origin: 'manual', outcome });

describe('liga regional', () => {
  it('é fictícia, íntegra e deixa o atleta criado em último, em todas as categorias', () => {
    for (const { id } of regionalDivisions(catalog)) {
      expect(catalogProblems(withRegionalLeague(catalog, profile, id, 5))).toEqual([]);
      const career = start(5, id);
      expect(ownDivision(career).ladder.order.at(-1)).toBe(CREATED_ID);
      expect(ownDivision(career).realRankedCount).toBe(0);
      expect(parseCareer(JSON.parse(JSON.stringify(career)))).toEqual({ ok: true, career });
    }
    const rivals = Object.values(start().fighters).filter(({ kind }) => kind === 'fictional');
    const real = new Set(Object.values(catalog.fighters).map(({ name }) => name));
    expect(rivals.some(({ name }) => real.has(name))).toBe(false);
    expect(new Set(rivals.map(({ name }) => name)).size).toBe(rivals.length);
  });
});

describe('fundo de quintal', () => {
  it('vencer traz o convite, sem mexer no cartel nem no OVR', () => {
    const before = start();
    const after = night(before, 'win');
    expect(hasInvitation(after)).toBe(true);
    expect(weekday(after.gameDate)).toBe(6);
    expect(getFighter(after, CREATED_ID)).toEqual(getFighter(before, CREATED_ID));
    expect(night(after, 'win')).toBe(after);
    expect(isInBackyard(signWithRegional(after))).toBe(false);
    expect(signWithRegional(before)).toBe(before);
  });

  it('perder ou empatar dá outra noite, e a terceira traz o convite de qualquer jeito', () => {
    let career = start(3);
    for (const outcome of ['loss', 'draw'] as const) {
      career = night(career, outcome);
      expect(hasInvitation(career)).toBe(false);
    }
    career = night(career, 'loss');
    expect(career.created?.backyard).toHaveLength(3);
    expect(new Set(career.created?.backyard.map(({ place }) => place)).size).toBe(3);
    expect(hasInvitation(career)).toBe(true);
    expect(daysBetween(career.gameDate, career.nextFight.date)).toBeGreaterThan(14);
    expect(parseCareer(career).ok).toBe(true);
  });

  it('a transmissão conta o resultado certo', () => {
    const career = night(start(), 'win');
    const [fight] = career.created?.backyard ?? [];
    if (!fight) throw new Error('sem luta');
    const show = backyardBout(career, fight);
    expect(storyOf(show.career, show.bout)?.ending).toMatchObject({ side: 'red' });
  });

  it('a carreira profissional segue na liga regional', () => {
    let career = signWithRegional(night(start(), 'win'));
    for (let fight = 0; fight < 15; fight += 1) {
      career = advanceToFight(career);
      career = resolveFight(career, career.nextFight.id, { origin: 'manual', outcome: 'win' });
    }
    expect(career.orgId).toBe(REGIONAL_ORG);
    expect(ownDivision(career).ladder.championId).toBe(CREATED_ID);
    expect(totalRecord(getFighter(career, CREATED_ID)).wins).toBe(15);
    expect(getFighter(career, CREATED_ID).ovr).toBeGreaterThan(68);
    expect(parseCareer(career).ok).toBe(true);
  });
});

it('OVR sobe mais contra gente melhor, e perder para favorito não custa', () => {
  expect([70, 65, 55].map((rival) => ovrAfterFight(65, rival, 'win') - 65)).toEqual([3, 2, 1]);
  expect([75, 65, 55].map((rival) => ovrAfterFight(65, rival, 'loss') - 65)).toEqual([0, -1, -2]);
  expect(ovrAfterFight(65, 90, 'draw')).toBe(65);
  expect(ovrAfterFight(97, 97, 'win')).toBe(97);
});

it('a base muda os golpes, mas nunca o vencedor', () => {
  const count = (base: Base | undefined, kind: string) =>
    Array.from({ length: 200 }, (_, seed) => tellFight({ seed, outcome: 'win', rounds: 3, base })).reduce((sum, { rounds, ending }) => {
      expect(ending).toMatchObject({ side: 'red' });
      return sum + rounds.flatMap(({ beats }) => beats).filter((beat) => beat.side === 'red' && beat.kind === kind).length;
    }, 0);
  expect(count('boxing', 'punch')).toBeGreaterThan(count('bjj', 'punch') * 2);
  expect(count('bjj', 'attempt')).toBeGreaterThan(count(undefined, 'attempt'));
});

it('limpa nomes digitados', () => {
  expect(cleanName('  João \n  Silva\u0000 ')).toBe('João Silva');
  expect(cleanName('a'.repeat(99))).toHaveLength(24);
});
