import { CAREER_SCHEMA, type Career, type CareerFighter, type FightResult } from '../../domain/career/career';
import type { OrgState } from '../../domain/events/event';
import { parseCareer, type ParsedCareer } from './careerFormat';

/** O save da v0.2.2 à v0.2.4: só atletas reais, com OVR que nunca mudava. */
export interface CareerV3 extends Omit<Career, 'created' | 'fighters' | 'history' | 'organizations'> {
  fighters: Record<string, Omit<CareerFighter, 'kind'>>;
  history: Omit<FightResult, 'ovrBefore' | 'ovrAfter'>[];
  organizations: Omit<OrgState, 'isFictional'>[];
}

export function upgradeV3(old: CareerV3): Career {
  const ovr = old.fighters[old.athleteId]?.ovr ?? 0;
  return {
    ...old,
    schemaVersion: CAREER_SCHEMA,
    created: null,
    fighters: Object.fromEntries(Object.entries(old.fighters).map(([id, fighter]) => [id, { ...fighter, kind: 'real' }])),
    history: old.history.map((fight) => ({ ...fight, ovrBefore: ovr, ovrAfter: ovr })),
    organizations: old.organizations.map((org) => ({ ...org, isFictional: false })),
  };
}

export function migrateV3(data: unknown): ParsedCareer {
  try {
    return parseCareer(upgradeV3(data as CareerV3));
  } catch {
    // Campo ausente ou de outro tipo: o arquivo está danificado.
    return { ok: false, reason: 'invalid' };
  }
}
