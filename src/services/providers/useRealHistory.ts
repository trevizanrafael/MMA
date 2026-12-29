import { useEffect, useState } from 'react';
import type { RealFight, RealHistory } from '../../domain/world/history';

let pending: Promise<RealHistory> | null = null;

function load(): Promise<RealHistory> {
  pending ??= fetch(`${import.meta.env.BASE_URL}data/history.json`)
    .then((response) => {
      if (!response.ok) throw new Error(`Histórico indisponível (${response.status})`);
      return response.json() as Promise<RealHistory>;
    })
    .catch((error: unknown) => {
      // Guarda só o sucesso: o próximo perfil aberto tenta de novo.
      pending = null;
      throw error;
    });
  return pending;
}

type State = { status: 'loading' | 'error' } | { status: 'ready'; fights: readonly RealFight[] };

/** Lutas reais de um atleta. O arquivo só é baixado quando o primeiro perfil abre. */
export function useRealHistory(id: string): State {
  const [state, setState] = useState<State>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    load().then(
      (history) => active && setState({ status: 'ready', fights: history[id] ?? [] }),
      () => active && setState({ status: 'error' }),
    );
    return () => {
      active = false;
    };
  }, [id]);
  return state;
}
