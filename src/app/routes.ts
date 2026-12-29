export const CAREER_TABS = ['geral', 'agenda', 'ranking', 'organizacoes', 'atleta'] as const;
export type CareerTab = (typeof CAREER_TABS)[number];

export type Route =
  | { screen: 'home' }
  | { screen: 'career'; tab: CareerTab }
  | { screen: 'settings' }
  | { screen: 'credits' }
  | { screen: 'guide' }
  | { screen: 'notFound' };

// Rotas em hash: recarregar qualquer tela funciona no GitHub Pages sem servidor.
export const PATHS = {
  home: '#/',
  career: '#/carreira',
  settings: '#/configuracoes',
  credits: '#/creditos',
  guide: '#/guia',
} as const;

export const careerPath = (tab: CareerTab) => `${PATHS.career}/${tab}`;

export function parseRoute(hash: string): Route {
  const [screen = '', section, ...extra] = hash.replace(/^#?\/?/, '').replace(/\/$/, '').split('/');
  if (extra.length > 0) return { screen: 'notFound' };
  if (screen === 'carreira') {
    const tab = section === undefined ? 'geral' : CAREER_TABS.find((id) => id === section);
    return tab ? { screen: 'career', tab } : { screen: 'notFound' };
  }
  if (section !== undefined) return { screen: 'notFound' };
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
  if (route.screen === 'home') return null;
  return route.screen === 'guide' ? PATHS.credits : PATHS.home;
}
