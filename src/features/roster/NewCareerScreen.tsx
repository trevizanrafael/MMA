import { useCallback, useState } from 'react';
import { replaceHash } from '../../app/navigation';
import { careerPath, newCareerPath } from '../../app/routes';
import { formatGameDate } from '../../domain/calendar/gameDate';
import { createCareer } from '../../domain/career/createCareer';
import type { Catalog } from '../../domain/world/catalog';
import { t } from '../../i18n/ptBR';
import { useCatalog } from '../../services/providers/useCatalog';
import { saveCareer, type Slot } from '../../services/storage/careerRepository';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { Screen } from '../../ui/Screen';
import { StatePanel } from '../../ui/StatePanel';
import type { RosterEntry } from './listFighters';
import { RosterPicker } from './RosterPicker';

const MAX_SEED = 2 ** 32;

function StartModal({ slot, catalog, entry, onClose }: { slot: Slot; catalog: Catalog; entry: RosterEntry; onClose: () => void }) {
  const [failed, setFailed] = useState(false);
  const { fighter, division } = entry;

  const start = async () => {
    const career = createCareer({
      catalog,
      division,
      athleteId: fighter.id,
      saveId: crypto.randomUUID(),
      seed: Math.floor(Math.random() * MAX_SEED),
      updatedAt: new Date().toISOString(),
    });
    try {
      await saveCareer(slot, career, null);
      replaceHash(careerPath(slot));
    } catch {
      setFailed(true);
    }
  };

  return (
    <Modal
      title={`Começar com ${fighter.name}?`}
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>{t.cancel}</Button>
          <Button variant="primary" onClick={() => void start()}>
            {t.roster.start}
          </Button>
        </>
      }
    >
      <p>
        {division.name}. A carreira parte dos dados reais de {formatGameDate(catalog.fetchedAt)} e, daí em diante, tudo é
        simulado.
      </p>
      {failed && <p role="alert">Este espaço já está ocupado ou o navegador bloqueou o armazenamento.</p>}
    </Modal>
  );
}

export function NewCareerScreen({ slot }: { slot: Slot }) {
  const { state, retry } = useCatalog();
  const [picked, setPicked] = useState<RosterEntry | null>(null);
  const close = useCallback(() => setPicked(null), []);
  return (
    <Screen title={t.roster.title} backHref={newCareerPath(slot)}>
      {state.status === 'loading' && <StatePanel kind="loading" title={t.roster.loading} />}
      {state.status === 'error' && (
        <StatePanel kind="error" title={t.roster.failed} action={<Button onClick={retry}>{t.roster.retry}</Button>}>
          {t.roster.failedText}
        </StatePanel>
      )}
      {state.status === 'ready' && <RosterPicker catalog={state.catalog} onPick={setPicked} />}
      {state.status === 'ready' && picked && (
        <StartModal slot={slot} catalog={state.catalog} entry={picked} onClose={close} />
      )}
    </Screen>
  );
}
