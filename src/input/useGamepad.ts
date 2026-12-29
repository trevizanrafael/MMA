import { useEffect, useState } from 'react';
import type { Action } from './actions';
import { createPadReader } from './gamepad';

const findPad = () => navigator.getGamepads?.().find((pad) => pad?.connected) ?? null;

/** Lê o controle a cada quadro, somente enquanto houver um conectado. */
export function useGamepad(onAction: (action: Action) => void): string | null {
  const [padName, setPadName] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    let read = createPadReader();

    const tick = (now: number) => {
      const pad = findPad();
      if (!pad) {
        frame = 0;
        setPadName(null);
        return;
      }
      if (document.hasFocus()) read(pad, now).forEach(onAction);
      else read = createPadReader();
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      const pad = findPad();
      setPadName(pad?.id ?? null);
      if (pad && frame === 0) {
        read = createPadReader();
        frame = requestAnimationFrame(tick);
      }
    };

    sync();
    window.addEventListener('gamepadconnected', sync);
    window.addEventListener('gamepaddisconnected', sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('gamepadconnected', sync);
      window.removeEventListener('gamepaddisconnected', sync);
    };
  }, [onAction]);

  return padName;
}
