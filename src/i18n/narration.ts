import type { DecisionType, Submission } from '../domain/fight/ending';
import type { BeatKind, Ending } from '../domain/fight/story';

type Line = (attacker: string, defender: string) => string;

const LINES: Record<Exclude<BeatKind, 'finish'>, readonly Line[]> = {
  punch: [
    (a, d) => `${a} acerta um direto no rosto de ${d}`,
    (a) => `Que cruzado de ${a}!`,
    (a, d) => `${a} encaixa a sequência e ${d} recua`,
    (a) => `Uppercut limpo de ${a}`,
    (a, d) => `${a} solta o jab e mantém ${d} na distância`,
  ],
  kick: [
    (a, d) => `${a} castiga a perna de ${d}`,
    (a) => `Chute alto de ${a}, passou raspando!`,
    (a, d) => `${a} acerta a linha de cintura, e ${d} sente`,
    (a) => `Chute frontal de ${a} no peito`,
  ],
  takedown: [
    (a, d) => `${a} entra nas pernas e leva ${d} para o chão`,
    (a, d) => `Queda de ${a}! ${d} de costas para a lona`,
    (a) => `${a} derruba e já trabalha por cima`,
  ],
  clinch: [
    (a, d) => `${a} prende ${d} na grade`,
    (a) => `${a} trabalha joelhadas no clinch`,
    (a, d) => `${a} controla ${d} no corpo a corpo`,
  ],
  knockdown: [
    (a, d) => `${d} vai à lona! Que golpe de ${a}!`,
    (a, d) => `Knockdown! ${a} balança ${d}`,
    (_, d) => `${d} cai, mas sobrevive!`,
  ],
  attempt: [
    (a, d) => `${a} busca o pescoço de ${d}`,
    (a, d) => `${a} ataca o braço, e ${d} escapa por pouco`,
    (a) => `Tentativa de finalização de ${a}!`,
  ],
};

const FINISHES: Record<'ko' | 'tko' | 'submission' | 'dq' | 'nc', Line> = {
  ko: (a, d) => `Acabou! ${a} apaga ${d}!`,
  tko: (a, d) => `${a} não para de bater, e o árbitro salva ${d}!`,
  submission: (a, d) => `${d} bate! ${a} finaliza!`,
  dq: (a, d) => `${d} acerta um golpe proibido e é desclassificado! A vitória é de ${a}`,
  nc: (a, d) => `Golpe acidental! O médico examina ${d} e a luta contra ${a} não pode continuar`,
};

export const SUBMISSION_NAMES: Record<Submission, string> = {
  rearNaked: 'mata-leão',
  guillotine: 'guilhotina',
  armbar: 'chave de braço',
  triangle: 'triângulo',
  kimura: 'kimura',
  americana: 'americana',
  armTriangle: 'katagatame',
  heelHook: 'chave de calcanhar',
  kneebar: 'chave de joelho',
};

export function narrate(kind: BeatKind, variant: number, ending: Ending, attacker: string, defender: string): string {
  if (kind === 'finish') {
    return ending.method in FINISHES ? FINISHES[ending.method as keyof typeof FINISHES](attacker, defender) : '';
  }
  const lines = LINES[kind];
  return lines[variant % lines.length]?.(attacker, defender) ?? '';
}

/** Tempo decorrido no round, como 3:07. */
export const formatClock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Palavra que toma a tela quando a luta acaba. */
export function endingShout({ method }: Ending): string {
  if (method === 'ko') return 'Nocaute!';
  if (method === 'tko') return 'Nocaute técnico!';
  if (method === 'submission') return 'Finalização!';
  if (method === 'dq') return 'Desclassificado!';
  if (method === 'nc') return 'Sem resultado';
  return method === 'draw' ? 'Empate' : 'Decisão dos juízes';
}

export const DECISION_NAMES: Record<DecisionType, string> = { unanimous: 'unânime', majority: 'majoritária', split: 'dividida' };
const DRAW_NAMES: Record<DecisionType, string> = { unanimous: 'unânime', majority: 'majoritário', split: 'dividido' };
export const METHOD_NAMES = {
  ko: 'Nocaute',
  tko: 'Nocaute técnico',
  submission: 'Finalização',
  decision: 'Decisão dos juízes',
  dq: 'Desclassificação',
  nc: 'Luta interrompida',
} as const;

/** Como terminou, para o veredito e o histórico. */
export function describeEnding(ending: Ending): string {
  if (ending.method === 'draw') return `Empate ${DRAW_NAMES[ending.type]}`;
  if (ending.method === 'decision') return `Decisão ${DECISION_NAMES[ending.type]}`;
  const hold = 'submission' in ending && ending.submission ? ` (${SUBMISSION_NAMES[ending.submission]})` : '';
  return `${METHOD_NAMES[ending.method]}${hold}, ${formatClock(ending.second)} do round ${ending.round}`;
}
