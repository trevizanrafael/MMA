import { parse, type HTMLElement } from 'node-html-parser';
import type { FightRecord } from '../../src/domain/fighter/record.ts';

export interface Row {
  cells: string[];
  country: string | null;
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

function readRow(row: HTMLElement): Row {
  const cells = row.querySelectorAll('td, th');
  const flag = cells
    .slice(0, 3)
    .map((cell) => /File:Flag_of_([^"]+?)\.(?:svg|png)/.exec(cell.innerHTML)?.[1])
    .find(Boolean);
  return { cells: cells.map(clean), country: flag ? decodeURIComponent(flag) : null };
}

/** Todas as tabelas de dados da página, na ordem, com a seção a que pertencem. */
export function readTables(html: string): Table[] {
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
      const [first, ...rest] = node.querySelectorAll('tr');
      if (first) tables.push({ section, subsection, header: readRow(first).cells, rows: rest.map(readRow) });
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
