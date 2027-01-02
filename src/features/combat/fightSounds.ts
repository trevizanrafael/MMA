import type { CombatEvent } from '../../domain/combat/state';
import { cheer, playSound, setCrowd } from '../../services/audio/arenaAudio';
import { forceOf } from './impact';

/** O que se ouve em cada acontecimento da luta. */
export function soundOf(event: CombatEvent): void {
  switch (event.type) {
    case 'hit': {
      if (event.isBlocked) return playSound('block');
      const force = forceOf(event);
      playSound(force === 'light' ? 'hit' : force);
      if (force !== 'light') cheer(force === 'heavy' ? 0.65 : 0.95);
      return;
    }
    case 'miss':
      return playSound('swing');
    case 'rocked':
      return cheer(1);
    case 'knockdown':
    case 'finish':
      playSound('boom');
      return setCrowd(1, 0.15);
    case 'takedown':
    case 'thrown':
    case 'reversal':
      playSound('heavy');
      return setCrowd(0.8, 0.3);
    case 'fenced':
    case 'clinched':
    case 'turned':
      return playSound('block');
    case 'roundEnd':
      return playSound('bell');
    default:
  }
}
