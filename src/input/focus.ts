import type { Direction } from './actions';
import { pickNext, type Box } from './spatial';

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)';
const SCROLL_STEP = 0.6;
const MAX_JUMP = 0.5;

export function isTextEntry(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || target.matches('input, select, textarea');
}

/** Num campo de texto, só Escape e as setas verticais saem dele; o resto é digitação. */
export function leavesTextEntry({ key, target }: KeyboardEvent): boolean {
  if (key === 'Escape') return true;
  return (key === 'ArrowUp' || key === 'ArrowDown') && target instanceof HTMLInputElement;
}

export const openDialog = () => document.querySelector<HTMLDialogElement>('dialog[open]');

function focusables(): HTMLElement[] {
  const scope: ParentNode = openDialog() ?? document;
  return [...scope.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
}

/** Além desta distância é melhor rolar a página do que pular o conteúdo no meio. */
function isFarAway(box: Box): boolean {
  const margin = window.innerHeight * MAX_JUMP;
  return box.top > window.innerHeight + margin || box.bottom < -margin;
}

function scrollPage(direction: Direction): boolean {
  if (direction === 'left' || direction === 'right') return false;
  const sign = direction === 'down' ? 1 : -1;
  window.scrollBy({ top: sign * window.innerHeight * SCROLL_STEP });
  return true;
}

/** Das abas, "para baixo" cai na ação principal da tela, mesmo que ela não esteja logo abaixo. */
function mainActionBelow(active: HTMLElement, direction: Direction, items: HTMLElement[]): HTMLElement | undefined {
  if (direction !== 'down' || active.role !== 'tab') return undefined;
  return items.find((el) => el.closest('[data-nav-main]'));
}

export function moveFocus(direction: Direction): boolean {
  const items = focusables();
  const active = document.activeElement;
  const isOnItem = active instanceof HTMLElement && items.includes(active);
  if (!isOnItem) {
    const start = items.find((el) => el.hasAttribute('data-nav-start')) ?? items[0];
    start?.focus();
    return start !== undefined;
  }

  const mainAction = mainActionBelow(active, direction, items);
  if (mainAction) {
    mainAction.focus();
    return true;
  }

  const others = items.filter((el) => el !== active);
  const boxes = others.map((el) => el.getBoundingClientRect());
  const index = pickNext(active.getBoundingClientRect(), boxes, direction);
  const target = others[index];
  const box = boxes[index];
  if (!target || !box || isFarAway(box)) return scrollPage(direction);
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  return true;
}

export function confirmFocused(): void {
  const active = document.activeElement;
  if (active instanceof HTMLElement && focusables().includes(active)) active.click();
}
