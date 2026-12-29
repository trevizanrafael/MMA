import type { GameDate } from '../calendar/gameDate.ts';
import type { FightRecord } from '../fighter/record.ts';

export const CATALOG_SCHEMA = 1;

/** Atleta real, inventado pelo jogo ou criado pelo jogador. */
export type FighterKind = 'real' | 'fictional' | 'created';

export interface Fighter {
  id: string;
  name: string;
  nickname: string | null;
  country: string | null;
  age: number | null;
  heightCm: number | null;
  record: FightRecord;
  /** Estimativa do jogo; ver estimateOvr. */
  ovr: number;
  /** Ausente no catálogo publicado, em que todos são reais. */
  kind?: FighterKind;
}

export interface Division {
  id: string;
  orgId: string;
  name: string;
  limitKg: number;
  championId: string | null;
  /** Ranking real na data do catálogo; vazio quando a organização não publica um. */
  ranked: string[];
  /** Todos os atletas da divisão, inclusive campeão e ranqueados. */
  roster: string[];
}

export interface Organization {
  id: string;
  name: string;
  isFictional?: boolean;
}

export interface CatalogSource {
  title: string;
  url: string;
  revision: string;
  license: string;
}

export interface Catalog {
  schemaVersion: typeof CATALOG_SCHEMA;
  datasetVersion: string;
  fetchedAt: GameDate;
  sources: CatalogSource[];
  organizations: Organization[];
  divisions: Division[];
  /** Dono real do cinturão BMF do UFC na data do catálogo. */
  bmfChampionId?: string | null;
  fighters: Record<string, Fighter>;
}

export const MIN_ROSTER = 4;

/** Problemas de integridade; lista vazia significa catálogo utilizável. */
export function catalogProblems(catalog: Catalog): string[] {
  const problems: string[] = [];
  if (catalog.divisions.length === 0) problems.push('nenhuma divisão');
  for (const division of catalog.divisions) {
    const label = `${division.orgId}/${division.id}`;
    const roster = new Set(division.roster);
    if (roster.size !== division.roster.length) problems.push(`${label}: atleta repetido`);
    if (roster.size < MIN_ROSTER) problems.push(`${label}: menos de ${MIN_ROSTER} atletas`);
    if (division.roster.some((id) => !catalog.fighters[id])) problems.push(`${label}: atleta sem cadastro`);
    const placed = [...division.ranked, ...(division.championId ? [division.championId] : [])];
    if (new Set(placed).size !== placed.length) problems.push(`${label}: ranking com repetição`);
    if (placed.some((id) => !roster.has(id))) problems.push(`${label}: ranqueado fora do elenco`);
  }
  if (catalog.bmfChampionId && !catalog.fighters[catalog.bmfChampionId]) problems.push('campeão BMF sem cadastro');
  return problems;
}
