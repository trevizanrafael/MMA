import type { Position } from '../domain/career/career';

/** "Cinturão" e "3º" (lugar) servem para as divisões masculinas e femininas. */
export const formatPosition = (position: Position) => (position === 0 ? 'Cinturão' : `${position}º`);

export const formatPercent = (value: number) => `${Math.round(value * 100)}%`;

export const formatHeight = (centimeters: number) => `${(centimeters / 100).toFixed(2).replace('.', ',')} m`;

/** Separa o último nome, que ganha destaque no cartaz da luta. */
export function splitName(name: string): { first: string; last: string } {
  const index = name.lastIndexOf(' ');
  return { first: name.slice(0, Math.max(0, index)), last: name.slice(index + 1) };
}
