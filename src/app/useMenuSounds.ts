import { useEffect } from 'react';
import { playSound } from '../services/audio/arenaAudio';

const CONTROLS = 'a[href], button:not(:disabled)';

/** Som de menu para qualquer botão ou link, sem cada tela precisar lembrar disso. */
export function useMenuSounds(): void {
  useEffect(() => {
    const onClick = ({ target }: MouseEvent) => {
      if (target instanceof Element && target.closest(CONTROLS)) playSound('confirm');
    };
    const onFocus = ({ target }: FocusEvent) => {
      const usesPointer = document.documentElement.dataset.input === 'pointer';
      if (!usesPointer && target instanceof Element && target.matches(CONTROLS)) playSound('move');
    };
    document.addEventListener('click', onClick);
    document.addEventListener('focusin', onFocus);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('focusin', onFocus);
    };
  }, []);
}
