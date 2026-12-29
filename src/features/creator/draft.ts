import { AGE, cleanName, type AthleteProfile, type Base, type Stance } from '../../domain/athlete/profile';
import type { Country } from '../../services/providers/placesProvider';

export interface Draft {
  firstName: string;
  lastName: string;
  nickname: string;
  photo: string | null;
  country: Country;
  region: string | null;
  /** O país escolhido não tem subdivisões nos dados. */
  hasNoRegions: boolean;
  city: string | null;
  divisionId: string;
  age: number;
  stance: Stance;
  base: Base;
  gymName: string;
  gymLogo: string | null;
}
export type ChangeDraft = (changes: Partial<Draft>) => void;
export interface StepProps {
  draft: Draft;
  change: ChangeDraft;
}

export const EMPTY_DRAFT: Draft = {
  firstName: '',
  lastName: '',
  nickname: '',
  photo: null,
  country: { code: 'BR', name: 'Brasil' },
  region: null,
  hasNoRegions: false,
  city: null,
  divisionId: 'lightweight',
  age: AGE.initial,
  stance: 'right',
  base: 'boxing',
  gymName: '',
  gymLogo: null,
};

export type Missing = 'firstName' | 'lastName' | 'region' | 'city';

/** O que falta preencher em cada passo. */
export function missingIn(step: number, draft: Draft): Missing | null {
  if (step === 0) {
    if (!cleanName(draft.firstName)) return 'firstName';
    return cleanName(draft.lastName) ? null : 'lastName';
  }
  if (step === 1) {
    if (!draft.region && !draft.hasNoRegions) return 'region';
    return draft.city ? null : 'city';
  }
  return null;
}

export function toProfile(draft: Draft): AthleteProfile {
  const gymName = cleanName(draft.gymName);
  return {
    firstName: cleanName(draft.firstName),
    lastName: cleanName(draft.lastName),
    nickname: cleanName(draft.nickname) || null,
    origin: { countryCode: draft.country.code, country: draft.country.name, region: draft.region, city: draft.city ?? '' },
    stance: draft.stance,
    base: draft.base,
    age: draft.age,
    gym: gymName ? { name: gymName, logo: draft.gymLogo } : null,
    photo: draft.photo,
  };
}
