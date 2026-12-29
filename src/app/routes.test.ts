import { describe, expect, it } from 'vitest';
import { PATHS, careerPath, newCareerPath, parentPath, parseRoute } from './routes';

describe('rotas', () => {
  it('abre o início com hash vazio', () => {
    expect(parseRoute('')).toEqual({ screen: 'home' });
    expect(parseRoute(PATHS.home)).toEqual({ screen: 'home' });
  });

  it('guarda espaço e aba da carreira no endereço', () => {
    expect(parseRoute(PATHS.slots)).toEqual({ screen: 'slots' });
    expect(parseRoute('#/carreira/2')).toEqual({ screen: 'career', slot: 2, tab: 'geral' });
    expect(parseRoute(careerPath(1, 'ranking'))).toEqual({ screen: 'career', slot: 1, tab: 'ranking' });
    expect(parseRoute(newCareerPath(3))).toEqual({ screen: 'newCareer', slot: 3 });
  });

  it('avisa quando o endereço não existe', () => {
    for (const hash of ['#/xyz', '#/carreira/4', '#/carreira/1/xyz', '#/creditos/xyz', '#/carreira/1/geral/x']) {
      expect(parseRoute(hash)).toEqual({ screen: 'notFound' });
    }
  });

  it('volta para a tela de origem', () => {
    expect(parentPath({ screen: 'home' })).toBeNull();
    expect(parentPath({ screen: 'guide' })).toBe(PATHS.credits);
    expect(parentPath({ screen: 'career', slot: 1, tab: 'geral' })).toBe(PATHS.slots);
  });
});
