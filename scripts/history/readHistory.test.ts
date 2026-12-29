import { describe, expect, it } from 'vitest';
import { countWins } from '../../src/domain/world/history.ts';
import { translateMethod } from './labels.ts';
import { readHistory } from './readHistory.ts';

const HEADER =
  '<tr><th>Res.</th><th>Record</th><th>Opponent</th><th>Method</th><th>Event</th><th>Date</th><th>Round</th><th>Time</th></tr>';
const table = (rows: string) => `<table class="wikitable">${HEADER}${rows}</table>`;

const PAGE = `
  <h2>Kickboxing record</h2>${table('<tr><td>Loss</td><td>0-1</td><td>X</td><td>KO</td><td>E</td><td>May 1, 2020</td><td>1</td><td>1:00</td></tr>')}
  <h2>Mixed martial arts record</h2><h3>Professional</h3>${table(`
    <tr><td>Win</td><td>2–0</td><td><a href="/wiki/Rival_A">Rival A</a></td><td>TKO (elbows and punches)</td>
      <td rowspan="2">Torneio</td><td rowspan="2">May 2, 2021</td><td>1</td><td>2:03</td></tr>
    <tr><td>Win</td><td>1–0</td><td>Rival B</td><td>Submission (rear-naked choke)</td><td>2</td><td>4:10</td></tr>`)}
  <h3>Amateur</h3>${table('<tr><td>Loss</td><td>0-1</td><td>Y</td><td>KO</td><td>E</td><td>May 1, 2019</td><td>1</td><td>1:00</td></tr>')}`;

describe('histórico real', () => {
  const fights = readHistory(PAGE, (title) => (title === 'Rival A' ? 'ufc-rival-a' : undefined));

  it('lê só o cartel profissional de MMA, com células mescladas', () => {
    expect(fights).toEqual([
      { date: '2021-05-02', outcome: 'win', opponent: 'Rival A', opponentId: 'ufc-rival-a', method: 'Nocaute técnico (cotoveladas e socos)', event: 'Torneio', round: 1, time: '2:03' },
      { date: '2021-05-02', outcome: 'win', opponent: 'Rival B', opponentId: null, method: 'Finalização (mata-leão)', event: 'Torneio', round: 2, time: '4:10' },
    ]);
    expect(countWins(fights)).toEqual({ knockout: 1, submission: 1, decision: 0, other: 0 });
  });

  it('traduz o método e omite detalhe desconhecido', () => {
    expect(translateMethod('Decision (split)')).toBe('Decisão dividida');
    expect(translateMethod('Draw (majority)')).toBe('Empate (majoritário)');
    expect(translateMethod('Submission (golpe secreto)')).toBe('Finalização');
    expect(translateMethod('Technical submission (armbar)')).toBe('Finalização técnica (chave de braço)');
  });
});
