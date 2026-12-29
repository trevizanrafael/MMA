import { describe, expect, it } from 'vitest';
import { daysBetween, formatGameDate } from './gameDate';

describe('data de jogo', () => {
  it('formata sem depender do fuso', () => {
    expect(formatGameDate('2027-01-01')).toBe('1 jan 2027');
  });

  it('conta dias inteiros atravessando mês e ano bissexto', () => {
    expect(daysBetween('2027-12-31', '2028-01-01')).toBe(1);
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2);
  });
});
