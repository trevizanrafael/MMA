import { SLOTS, type Slot } from '../services/storage/careerRepository';

export const CAREER_TABS = ['geral', 'eventos', 'lutas', 'ranking', 'atleta'] as const;
export type CareerTab = (typeof CAREER_TABS)[number];

export type Route =
  | { screen: 'home' }
  | { screen: 'slots' }
  | { screen: 'newCareer'; slot: Slot }
  | { screen: 'career'; slot: Slot; tab: CareerTab }
  | { screen: 'settings' }
  | { screen: 'credits' }
  | { screen: 'guide' }
  | { screen: 'notFound' };

// Rotas em hash: recarregar qualquer tela funciona no GitHub Pages sem servidor.
export const PATHS = {
  home: '#/',
  slots: '#/carreira',
  settings: '#/configuracoes',
  credits: '#/creditos',
  guide: '#/guia',
} as const;

export const newCareerPath = (slot: Slot) => `${PATHS.slots}/${slot}/nova`;
export const careerPath = (slot: Slot, tab: CareerTab = 'geral') => `${PATHS.slots}/${slot}/${tab}`;

function parseCareerRoute([slotText, section = 'geral', ...extra]: string[]): Route {
  if (slotText === undefined) return { screen: 'slots' };
  const slot = SLOTS.find((value) => String(value) === slotText);
  const tab = CAREER_TABS.find((id) => id === section);
  if (!slot || extra.length > 0) return { screen: 'notFound' };
  if (section === 'nova') return { screen: 'newCareer', slot };
  return tab ? { screen: 'career', slot, tab } : { screen: 'notFound' };
}

export function parseRoute(hash: string): Route {
  const [screen = '', ...rest] = hash.replace(/^#?\/?/, '').replace(/\/$/, '').split('/');
  if (screen === 'carreira') return parseCareerRoute(rest);
  if (rest.length > 0) return { screen: 'notFound' };
  switch (screen) {
    case '':
      return { screen: 'home' };
    case 'configuracoes':
      return { screen: 'settings' };
    case 'creditos':
      return { screen: 'credits' };
    case 'guia':
      return { screen: 'guide' };
    default:
      return { screen: 'notFound' };
  }
}

/** Destino da ação "voltar"; o início não tem para onde voltar. */
export function parentPath(route: Route): string | null {
  switch (route.screen) {
    case 'home':
      return null;
    case 'newCareer':
    case 'career':
      return PATHS.slots;
    case 'guide':
      return PATHS.credits;
    default:
      return PATHS.home;
  }
}
