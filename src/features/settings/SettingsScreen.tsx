import { useCallback, useState } from 'react';
import { usePreferences } from '../../app/preferencesContext';
import { PATHS } from '../../app/routes';
import { t } from '../../i18n/ptBR';
import { useInput } from '../../input/inputContext';
import { Button } from '../../ui/Button';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import { Modal } from '../../ui/Modal';
import { Screen } from '../../ui/Screen';
import { StatePanel } from '../../ui/StatePanel';
import styles from './SettingsScreen.module.css';

export function SettingsScreen() {
  const { preferences, saved, update, reset } = usePreferences();
  const { padName } = useInput();
  const [confirming, setConfirming] = useState(false);
  const close = useCallback(() => setConfirming(false), []);

  return (
    <Screen title={t.settings.title} backHref={PATHS.home} width="narrow">
      {!saved && <StatePanel kind="error" title={t.settings.notSaved} />}
      <ChoiceGroup
        label={t.settings.motion}
        hint={t.settings.motionHint}
        options={[
          { value: 'system', label: 'Padrão' },
          { value: 'reduced', label: 'Desligadas' },
        ]}
        value={preferences.motion}
        onChange={(motion) => update({ motion })}
      />
      <ChoiceGroup
        label={t.settings.sound}
        hint={t.settings.soundHint}
        options={[
          { value: true, label: 'Ligado' },
          { value: false, label: 'Desligado' },
        ]}
        value={preferences.sound}
        onChange={(sound) => update({ sound })}
      />
      <ChoiceGroup
        label={t.settings.textSize}
        options={[
          { value: 'normal', label: 'Normal' },
          { value: 'large', label: 'Grande' },
        ]}
        value={preferences.textSize}
        onChange={(textSize) => update({ textSize })}
      />
      <ChoiceGroup
        label={t.settings.prompts}
        hint={t.settings.promptsHint}
        options={[
          { value: true, label: 'Mostrar' },
          { value: false, label: 'Esconder' },
        ]}
        value={preferences.showPrompts}
        onChange={(showPrompts) => update({ showPrompts })}
      />
      <section className={styles.gamepad} aria-labelledby="gamepad-title">
        <h2 id="gamepad-title">{t.settings.gamepad}</h2>
        <p role="status">{padName ? `Conectado: ${padName}` : t.settings.noGamepad}</p>
      </section>
      <Button variant="danger" onClick={() => setConfirming(true)}>
        {t.settings.reset}
      </Button>
      {confirming && (
        <Modal
          title={t.settings.resetTitle}
          onClose={close}
          actions={
            <>
              <Button onClick={close}>{t.cancel}</Button>
              <Button
                variant="primary"
                onClick={() => {
                  reset();
                  close();
                }}
              >
                {t.settings.reset}
              </Button>
            </>
          }
        >
          {t.settings.resetText}
        </Modal>
      )}
    </Screen>
  );
}
