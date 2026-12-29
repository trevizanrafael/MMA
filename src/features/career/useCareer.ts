import { useCallback, useEffect, useRef, useState } from 'react';
import type { Career } from '../../domain/career/career';
import { loadCareer, saveCareer, SaveConflictError, type Slot } from '../../services/storage/careerRepository';

type LoadState =
  | { status: 'loading' | 'missing' | 'invalid' | 'newer' | 'catalog' | 'storage' }
  | { status: 'ready'; career: Career };
export type SaveProblem = 'failed' | 'conflict' | null;

/** Mantém a tela igual ao que está gravado: a carreira só muda depois que o save dá certo. */
export function useCareer(slot: Slot) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [saveProblem, setSaveProblem] = useState<SaveProblem>(null);
  const isSaving = useRef(false);

  const reload = useCallback(async () => {
    try {
      const content = await loadCareer(slot);
      if (content.ok === 'empty') setState({ status: 'missing' });
      else setState(content.ok ? { status: 'ready', career: content.career } : { status: content.reason });
      setSaveProblem(null);
    } catch {
      setState({ status: 'storage' });
    }
  }, [slot]);

  useEffect(() => {
    // A leitura é assíncrona: o estado só muda depois que o banco responde.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const career = state.status === 'ready' ? state.career : null;
  /** Aplica a mudança e grava. Devolve false se nada mudou ou se não deu para salvar. */
  const update = useCallback(
    async (change: (career: Career) => Career): Promise<boolean> => {
      if (!career || isSaving.current) return false;
      const changed = change(career);
      if (changed === career) return false;
      isSaving.current = true;
      const next = { ...changed, revision: career.revision + 1, updatedAt: new Date().toISOString() };
      try {
        await saveCareer(slot, next, career);
        setState({ status: 'ready', career: next });
        setSaveProblem(null);
        return true;
      } catch (error) {
        setSaveProblem(error instanceof SaveConflictError ? 'conflict' : 'failed');
        return false;
      } finally {
        isSaving.current = false;
      }
    },
    [career, slot],
  );

  return { state, saveProblem, update, reload };
}
