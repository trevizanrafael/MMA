import type { GameDate } from '../../src/domain/calendar/gameDate.ts';
import type { RealFight } from '../../src/domain/world/history.ts';
import { cleanName, readTables, type Table } from '../catalog/tables.ts';
import { translateMethod } from './labels.ts';

const OUTCOMES: Record<string, RealFight['outcome']> = { win: 'win', loss: 'loss', draw: 'draw', nc: 'nc' };
const HEADER = ['Res.', 'Record', 'Opponent', 'Method', 'Event', 'Date', 'Round', 'Time'];

/** Só o cartel profissional de MMA: exibição, amador, boxe e outras regras ficam de fora. */
function isProfessional({ section, subsection, header }: Table): boolean {
  const title = `${section} ${subsection}`.toLowerCase();
  return (
    HEADER.every((name, index) => header[index] === name) &&
    title.includes('mixed martial arts') &&
    !/amateur|exhibition/.test(title)
  );
}

function readDate(text: string): GameDate | null {
  const time = Date.parse(`${text} UTC`);
  return Number.isNaN(time) ? null : (new Date(time).toISOString().slice(0, 10) as GameDate);
}

/** Lutas do artigo de um atleta. `idOf` diz quem do jogo é o dono de um artigo. */
export function readHistory(html: string, idOf: (article: string) => string | undefined): RealFight[] {
  const table = readTables(html, { repeatsMerged: true }).find(isProfessional);
  return (table?.rows ?? []).flatMap(({ cells, links }) => {
    const [result = '', , opponent = '', method = '', event = '', dateText = '', round = '', time = ''] = cells;
    const outcome = OUTCOMES[result.toLowerCase()];
    const date = readDate(dateText);
    if (!outcome || !date || !opponent) return [];
    return {
      date,
      outcome,
      opponent: cleanName(opponent),
      opponentId: (links[2] && idOf(links[2])) || null,
      method: translateMethod(method),
      event,
      round: Number(round) || null,
      time: /^\d+:\d\d$/.test(time) ? time : null,
    };
  });
}
