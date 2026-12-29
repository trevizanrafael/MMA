import { describe, expect, it } from 'vitest';
import {
  PATHS,
  careerPath,
  eventPath,
  fighterPath,
  fightPath,
  newCareerPath,
  parentPath,
  parseRoute,
  rankingPath,
  type CareerRoute,
} from './routes';

const career = (changes: Partial<CareerRoute>): CareerRoute => ({
  screen: 'career',
  slot: 1,
  tab: 'geral',
  filter: { orgId: null, divisionId: null },
  detail: null,
  ...changes,
});

describe('rotas', () => {
  it('abre o início com hash vazio', () => {
    expect(parseRoute('')).toEqual({ screen: 'home' });
    expect(parseRoute(PATHS.home)).toEqual({ screen: 'home' });
  });

  it('guarda espaço e aba da carreira no endereço', () => {
    expect(parseRoute(PATHS.slots)).toEqual({ screen: 'slots' });
    expect(parseRoute('#/carreira/2')).toEqual(career({ slot: 2 }));
    expect(parseRoute(careerPath(1, 'ranking'))).toEqual(career({ tab: 'ranking' }));
    expect(parseRoute(newCareerPath(3))).toEqual({ screen: 'newCareer', slot: 3, start: null });
    expect(parseRoute(newCareerPath(3, 'criar'))).toEqual({ screen: 'newCareer', slot: 3, start: 'criar' });
  });

  it('guarda filtro, lutador, evento e luta no endereço', () => {
    const filter = { orgId: 'ufc', divisionId: 'lightweight' };
    expect(parseRoute(rankingPath(1, 'ufc', 'lightweight'))).toEqual(career({ tab: 'ranking', filter }));
    expect(parseRoute(fighterPath(1, 'a'))).toEqual(career({ tab: 'ranking', detail: { kind: 'fighter', id: 'a' } }));
    expect(parseRoute(eventPath(1, 'e'))).toEqual(career({ tab: 'eventos', detail: { kind: 'event', id: 'e' } }));
    const fight = { date: '2027-01-02', redId: 'a' };
    expect(parseRoute(fightPath(1, fight))).toEqual(career({ tab: 'eventos', detail: { kind: 'fight', ...fight } }));
  });

  it('avisa quando o endereço não existe', () => {
    for (const hash of ['#/xyz', '#/carreira/4', '#/carreira/1/xyz', '#/carreira/1/nova/xyz', '#/creditos/xyz', '#/carreira/1/geral/x', '#/carreira/1/luta/x', '#/carreira/1/lutador', '#/carreira/1/eventos/ufc/x']) {
      expect(parseRoute(hash)).toEqual({ screen: 'notFound' });
    }
  });

  it('volta para a tela de origem', () => {
    expect(parentPath({ screen: 'home' })).toBeNull();
    expect(parentPath({ screen: 'guide' })).toBe(PATHS.credits);
    expect(parentPath(career({}))).toBe(PATHS.slots);
    expect(parentPath(career({ tab: 'ranking', detail: { kind: 'fighter', id: 'a' } }))).toBe(careerPath(1, 'ranking'));
  });
});
