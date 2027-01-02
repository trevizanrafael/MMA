import type { Position } from '../domain/career/career';

/** "Cinturão" e "3º" (lugar) servem para as divisões masculinas e femininas. */
export const formatPosition = (position: Position) => (position === 0 ? 'Cinturão' : `${position}º`);

export const formatPercent = (value: number) => `${Math.round(value * 100)}%`;

export const formatHeight = (centimeters: number) => `${(centimeters / 100).toFixed(2).replace('.', ',')} m`;

/** "de Ridder", "dos Anjos", "van Steenis" e "Rountree Jr." são um sobrenome só. */
const SURNAME = /(?<=\s)(?:(?:d[aeio]|d[ao]s|del|della|van|von|der|den|la|le|el|al|st\.) )*\S+(?: (?:jr\.?|sr\.?|i{2,3}))?$/iu;

/** Separa o sobrenome, que ganha destaque no cartaz da luta. */
export function splitName(name: string): { first: string; last: string } {
  const last = SURNAME.exec(name)?.[0] ?? name;
  return { first: name.slice(0, name.length - last.length).trim(), last };
}
