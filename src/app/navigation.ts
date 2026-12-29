// O histórico do navegador guarda em cada entrada o número dela. Com isso dá para saber se o jogador
// está voltando e devolver a rolagem e o foco de onde ele saiu.

interface Spot {
  scroll: number;
  href: string | null;
}

const spots = new Map<number, Spot>();
let current = 0;
let returningTo: Spot | null = null;

function savedIndex(): number | null {
  const { index } = (window.history.state ?? {}) as { index?: unknown };
  return typeof index === 'number' ? index : null;
}

function onHashChange() {
  const index = savedIndex();
  if (index !== current) {
    const active = document.activeElement;
    spots.set(current, { scroll: window.scrollY, href: active?.getAttribute('href') ?? null });
  }
  returningTo = index === null ? null : (spots.get(index) ?? null);
  current = index ?? current + 1;
  if (index === null) window.history.replaceState({ index: current }, '');
}

/** Liga o controle antes de qualquer tela ler o endereço. */
export function startNavigation(): void {
  window.history.scrollRestoration = 'manual';
  const index = savedIndex();
  if (index === null) window.history.replaceState({ index: 0 }, '');
  current = index ?? 0;
  window.addEventListener('hashchange', onHashChange);
}

/** Onde o jogador estava nesta entrada, quando ele chega nela voltando. */
export const spotToRestore = () => returningTo;

/** Troca o endereço sem criar entrada: abas e filtros não enchem o "voltar". */
export function replaceHash(hash: string): void {
  spots.delete(current);
  window.history.replaceState({ index: current }, '', hash);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

/** Volta para a tela anterior do jogo ou, se o endereço foi aberto direto, para a tela de cima. */
export function goBackOr(parent: string): void {
  if (current > 0) window.history.back();
  else window.location.hash = parent;
}
