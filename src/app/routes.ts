import { SLOTS, type Slot } from '../services/storage/careerRepository';

export const CAREER_TABS = ['geral', 'eventos', 'lutas', 'ranking', 'ligas', 'atleta'] as const;
export type CareerTab = (typeof CAREER_TABS)[number];

/** Tela aberta por cima de uma aba: qualquer lutador, evento ou luta da carreira. */
export type CareerDetail =
  | { kind: 'fighter'; id: string }
  | { kind: 'event'; id: string }
  | { kind: 'fight'; date: string; redId: string };

export interface CareerRoute {
  screen: 'career';
  slot: Slot;
  tab: CareerTab;
  /** Organização e categoria escolhidas em Eventos e Ranking. */
  filter: { orgId: string | null; divisionId: string | null };
  detail: CareerDetail | null;
}

/** Como começar: criando um atleta ou com um real. Sem escolha, a tela pergunta. */
const STARTS = ['criar', 'real'] as const;
export type CareerStart = (typeof STARTS)[number];

export type Route =
  | { screen: 'home' }
  | { screen: 'slots' }
  | { screen: 'newCareer'; slot: Slot; start: CareerStart | null }
  | CareerRoute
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

export const newCareerPath = (slot: Slot, start?: CareerStart) =>
  [`${PATHS.slots}/${slot}/nova`, start].filter(Boolean).join('/');
export const careerPath = (slot: Slot, tab: CareerTab = 'geral') => `${PATHS.slots}/${slot}/${tab}`;

export const rankingPath = (slot: Slot, orgId: string, divisionId?: string) =>
  [careerPath(slot, 'ranking'), orgId, divisionId].filter(Boolean).join('/');
export const eventsPath = (slot: Slot, orgId: string) => `${careerPath(slot, 'eventos')}/${orgId}`;
export const fighterPath = (slot: Slot, id: string) => `${PATHS.slots}/${slot}/lutador/${id}`;
export const eventPath = (slot: Slot, id: string) => `${PATHS.slots}/${slot}/evento/${id}`;
export const fightPath = (slot: Slot, { date, redId }: { date: string; redId: string }) =>
  `${PATHS.slots}/${slot}/luta/${date}/${redId}`;

const NO_FILTER = { orgId: null, divisionId: null };
/** Quantos pedaços a mais cada aba aceita no endereço. */
const FILTERS: Partial<Record<CareerTab, number>> = { eventos: 1, ranking: 2 };

function parseDetail(section: string, [first, second, ...extra]: string[]): CareerDetail | null {
  if (!first || extra.length > 0) return null;
  if (section === 'luta') return second ? { kind: 'fight', date: first, redId: second } : null;
  if (second) return null;
  if (section === 'lutador') return { kind: 'fighter', id: first };
  return section === 'evento' ? { kind: 'event', id: first } : null;
}

function parseCareerRoute([slotText, section = 'geral', ...extra]: string[]): Route {
  if (slotText === undefined) return { screen: 'slots' };
  const slot = SLOTS.find((value) => String(value) === slotText);
  const tab = CAREER_TABS.find((id) => id === section);
  if (!slot) return { screen: 'notFound' };
  if (section === 'nova') {
    const start = STARTS.find((id) => id === extra[0]) ?? null;
    return extra.length === (start ? 1 : 0) ? { screen: 'newCareer', slot, start } : { screen: 'notFound' };
  }
  const detail = parseDetail(section, extra);
  if (detail) {
    return { screen: 'career', slot, tab: detail.kind === 'fighter' ? 'ranking' : 'eventos', filter: NO_FILTER, detail };
  }
  if (!tab || extra.length > (FILTERS[tab] ?? 0)) return { screen: 'notFound' };
  const [orgId = null, divisionId = null] = extra;
  return { screen: 'career', slot, tab, filter: { orgId, divisionId }, detail: null };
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
    case 'career':
      return route.detail ? careerPath(route.slot, route.tab) : PATHS.slots;
    case 'newCareer':
      return route.start ? newCareerPath(route.slot) : PATHS.slots;
    case 'guide':
      return PATHS.credits;
    default:
      return PATHS.home;
  }
}
