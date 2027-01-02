import type { CombatEvent } from '../../domain/combat/state';

export type Force = 'light' | 'heavy' | 'crushing';

/** O que um acontecimento faz a tela, o tempo e o controle sentirem. Tempos em segundos. */
export interface Impact {
  /** O tempo quase para. */
  freeze: number;
  /** Depois, corre devagar. */
  slow: number;
  /** Tremida da câmera, em metros. */
  shake: number;
  /** Zoom seco, de 0 a 1. */
  punch: number;
  /** Força da vibração, de 0 a 1. */
  rumble: number;
}

const CRUSHING = 7;
const NOTHING: Impact = { freeze: 0, slow: 0, shake: 0, punch: 0, rumble: 0 };
const BY_FORCE: Record<Force, Impact> = {
  light: { freeze: 0, slow: 0, shake: 0.006, punch: 0, rumble: 0.25 },
  heavy: { freeze: 0.08, slow: 0, shake: 0.045, punch: 0.4, rumble: 0.7 },
  crushing: { freeze: 0.13, slow: 0.3, shake: 0.08, punch: 0.9, rumble: 1 },
};

type Hit = Extract<CombatEvent, { type: 'hit' }>;
export const forceOf = ({ damage, isHeavy }: Hit): Force => (!isHeavy ? 'light' : damage >= CRUSHING ? 'crushing' : 'heavy');

export function impactOf(event: CombatEvent): Impact {
  switch (event.type) {
    case 'hit': {
      if (event.isBlocked) return { ...NOTHING, shake: 0.004, rumble: 0.15 };
      const impact = BY_FORCE[forceOf(event)];
      return event.isHeavy ? impact : { ...impact, shake: event.damage * 0.0022 };
    }
    case 'rocked':
      return { freeze: 0.1, slow: 0.45, shake: 0.06, punch: 0.7, rumble: 1 };
    case 'knockdown':
    case 'finish':
      return { freeze: 0.17, slow: event.type === 'finish' ? 0 : 0.8, shake: 0.1, punch: 1, rumble: 1 };
    case 'takedown':
    case 'thrown':
    case 'reversal':
      return { freeze: 0.05, slow: 0, shake: 0.05, punch: 0.3, rumble: 0.7 };
    case 'fenced':
      return { ...NOTHING, shake: 0.045, rumble: 0.5 };
    default:
      return NOTHING;
  }
}

const FROZEN = 0.12;
const SLOWED = 0.36;

/** Relógio da luta: um golpaço trava o tempo e depois o solta devagar. */
export class Tempo {
  private freeze = 0;
  private slow = 0;

  feel({ freeze, slow }: Impact) {
    this.freeze = Math.max(this.freeze, freeze);
    this.slow = Math.max(this.slow, slow);
  }

  get isFrozen() {
    return this.freeze > 0;
  }

  /** Quantos segundos de luta cabem em `real`. Travado, o corpo ainda se mexe um pouco. */
  pass(real: number): number {
    if (this.freeze > 0) {
      this.freeze -= real;
      return real * FROZEN;
    }
    if (this.slow <= 0) return real;
    this.slow -= real;
    return real * SLOWED;
  }
}

/** Golpe recebido ou acertado, para as bordas da tela. */
export interface Blow {
  id: number;
  force: Force;
  /** O jogador levou; do contrário, foi ele quem bateu. */
  isTaken: boolean;
  from: 'left' | 'right' | 'below';
}

/** Menor intervalo entre dois clarões: no máximo três por segundo, para não fazer mal a quem é sensível. */
const FLASH_EVERY = 0.35;

export class BlowFilter {
  private last = -1;

  /** `isRightOfScreen`: o adversário está à direita do jogador na tela. */
  read(event: CombatEvent, now: number, isRightOfScreen: boolean): Blow | null {
    if (event.type !== 'hit' || event.isBlocked) return null;
    const force = forceOf(event);
    const isTaken = event.by === 'blue';
    if ((!isTaken && force !== 'crushing') || now - this.last < FLASH_EVERY) return null;
    this.last = now;
    return { id: now, force, isTaken, from: event.part === 'legs' ? 'below' : isRightOfScreen ? 'right' : 'left' };
  }
}
