import { useCallback, useEffect, useState } from 'react';
import { loadCareer, SLOTS, type Slot, type SlotContent } from '../../services/storage/careerRepository';

type SlotsState = { status: 'loading' | 'error' } | { status: 'ready'; slots: { slot: Slot; content: SlotContent }[] };

export function useSlots() {
  const [state, setState] = useState<SlotsState>({ status: 'loading' });

  const refresh = useCallback(async () => {
    try {
      const slots = await Promise.all(SLOTS.map(async (slot) => ({ slot, content: await loadCareer(slot) })));
      setState({ status: 'ready', slots });
    } catch {
      setState({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    // A leitura é assíncrona: o estado só muda depois que o banco responde.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);
  return { state, refresh };
}
