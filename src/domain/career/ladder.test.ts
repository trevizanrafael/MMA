import { describe, expect, it } from 'vitest';
import { applyResult, standingsOf } from './ladder.ts';

const ladder = { championId: 'c', order: ['1', '2', '3', '4', '5'] };

describe('regra de ranking', () => {
  it('quem vence acima toma a posição e os do meio descem uma', () => {
    expect(applyResult(ladder, '5', '2', 'win', false).order).toEqual(['1', '5', '2', '3', '4']);
    expect(applyResult(ladder, '2', '4', 'loss', false).order).toEqual(['1', '4', '2', '3', '5']);
  });

  it('vencer alguém abaixo ou empatar não muda nada', () => {
    expect(applyResult(ladder, '2', '4', 'win', false)).toEqual(ladder);
    expect(applyResult(ladder, '5', '1', 'draw', false)).toEqual(ladder);
    expect(applyResult(ladder, '1', 'c', 'draw', true)).toEqual(ladder);
  });

  it('troca o cinturão só em disputa de título', () => {
    expect(applyResult(ladder, '2', 'c', 'win', true)).toEqual({ championId: '2', order: ['c', '1', '3', '4', '5'] });
    expect(applyResult(ladder, 'c', '3', 'win', true)).toEqual(ladder);
    const vacant = { championId: null, order: ['1', '2', '3'] };
    expect(applyResult(vacant, '2', '1', 'loss', true)).toEqual({ championId: '1', order: ['2', '3'] });
  });
});

it('quem luta em duas categorias aparece nas duas, com a melhor posição primeiro', () => {
  const division = (id: string, order: string[], championId: string | null = null) => ({
    id,
    orgId: 'org',
    name: id,
    limitKg: 70,
    realRankedCount: 0,
    ladder: { championId, order },
    movement: {},
  });
  const divisions = [division('médio', ['1', '2', 'x']), division('leve', ['3', 'x']), division('pena', ['4'])];
  const summary = standingsOf({ divisions }, 'x').map(({ division: { id }, position }) => [id, position]);
  expect(summary).toEqual([
    ['leve', 2],
    ['médio', 3],
  ]);
  expect(standingsOf({ divisions: [division('leve', [], 'x')] }, 'x')[0]?.position).toBe(0);
});
