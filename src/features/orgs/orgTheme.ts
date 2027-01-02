import { useLayoutEffect, useSyncExternalStore } from 'react';

/** O que muda na arena de cada organização. As cores da interface ficam em `styles/orgs.css`. */
export interface ArenaLook {
  /** Nome curto escrito no painel de LED, na lona e no cinturão. */
  name: string;
  /** Lados da grade: cada organização luta na sua. */
  sides: number;
  /** Cor principal e cor de apoio das luzes, da faixa da grade e da lona. */
  accent: string;
  second: string;
  mat: string;
}

const HOUSE: ArenaLook = { name: 'MMA', sides: 8, accent: '#c8ff2e', second: '#5b8dff', mat: '#3a413d' };

const LOOKS: Readonly<Record<string, ArenaLook>> = {
  ufc: { name: 'UFC', sides: 8, accent: '#ff3b2c', second: '#e6b450', mat: '#3b3b3e' },
  pfl: { name: 'PFL', sides: 10, accent: '#4f86ff', second: '#ff2d3a', mat: '#343c4c' },
  one: { name: 'ONE', sides: 16, accent: '#ffd24a', second: '#ffffff', mat: '#2e2d2b' },
  ksw: { name: 'KSW', sides: 16, accent: '#e8edf2', second: '#e0213f', mat: '#443f42' },
  'vira-lata': { name: 'Vira-Lata', sides: 8, accent: '#ffa03c', second: '#35c77b', mat: '#4a4036' },
};

export const arenaLookOf = (orgId: string | null | undefined): ArenaLook => LOOKS[orgId ?? ''] ?? HOUSE;

// A arena fica fora das telas da carreira, então quem está em cena avisa por aqui.
let current: string | null = null;
const listeners = new Set<() => void>();

function setOrgInView(orgId: string | null) {
  current = orgId;
  if (orgId) document.documentElement.dataset.org = orgId;
  else delete document.documentElement.dataset.org;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Organização que veste o jogo agora; null nas telas da casa. */
export const useOrgInView = () => useSyncExternalStore(subscribe, () => current);

/** Veste o jogo com a identidade de uma organização enquanto a tela estiver aberta. */
export function useOrgDress(orgId: string | null) {
  useLayoutEffect(() => {
    setOrgInView(orgId);
  }, [orgId]);
  useLayoutEffect(() => () => setOrgInView(null), []);
}
