import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Action, InputDevice } from './actions';
import { confirmFocused, isTextEntry, leavesTextEntry, moveFocus, openDialog } from './focus';
import { InputContext, type ActionHandlers, type RegisterHandler } from './inputContext';
import { actionFromKey } from './keyboard';
import { useGamepad } from './useGamepad';

type HandlerStacks = { [K in keyof ActionHandlers]: ActionHandlers[K][] };

export function InputProvider({ children }: { children: ReactNode }) {
  const [device, setDevice] = useState<InputDevice>('pointer');
  const stacks = useRef<HandlerStacks>({ back: [], section: [] });

  const claims = useRef(0);
  const claimPad = useCallback(() => {
    claims.current += 1;
    return () => {
      claims.current -= 1;
    };
  }, []);

  const register = useCallback<RegisterHandler>((kind, handler) => {
    const stack = stacks.current[kind] as (typeof handler)[];
    stack.push(handler);
    return () => {
      const index = stack.lastIndexOf(handler);
      if (index >= 0) stack.splice(index, 1);
    };
  }, []);

  const perform = useCallback((action: Action): boolean => {
    switch (action.type) {
      case 'navigate':
        return moveFocus(action.direction);
      case 'confirm':
        confirmFocused();
        return true;
      case 'back': {
        const handler = stacks.current.back.at(-1);
        handler?.();
        return handler !== undefined;
      }
      case 'section': {
        const handler = openDialog() ? undefined : stacks.current.section.at(-1);
        handler?.(action.step);
        return handler !== undefined;
      }
    }
  }, []);

  const onPadAction = useCallback(
    (action: Action) => {
      setDevice('gamepad');
      if (claims.current > 0) return;
      perform(action);
    },
    [perform],
  );
  const padName = useGamepad(onPadAction);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing) return;
      setDevice('keyboard');
      // Na luta, as teclas já foram usadas como golpes.
      if (event.defaultPrevented) return;
      const action = actionFromKey(event);
      if (!action || (isTextEntry(event.target) && !leavesTextEntry(event))) return;
      if (event.repeat && action.type !== 'navigate') return;
      if (perform(action)) event.preventDefault();
    };
    const onPointerDown = () => setDevice('pointer');
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [perform]);

  useEffect(() => {
    document.documentElement.dataset.input = device;
  }, [device]);

  const value = useMemo(() => ({ device, padName, register, claimPad }), [device, padName, register, claimPad]);
  return <InputContext value={value}>{children}</InputContext>;
}
