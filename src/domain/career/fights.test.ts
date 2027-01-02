import { describe, expect, it } from 'vitest';
import { createCareer } from './createCareer.ts';
import { advanceToFight, resolveFight } from './engine.ts';
import { findFight, outcomeFor, pastFights, storyOf, upcomingFight } from './fights.ts';
import { testCatalog } from './fixtures.ts';

function played() {
  const catalog = testCatalog();
  const [division] = catalog.divisions;
  if (!division) throw new Error('fixture sem divisão');
  const start = createCareer({ catalog, division, athleteId: 'org-10', saveId: 's', seed: 7, updatedAt: '' });
  const ready = advanceToFight(start);
  return resolveFight(ready, ready.nextFight?.id ?? '', { origin: 'manual', outcome: 'win' });
}

describe('lutas da carreira', () => {
  const career = played();
  const result = career.history[0];
  if (!result) throw new Error('fixture sem luta');

  it('mostra a luta do jogador uma vez só, para ele e para o adversário', () => {
    expect(pastFights(career, 'org-10')).toHaveLength(1);
    const [rivalFight] = pastFights(career, result.opponentId);
    expect(rivalFight?.date).toBe(result.date);
    expect(rivalFight && outcomeFor(rivalFight, result.opponentId)).toBe('loss');
    expect(upcomingFight(career, 'org-10')?.date).toBe(career.nextFight?.date);
  });

  it('mantém a luta do jogador depois que o evento sai do save', () => {
    const later = { ...career, events: [] };
    const fight = findFight(later, result.date, 'org-10');
    const original = findFight(career, result.date, 'org-10');
    if (!fight || !original) throw new Error('luta não encontrada');
    expect(fight).toMatchObject({ eventId: null, result: 'red', blueId: result.opponentId });
    expect(storyOf(later, fight)).toEqual(storyOf(career, original));
  });

  it('conta a luta dos outros sempre igual e com o vencedor certo', () => {
    const others = career.events.flatMap(({ date, bouts }) =>
      bouts.flatMap(({ redId, result: winner }) => (winner && redId !== 'org-10' ? [findFight(career, date, redId)] : [])),
    );
    expect(others.length).toBeGreaterThan(0);
    for (const fight of others) {
      if (!fight) throw new Error('luta não encontrada');
      const story = storyOf(career, fight);
      expect(story).toEqual(storyOf(career, fight));
      expect(story && 'side' in story.ending && story.ending.side).toBe(fight.result);
    }
  });

  it('não tem história enquanto a luta não acontece', () => {
    const next = upcomingFight(career, 'org-10');
    expect(next && storyOf(career, next)).toBeNull();
  });
});
