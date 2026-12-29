import { describe, expect, it } from 'vitest';
import { PATHS, careerPath, parentPath, parseRoute } from './routes';

describe('rotas', () => {
  it('abre o início com hash vazio', () => {
    expect(parseRoute('')).toEqual({ screen: 'home' });
    expect(parseRoute(PATHS.home)).toEqual({ screen: 'home' });
  });

  it('guarda a aba da carreira no endereço', () => {
    expect(parseRoute(PATHS.career)).toEqual({ screen: 'career', tab: 'geral' });
    expect(parseRoute(careerPath('ranking'))).toEqual({ screen: 'career', tab: 'ranking' });
  });

  it('avisa quando o endereço não existe', () => {
    for (const hash of ['#/xyz', '#/carreira/xyz', '#/creditos/xyz', '#/carreira/geral/x']) {
      expect(parseRoute(hash)).toEqual({ screen: 'notFound' });
    }
  });

  it('volta para a tela de origem', () => {
    expect(parentPath({ screen: 'home' })).toBeNull();
    expect(parentPath({ screen: 'guide' })).toBe(PATHS.credits);
  });
});
