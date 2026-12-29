const KINDS: Record<string, string> = {
  KO: 'Nocaute',
  TKO: 'Nocaute técnico',
  Submission: 'Finalização',
  'Technical Submission': 'Finalização técnica',
  Decision: 'Decisão',
  'Technical Decision': 'Decisão técnica',
  Draw: 'Empate',
  'Technical Draw': 'Empate técnico',
  DQ: 'Desclassificação',
  Disqualification: 'Desclassificação',
  NC: 'Sem resultado',
  'No Contest': 'Sem resultado',
};

const DETAILS: Record<string, string> = {
  unanimous: 'unânime',
  split: 'dividida',
  majority: 'majoritária',
  punch: 'soco',
  punches: 'socos',
  elbow: 'cotovelada',
  elbows: 'cotoveladas',
  'spinning back elbow': 'cotovelada giratória',
  'spinning back fist': 'soco giratório',
  knee: 'joelhada',
  knees: 'joelhadas',
  'flying knee': 'joelhada voadora',
  'knee to the body': 'joelhada no corpo',
  'head kick': 'chute na cabeça',
  'body kick': 'chute no corpo',
  'front kick': 'chute frontal',
  'leg kick': 'chute na perna',
  'leg kicks': 'chutes na perna',
  slam: 'queda',
  'knee injury': 'lesão no joelho',
  'leg injury': 'lesão na perna',
  'arm injury': 'lesão no braço',
  'shoulder injury': 'lesão no ombro',
  'doctor stoppage': 'parada médica',
  'corner stoppage': 'parada do corner',
  retirement: 'desistência',
  'submission to punches': 'desistência por socos',
  overturned: 'resultado anulado',
  'accidental eye poke': 'dedo no olho acidental',
  'rear-naked choke': 'mata-leão',
  'guillotine choke': 'guilhotina',
  'arm-triangle choke': 'katagatame',
  'triangle choke': 'triângulo',
  'brabo choke': "d'arce",
  'anaconda choke': 'anaconda',
  'north-south choke': 'norte-sul',
  'ezekiel choke': 'ezequiel',
  'face crank': 'face crank',
  'neck crank': 'chave de pescoço',
  armbar: 'chave de braço',
  'straight armbar': 'chave de braço reta',
  'triangle armbar': 'chave de braço no triângulo',
  kimura: 'kimura',
  keylock: 'americana',
  americana: 'americana',
  'heel hook': 'chave de calcanhar',
  'inverted heel hook': 'chave de calcanhar invertida',
  kneebar: 'chave de joelho',
  'ankle lock': 'chave de tornozelo',
  'achilles lock': 'chave de tornozelo',
  omoplata: 'omoplata',
};

/** "TKO (elbows and punches)" vira "Nocaute técnico (cotoveladas e socos)". Detalhe sem tradução fica de fora. */
export function translateMethod(text: string): string {
  const [, kind = '', detail = ''] = /^([^(]+?)\s*(?:\((.*)\))?$/.exec(text) ?? [];
  const name = Object.entries(KINDS).find(([key]) => key.toLowerCase() === kind.toLowerCase())?.[1];
  if (!name) return 'Método não informado';
  const parts = detail
    .toLowerCase()
    .split(/, and |, | and /)
    .map((part) => DETAILS[part]);
  if (parts.some((part) => part === undefined)) return name;
  if (name === 'Empate' || name === 'Empate técnico') return `${name} (${parts[0]?.replace(/a$/, 'o')})`;
  if (name.startsWith('Decisão')) return `${name} ${parts[0]}`;
  const last = parts.pop();
  return `${name} (${parts.length > 0 ? `${parts.join(', ')} e ` : ''}${last})`;
}
