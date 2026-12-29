const CLASSES: Record<string, string> = {
  heavyweight: 'Peso-pesado',
  'light heavyweight': 'Meio-pesado',
  middleweight: 'Peso-médio',
  welterweight: 'Meio-médio',
  lightweight: 'Peso-leve',
  featherweight: 'Peso-pena',
  bantamweight: 'Peso-galo',
  flyweight: 'Peso-mosca',
  strawweight: 'Peso-palha',
  atomweight: 'Peso-átomo',
};

export interface DivisionLabel {
  id: string;
  name: string;
}

/** "Women's flyweights (125 lb, 56 kg)" vira { id: 'womens-flyweight', name: 'Peso-mosca feminino' }. */
export function divisionLabel(heading: string): DivisionLabel | null {
  const text = heading.toLowerCase().replace(/\(.*$/, '').replace(/’/g, "'").trim();
  const isWomen = text.startsWith("women's ");
  const key = text.replace(/^women's /, '').replace(/s$/, '');
  const name = CLASSES[key];
  if (!name) return null;
  const id = key.replace(' ', '-');
  return isWomen ? { id: `womens-${id}`, name: `${name} feminino` } : { id, name };
}

const SPECIAL_COUNTRIES: Record<string, string> = {
  England: 'Inglaterra',
  Scotland: 'Escócia',
  Wales: 'País de Gales',
  'Northern Ireland': 'Irlanda do Norte',
  Turkey: 'Turquia',
  Myanmar: 'Mianmar',
  Palestine: 'Palestina',
  'Hong Kong': 'Hong Kong',
  'Czech Republic': 'República Tcheca',
  'Democratic Republic of the Congo': 'RD Congo',
  "People's Republic of China": 'China',
  Taliban: 'Afeganistão',
};

const english = new Intl.DisplayNames(['en'], { type: 'region' });
const portuguese = new Intl.DisplayNames(['pt-BR'], { type: 'region' });
const byEnglishName = new Map<string, string>();
const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
for (const code of letters.flatMap((a) => letters.map((b) => a + b))) {
  const name = english.of(code);
  if (name && name !== code && !byEnglishName.has(name)) byEnglishName.set(name, portuguese.of(code) ?? name);
}

/** Recebe o nome do arquivo da bandeira, como "the_United_States" ou "Canada_(Pantone)". */
export function countryName(flag: string): string | null {
  const name = flag.replace(/_/g, ' ').replace(/\s*\(.*$/, '').replace(/^the /, '');
  return SPECIAL_COUNTRIES[name] ?? byEnglishName.get(name) ?? null;
}
