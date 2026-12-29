import { parse, type HTMLElement } from 'node-html-parser';
import type { FightRecord } from '../../src/domain/fighter/record.ts';

export interface Row {
  cells: string[];
  country: string | null;
  /** Título do artigo que cada célula aponta. */
  links: (string | null)[];
}
export interface Table {
  /** Títulos de seção acima da tabela (h2 e h3). */
  section: string;
  subsection: string;
  header: string[];
  rows: Row[];
}

const clean = (element: HTMLElement) =>
  element.textContent.replace(/\[\s*[\w\s]*\s*\]/g, '').replace(/\s+/g, ' ').trim();

/** Só artigos da própria Wikipédia em inglês; páginas especiais e âncoras não contam. */
export function articleOf(link: HTMLElement | null): string | null {
  const title = /^(?:https:\/\/en\.wikipedia\.org)?\/wiki\/([^:#?]+)$/.exec(link?.getAttribute('href') ?? '')?.[1];
  return title ? decodeURIComponent(title).replaceAll('_', ' ') : null;
}

/** Lê as linhas repetindo as células mescladas na vertical em todas as linhas que elas ocupam. */
function readMergedRows(rows: HTMLElement[]): Row[] {
  const spans: ({ cell: HTMLElement; left: number } | undefined)[] = [];
  return rows.map((row) => {
    const own = row.querySelectorAll('td, th');
    const cells: HTMLElement[] = [];
    for (let column = 0; own.length > 0 || (spans[column]?.left ?? 0) > 0; column += 1) {
      const span = spans[column];
      if (span && span.left > 0) {
        span.left -= 1;
        cells.push(span.cell);
        continue;
      }
      const cell = own.shift();
      if (!cell) break;
      cells.push(cell);
      spans[column] = { cell, left: Number(cell.getAttribute('rowspan') ?? 1) - 1 };
    }
    return readRow(cells);
  });
}

function readRow(cells: HTMLElement[]): Row {
  const flag = cells
    .slice(0, 3)
    .map((cell) => /File:Flag_of_([^"]+?)\.(?:svg|png)/.exec(cell.innerHTML)?.[1])
    .find(Boolean);
  return {
    cells: cells.map(clean),
    country: flag ? decodeURIComponent(flag) : null,
    links: cells.map((cell) => articleOf(cell.querySelector('a[href]'))),
  };
}

/**
 * Todas as tabelas de dados da página, na ordem, com a seção a que pertencem.
 * `repeatsMerged` copia as células mescladas para cada linha que elas ocupam.
 */
export function readTables(html: string, { repeatsMerged = false } = {}): Table[] {
  const root = parse(html, { blockTextElements: { script: false, style: false } });
  const nodes = root.querySelectorAll('h2, h3, table.wikitable').sort((a, b) => a.range[0] - b.range[0]);
  const tables: Table[] = [];
  let section = '';
  let subsection = '';
  for (const node of nodes) {
    if (node.rawTagName.toLowerCase() === 'h2') {
      section = clean(node);
      subsection = '';
    } else if (node.rawTagName.toLowerCase() === 'h3') {
      subsection = clean(node);
    } else {
      const lines = node.querySelectorAll('tr');
      const [first, ...rows] = repeatsMerged
        ? readMergedRows(lines)
        : lines.map((line) => readRow(line.querySelectorAll('td, th')));
      if (first) tables.push({ section, subsection, header: first.cells, rows });
    }
  }
  return tables;
}

/** Lê "37–12–1 (1 NC)" ou "18–5 (1)". */
export function parseRecord(text: string): FightRecord | null {
  const match = /^(\d+)[–-](\d+)(?:[–-](\d+))?\s*(?:\((\d+)(?:\s*NC)?\))?/.exec(text);
  if (!match) return null;
  const [, wins, losses, draws = 0, noContests = 0] = match;
  return { wins: Number(wins), losses: Number(losses), draws: Number(draws), noContests: Number(noContests) };
}

export const cleanName = (text: string) =>
  text
    .replace(/\([^)]*\)/g, '')
    .replace(/[*†‡^#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const slug = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/ł/gi, 'l')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
