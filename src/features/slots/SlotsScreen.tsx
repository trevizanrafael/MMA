import { useCallback, useState } from 'react';
import { PATHS } from '../../app/routes';
import { t } from '../../i18n/ptBR';
import { readCareerFile } from '../../services/storage/careerFile';
import { deleteCareer, saveCareer, type Slot } from '../../services/storage/careerRepository';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { Screen } from '../../ui/Screen';
import { StatePanel } from '../../ui/StatePanel';
import { SlotCard } from './SlotCard';
import styles from './Slots.module.css';
import { useSlots } from './useSlots';

type Problem = keyof typeof t.slots.problems;

export function SlotsScreen() {
  const { state, refresh } = useSlots();
  const [removing, setRemoving] = useState<Slot | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const cancelRemove = useCallback(() => setRemoving(null), []);

  const run = async (task: () => Promise<Problem | null>) => {
    try {
      setProblem(await task());
    } catch {
      setProblem('storage');
    }
    await refresh();
  };

  const importFile = (slot: Slot, file: File) =>
    run(async () => {
      const parsed = await readCareerFile(file);
      if (!parsed.ok) return parsed.reason;
      // Só grava em espaço vazio: importar nunca substitui outra carreira.
      await saveCareer(slot, parsed.career, null);
      return null;
    });

  return (
    <Screen title={t.slots.title} backHref={PATHS.home} narrow>
      <p className={styles.hint}>{t.slots.hint}</p>
      {problem && <StatePanel kind="error" title={t.slots.problems[problem]} />}
      {state.status === 'error' && !problem && <StatePanel kind="error" title={t.slots.problems.storage} />}
      {state.status === 'ready' && (
        <ol className={styles.list}>
          {state.slots.map(({ slot, content }) => (
            <SlotCard
              key={slot}
              slot={slot}
              content={content}
              onImport={(file) => void importFile(slot, file)}
              onRemove={() => setRemoving(slot)}
            />
          ))}
        </ol>
      )}
      {removing && (
        <Modal
          title={t.slots.removeTitle}
          onClose={cancelRemove}
          actions={
            <>
              <Button onClick={cancelRemove}>{t.cancel}</Button>
              <Button
                variant="danger"
                onClick={() => {
                  setRemoving(null);
                  void run(() => deleteCareer(removing).then(() => null));
                }}
              >
                {t.slots.remove}
              </Button>
            </>
          }
        >
          {t.slots.removeText}
        </Modal>
      )}
    </Screen>
  );
}
