import type { CareerFighter } from '../../domain/career/career';
import type { OrgState } from '../../domain/events/event';
import type { Catalog } from '../../domain/world/catalog';
import type { ParsedCareer } from './careerFormat';
import { migrateV4, type CareerV4 } from './migrateV4';

/** O save da v0.2.2 à v0.2.4: só atletas reais, com OVR que nunca mudava. */
export interface CareerV3 extends Omit<CareerV4, 'created' | 'fighters' | 'history' | 'organizations'> {
  fighters: Record<string, Omit<CareerFighter, 'kind'>>;
  history: Omit<CareerV4['history'][number], 'ovrBefore' | 'ovrAfter'>[];
  organizations: Omit<OrgState, 'isFictional'>[];
}

export function upgradeV3(old: CareerV3): CareerV4 {
  const ovr = old.fighters[old.athleteId]?.ovr ?? 0;
  return {
    ...old,
    schemaVersion: 4,
    created: null,
    fighters: Object.fromEntries(Object.entries(old.fighters).map(([id, fighter]) => [id, { ...fighter, kind: 'real' }])),
    history: old.history.map((fight) => ({ ...fight, ovrBefore: ovr, ovrAfter: ovr })),
    organizations: old.organizations.map((org) => ({ ...org, isFictional: false })),
  };
}

export function migrateV3(data: unknown, catalog: Catalog): ParsedCareer {
  try {
    return migrateV4(upgradeV3(data as CareerV3), catalog);
  } catch {
    // Campo ausente ou de outro tipo: o arquivo está danificado.
    return { ok: false, reason: 'invalid' };
  }
}
