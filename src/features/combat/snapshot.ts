import type { Combat, CombatEvent, Finish, Position, RoundStats, SubmissionFight } from '../../domain/combat/state';
import { other } from '../../domain/combat/state';
import type { Side } from '../../domain/fight/ending';
import { combatText as text } from '../../i18n/combat';
import type { Stance } from './controls';

export type Phase = 'ready' | 'entrance' | 'fight' | 'corner' | 'ending' | 'replay' | 'over';

export interface CornerStatus {
  head: number;
  body: number;
  legs: number;
  stamina: number;
  wind: number;
  isRocked: boolean;
}

/** Retrato da luta para o placar, tirado várias vezes por segundo. O jogador é sempre o vermelho. */
export interface Snapshot {
  phase: Phase;
  round: number;
  rounds: number;
  clock: number;
  red: CornerStatus;
  blue: CornerStatus;
  stance: Stance;
  /** O modificador está seguro: a cola mostra os outros golpes. */
  isShifted: boolean;
  position: Position | null;
  /** Agarrados com alguém de costas na grade. */
  isFence: boolean;
  submission: SubmissionFight | null;
  history: readonly Record<Side, RoundStats>[];
  finish: Finish | null;
}

const statusOf = ({ health, stamina, wind, rocked }: Combat[Side]): CornerStatus => ({
  ...health,
  stamina,
  wind,
  isRocked: rocked > 0,
});

/** Situação do jogador: decide o que cada botão faz. */
export function stanceOf({ ground, clinch }: Combat): Stance {
  if (ground) return ground.top === 'red' ? 'top' : 'bottom';
  if (clinch) return clinch.holder === 'red' ? 'holding' : 'held';
  return 'standing';
}

export function snapshotOf(combat: Combat, phase: Phase, isShifted: boolean): Snapshot {
  const { ground, submission } = combat;
  return {
    phase,
    isShifted,
    round: combat.round,
    rounds: combat.rounds,
    clock: combat.clock,
    red: statusOf(combat.red),
    blue: statusOf(combat.blue),
    stance: stanceOf(combat),
    isFence: combat.clinch?.isFence ?? false,
    position: ground?.position ?? null,
    submission: submission && { ...submission, answered: { ...submission.answered } },
    history: [...combat.history],
    finish: combat.finish,
  };
}

export interface Callout {
  text: string;
  /** De quem é o mérito, para pintar com a cor do canto. */
  side: Side | null;
  isBig?: boolean;
}

export function calloutOf(event: CombatEvent): Callout | null {
  switch (event.type) {
    case 'rocked':
    case 'knockdown':
    case 'takedown':
    case 'thrown':
    case 'reversal':
    case 'passed':
    case 'escaped':
    case 'subStart':
    case 'clinched':
    case 'shrugged':
    case 'fenced':
    case 'turned':
    case 'broke':
      return { text: text.callouts[event.type], side: event.by, isBig: event.type === 'knockdown' };
    case 'stuffed':
      return { text: text.callouts.stuffed, side: other(event.by) };
    case 'standUp':
      return { text: text.callouts.standUp, side: event.by };
    case 'refereeStand':
    case 'refereeBreak':
    case 'roundEnd':
      return { text: text.callouts[event.type], side: null };
    default:
      return null;
  }
}

/** Fala do treinador no intervalo, pelo que aconteceu no round. */
export function adviceFor({ history, red, blue }: Snapshot): string {
  const round = history.at(-1);
  if (!round) return text.advice.even;
  const me = round.red;
  const rival = round[other('red')];
  if (red.head < 40) return text.advice.hurt;
  if (red.stamina < 45 || red.wind < 60) return text.advice.tired;
  if (rival.takedowns > me.takedowns) return text.advice.takenDown;
  if (blue.legs < 55) return text.advice.legs;
  if (blue.head < 45) return text.advice.finish;
  if (me.damage > rival.damage * 1.25) return text.advice.ahead;
  if (me.damage * 1.25 < rival.damage) return text.advice.behind;
  return text.advice.even;
}
