import { createContext, useContext, useEffect } from 'react';
import type { InputDevice } from './actions';

export interface ActionHandlers {
  back: () => void;
  section: (step: 1 | -1) => void;
}

export type RegisterHandler = <K extends keyof ActionHandlers>(kind: K, handler: ActionHandlers[K]) => () => void;

export interface InputState {
  device: InputDevice;
  /** Nome do controle conectado, ou null. */
  padName: string | null;
  register: RegisterHandler;
  /** Enquanto uma tela usa o controle por conta própria, os menus param de ouvi-lo. Devolve a função que solta. */
  claimPad: () => () => void;
}

export const InputContext = createContext<InputState | null>(null);

export function useInput(): InputState {
  const value = useContext(InputContext);
  if (!value) throw new Error('useInput precisa estar dentro de InputProvider');
  return value;
}

/** O último handler registrado tem prioridade: um modal recebe "voltar" antes da tela. */
export function useActionHandler<K extends keyof ActionHandlers>(kind: K, handler: ActionHandlers[K]): void {
  const { register } = useInput();
  useEffect(() => register(kind, handler), [register, kind, handler]);
}
