import { expect, it } from 'vitest';
import { readKswRankings } from './rankings.ts';
import { readTables } from './tables.ts';

it('lê o ranking do KSW: campeão, interino, variação de posição e grafia diferente do elenco', () => {
  const row = (...cells: string[]) => `<tr>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`;
  const html = `<h2>Rankings</h2><table class="wikitable"><tr><th colspan="3">KSW MMA rankings</th></tr>
    ${row('Rank', 'Heavyweight', 'Bantamweight')}${row('C', 'Campeão Um', 'Vitalii Yakymenko')}
    ${row('1', 'Nome Dois (ic) 3', 'Nome Três 1')}${row('2', 'Nome Quatro', '')}</table>`;
  const rankings = readKswRankings(readTables(html));
  const names = (id: string) => [rankings.get(id)?.champion?.name, ...(rankings.get(id)?.ranked ?? []).map(({ name }) => name)];
  expect(names('heavyweight')).toEqual(['Campeão Um', 'Nome Dois', 'Nome Quatro']);
  expect(names('bantamweight')).toEqual(['Vitaliy Yakimenko', 'Nome Três']);
});
