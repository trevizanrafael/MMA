import { divisionLabel } from './labels.ts';
import { cleanName, readTables, slug, type Table } from './tables.ts';

export interface RankedName {
  name: string;
  record: string | null;
  country: string | null;
}
export interface DivisionRanking {
  champion: RankedName | null;
  ranked: RankedName[];
}
/** Chave: id da divisão. */
export type Rankings = Map<string, DivisionRanking>;

/** O ranking oficial do UFC desde junho de 2026 é o "Meta"; o da mídia fica de fora. */
export function readUfcRankings(html: string): Rankings {
  const rankings: Rankings = new Map();
  for (const table of readTables(html)) {
    const label = divisionLabel(table.subsection);
    if (!label || !/meta rankings/i.test(table.section)) continue;
    const ranking: DivisionRanking = { champion: null, ranked: [] };
    for (const { cells, country } of table.rows) {
      const [rank = '', , name = '', record = ''] = cells;
      const entry = { name: cleanName(name), record, country };
      if (/^\d+$/.test(rank) && entry.name) ranking.ranked.push(entry);
      else if (/C$/.test(rank) && entry.name && !/vacant/i.test(name)) ranking.champion ??= entry;
    }
    rankings.set(label.id, ranking);
  }
  return rankings;
}

const ONE_CLASSES: Record<string, string> = {
  W: 'womens-atomweight',
  SW: 'strawweight',
  FLW: 'flyweight',
  BW: 'bantamweight',
  FW: 'featherweight',
  LW: 'lightweight',
  WW: 'welterweight',
  HW: 'heavyweight',
};

/** Campeões de MMA do ONE por divisão, para quando o elenco não marca o "(C)". */
export function readOneChampions(tables: Table[]): Map<string, string> {
  const champions = new Map<string, string>();
  for (const table of tables.filter(({ section }) => section.startsWith('Current champions'))) {
    for (const { cells } of table.rows) {
      const division = ONE_CLASSES[cells[0] ?? ''];
      const name = cleanName(cells[cells.indexOf('MMA') + 1] ?? '');
      if (division && cells.includes('MMA') && name) champions.set(division, name);
    }
  }
  return champions;
}

/** O PFL publica várias divisões lado a lado na mesma tabela. */
export function readPflRankings(tables: Table[]): Rankings {
  const rankings: Rankings = new Map();
  for (const table of tables.filter(({ section, header }) => section === 'Rankings' && header[0] === 'Rank')) {
    table.header.forEach((heading, column) => {
      const label = divisionLabel(heading);
      if (!label) return;
      const seen = new Set<string>();
      const ranked: RankedName[] = [];
      for (const { cells } of table.rows) {
        const name = cleanName(cells[column] ?? '');
        if (!/^\d+$/.test(cells[0] ?? '') || !/\p{L}{2}/u.test(name) || seen.has(slug(name))) continue;
        seen.add(slug(name));
        ranked.push({ name, record: null, country: null });
      }
      rankings.set(label.id, { champion: null, ranked });
    });
  }
  return rankings;
}

/** Grafias do ranking do KSW que diferem do elenco. Conferidas uma a uma: mesma pessoa, mesma divisão. */
const KSW_SPELLINGS: Record<string, string> = {
  'Vitalii Yakymenko': 'Vitaliy Yakimenko',
  'Marcello Morelli': 'Marcelo Morelli',
  'Madras Fleminas': 'Madars Fleminas',
};

/** O KSW também publica várias divisões por tabela, com campeão na linha "C" e a variação de posição depois do nome. */
export function readKswRankings(tables: Table[]): Rankings {
  const rankings: Rankings = new Map();
  let columns: (DivisionRanking | null)[] = [];
  for (const { cells } of tables.filter(({ section }) => section === 'Rankings').flatMap(({ rows }) => rows)) {
    const [rank = '', ...names] = cells;
    if (rank === 'Rank') {
      columns = names.map((heading) => {
        const label = divisionLabel(heading);
        const ranking: DivisionRanking = { champion: null, ranked: [] };
        if (label) rankings.set(label.id, ranking);
        return label && ranking;
      });
      continue;
    }
    names.forEach((cell, column) => {
      const ranking = columns[column];
      const listed = cleanName(cell).replace(/\s*\d+$/, '');
      if (!ranking || !listed) return;
      const entry = { name: KSW_SPELLINGS[listed] ?? listed, record: null, country: null };
      if (rank === 'C') ranking.champion = entry;
      else if (/^\d+$/.test(rank)) ranking.ranked.push(entry);
    });
  }
  return rankings;
}

/** Id do dono do cinturão BMF, marcado no ranking peso por peso do UFC. */
export function readBmfChampion(tables: Table[]): string | null {
  for (const { header, rows } of tables) {
    const row = rows.find(({ cells }) => cells.some((cell) => /BMF Champion/i.test(cell)));
    const nameColumn = header.findIndex((title) => /^(name|fighter)/i.test(title));
    const name = row && cleanName(row.cells[nameColumn] ?? '');
    if (name) return `ufc-${slug(name)}`;
  }
  return null;
}
