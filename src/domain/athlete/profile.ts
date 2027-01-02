import type { GameDate } from '../calendar/gameDate.ts';
import type { FixedEnding } from '../fight/ending.ts';
import type { Outcome } from '../fighter/record.ts';

export const BASES = ['boxing', 'muayThai', 'karate', 'bjj', 'judo', 'wrestling', 'sambo', 'capoeira'] as const;
/** Arte marcial de origem: muda só os lances da narração, nunca a chance de vencer. */
export type Base = (typeof BASES)[number];
export type Stance = 'right' | 'left';

export const AGE = { min: 18, max: 35, initial: 21 } as const;
export const MAX_NAME = 24;

export interface Origin {
  /** Código ISO do país, que também dá nome ao arquivo de cidades. */
  countryCode: string;
  country: string;
  /** null em países sem subdivisão nos dados. */
  region: string | null;
  city: string;
}

/** O que o jogador escolhe na criação. As imagens são data URLs já reduzidas pelo jogo. */
export interface AthleteProfile {
  firstName: string;
  lastName: string;
  nickname: string | null;
  origin: Origin;
  stance: Stance;
  base: Base;
  age: number;
  gym: { name: string; logo: string | null } | null;
  photo: string | null;
}

export interface BackyardOpponent {
  name: string;
  nickname: string;
  ovr: number;
}

/** Luta informal: nunca entra no cartel profissional. */
export interface BackyardFight {
  id: string;
  date: GameDate;
  place: string;
  opponent: BackyardOpponent;
  winProbability: number;
  seed: number;
  outcome: Outcome | null;
  origin: 'simulated' | 'manual' | 'played' | null;
  /** Final escolhido ou jogado. */
  ending: FixedEnding | null;
}

export interface CreatedAthlete extends AthleteProfile {
  backyard: BackyardFight[];
  /** Já assinou com a liga regional, e a carreira profissional começou. */
  isPro: boolean;
}

export const fullName = ({ firstName, lastName }: Pick<AthleteProfile, 'firstName' | 'lastName'>) =>
  `${firstName} ${lastName}`.trim();
/** Tira espaços repetidos e caracteres de controle, e respeita o tamanho máximo. */
export const cleanName = (text: string) =>
  text
    .replace(/\p{C}/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME);
