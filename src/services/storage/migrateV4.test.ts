import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { signOffer } from '../../domain/contracts/offers';
import { fightsLeft } from '../../domain/contracts/contract';
import { playNext, testCatalog } from '../../domain/career/fixtures';
import type { Catalog } from '../../domain/world/catalog';
import { parseCareer } from './careerFormat';
import { migrateV4 } from './migrateV4';

// Arquivos gerados pelo código da v0.3.0: um atleta real e um criado, com duas vitórias cada.
const read = (name: string) => JSON.parse(readFileSync(`src/services/storage/fixtures/${name}.json`, 'utf8'));
/** O catálogo do save mais uma liga que ainda não existia. */
function grown(): Catalog {
  const base = testCatalog(8);
  const renamed = (id: string) => id.replace('org-', 'nova-');
  const [division] = base.divisions;
  if (!division) throw new Error('fixture sem divisão');
  const { roster, ranked, championId } = division;
  return {
    ...base,
    organizations: [...base.organizations, { id: 'nova', name: 'Liga Nova' }],
    divisions: [
      division,
      { ...division, orgId: 'nova', roster: roster.map(renamed), ranked: ranked.map(renamed), championId: renamed(championId ?? '') },
    ],
    fighters: {
      ...base.fighters,
      ...Object.fromEntries(Object.values(base.fighters).map((fighter) => [renamed(fighter.id), { ...fighter, id: renamed(fighter.id) }])),
    },
  };
}

describe.each(['career-v4', 'career-v4-criado'])('migrateV4: %s', (name) => {
  it('mantém o que foi jogado, traz a liga nova e continua jogável', () => {
    const old = read(name);
    const parsed = migrateV4(old, grown());
    if (!parsed.ok) throw new Error(parsed.reason);
    let { career } = parsed;
    expect(career.nextFight).toEqual(old.nextFight);
    expect(career.gameDate).toBe(old.gameDate);
    for (const [id, fighter] of Object.entries(old.fighters)) expect(career.fighters[id]).toEqual(fighter);
    expect(career.divisions.slice(0, old.divisions.length)).toEqual(old.divisions);
    expect(career.history).toMatchObject(old.history);
    expect(career.history.every(({ orgId }) => orgId === old.orgId)).toBe(true);
    expect(career.organizations.at(-1)).toMatchObject({ id: 'nova' });
    expect(career.events.filter(({ orgId }) => orgId === 'nova').every(({ date }) => date > old.gameDate)).toBe(true);
    expect(fightsLeft(career)).toBe(3);
    for (let fights = 0; fights < 5; fights += 1) career = playNext(career, { origin: 'simulated' });
    expect(parseCareer(JSON.parse(JSON.stringify(career)))).toEqual({ ok: true, career });
  });
});

it('um save trocando de liga continua válido', () => {
  const parsed = migrateV4(read('career-v4'), grown());
  if (!parsed.ok) throw new Error(parsed.reason);
  let { career } = parsed;
  career = { ...career, nextFight: null, offers: [{ orgId: 'nova', fights: 4, kind: 'invite' }] };
  career.contracts = career.contracts.map((contract) => ({ ...contract, endDate: career.gameDate }));
  career.events = career.events.map((event) =>
    event.isDone ? event : { ...event, bouts: event.bouts.filter(({ redId, blueId }) => ![redId, blueId].includes(career.athleteId)) },
  );
  expect(parseCareer(career).ok).toBe(true);
  const moved = signOffer(career, 'nova');
  expect(moved.orgId).toBe('nova');
  expect(parseCareer(moved)).toEqual({ ok: true, career: moved });
  expect(parseCareer(playNext(moved, { origin: 'simulated' })).ok).toBe(true);
});

it('recusa save danificado', () => {
  expect(migrateV4({ ...read('career-v4'), history: 1 }, testCatalog(8))).toEqual({ ok: false, reason: 'invalid' });
});
