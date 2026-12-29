import { estimateOvr } from '../../src/domain/fighter/estimateOvr.ts';
import type { Division, Fighter } from '../../src/domain/world/catalog.ts';
import { MIN_ROSTER } from '../../src/domain/world/catalog.ts';
import { countryName, divisionLabel } from './labels.ts';
import type { Rankings, RankedName } from './rankings.ts';
import { cleanName, parseRecord, slug, type Row, type Table } from './tables.ts';

interface OrganizationInput {
  id: string;
  /** Seção da página que contém o elenco de MMA. */
  rosterSection: string;
  ovrOffset: number;
  tables: Table[];
  rankings: Rankings;
  /** Campeões por divisão, usados só quando o elenco não indica nenhum. */
  champions?: Map<string, string>;
}

type Draft = Omit<Fighter, 'ovr'>;

function readFighter(orgId: string, header: string[], { cells, country }: Row): Draft | null {
  const cell = (name: string) => cells[header.indexOf(name)] ?? '';
  const name = cleanName(cell('Name'));
  const record = parseRecord(cell('MMA record'));
  if (!name || !record) return null;
  const height = /\((\d)\.(\d\d) m\)/.exec(cell('Ht.'));
  return {
    id: `${orgId}-${slug(name)}`,
    name,
    nickname: cell('Nickname') || null,
    country: country ? countryName(country) : null,
    age: /^\d+$/.test(cell('Age')) ? Number(cell('Age')) : null,
    heightCm: height ? Number(`${height[1]}${height[2]}`) : null,
    record,
  };
}

export function buildOrganization({ id: orgId, rosterSection, ovrOffset, tables, rankings, champions }: OrganizationInput) {
  const drafts = new Map<string, Draft>();
  const divisions: Division[] = [];
  const warnings: string[] = [];

  const rosters = tables.filter(({ section, header }) => section === rosterSection && header.includes('MMA record'));
  for (const table of rosters) {
    const label = divisionLabel(table.subsection);
    const limitKg = Number(/([\d.]+) kg/.exec(table.subsection)?.[1]);
    if (!label || !limitKg) continue;
    const roster: string[] = [];
    let championId: string | null = null;
    for (const row of table.rows) {
      const fighter = readFighter(orgId, table.header, row);
      if (!fighter || roster.includes(fighter.id)) continue;
      if (!drafts.has(fighter.id)) drafts.set(fighter.id, fighter);
      roster.push(fighter.id);
      if (/\(C\)/.test(row.cells[table.header.indexOf('Name')] ?? '')) championId ??= fighter.id;
    }
    const listedId = `${orgId}-${slug(champions?.get(label.id) ?? '')}`;
    if (!championId && roster.includes(listedId)) championId = listedId;
    divisions.push({ ...label, orgId, limitKg, championId, ranked: [], roster });
  }

  // Um atleta pode estar ranqueado numa divisão e listado no elenco de outra.
  const place = (division: Division, entry: RankedName): string | null => {
    const id = `${orgId}-${slug(entry.name)}`;
    if (!drafts.has(id)) {
      const record = parseRecord(entry.record ?? '');
      if (!record) {
        warnings.push(`${orgId}/${division.id}: ${entry.name} está no ranking, mas não no elenco`);
        return null;
      }
      const country = entry.country ? countryName(entry.country) : null;
      drafts.set(id, { id, name: entry.name, nickname: null, country, age: null, heightCm: null, record });
    }
    if (!division.roster.includes(id)) division.roster.push(id);
    return id;
  };
  for (const division of divisions) {
    const ranking = rankings.get(division.id);
    if (!ranking) continue;
    if (ranking.champion) division.championId = place(division, ranking.champion);
    division.ranked = ranking.ranked
      .map((entry) => place(division, entry))
      .filter((id): id is string => id !== null && id !== division.championId);
  }

  const kept = divisions.filter((division) => division.roster.length >= MIN_ROSTER);
  const fighters: Fighter[] = [...drafts.values()]
    .filter(({ id }) => kept.some((division) => division.roster.includes(id)))
    .map((draft) => {
      const positions = kept.flatMap(({ championId, ranked }) => {
        if (championId === draft.id) return [0];
        const index = ranked.indexOf(draft.id);
        return index < 0 ? [] : [index + 1];
      });
      const position = positions.length > 0 ? Math.min(...positions) : null;
      return { ...draft, ovr: estimateOvr(draft.record, { position, orgOffset: ovrOffset }) };
    });
  return { divisions: kept, fighters, warnings };
}
