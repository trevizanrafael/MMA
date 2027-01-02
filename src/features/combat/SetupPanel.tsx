import { usePreferences } from '../../app/preferencesContext';
import { LEVELS } from '../../domain/combat/ai';
import { combatText as text } from '../../i18n/combat';
import { splitName } from '../../i18n/format';
import { useActionHandler } from '../../input/inputContext';
import { ROUND_LENGTHS, type RoundLength } from '../../services/storage/preferences';
import { Button } from '../../ui/Button';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import { FighterPhoto } from '../photos/FighterPhoto';
import type { PlayedFight } from './CombatScreen';
import { ControlsHelp } from './ControlsHelp';
import styles from './SetupPanel.module.css';

export const ROUND_SECONDS: Record<RoundLength, number> = { short: 45, medium: 75, long: 120 };

interface SetupPanelProps {
  fight: PlayedFight;
  isReady: boolean;
  onBegin: () => void;
  onLeave: () => void;
}

/** Antes do gongo: quem luta, como se joga e o tamanho do desafio. A arena já aparece atrás. */
export function SetupPanel({ fight, isReady, onBegin, onLeave }: SetupPanelProps) {
  const { preferences, update } = usePreferences();
  useActionHandler('back', onLeave);
  return (
    <div className={styles.setup}>
      <div className={styles.rivals}>
        {(['red', 'blue'] as const).map((side) => (
          <div key={side} className={`${styles.rival} ${styles[side]}`}>
            <FighterPhoto id={fight[side].id} className={styles.photo} mirrored={side === 'blue'} />
            <p>
              {splitName(fight[side].name).last} <span>OVR {fight[side].ovr}</span>
            </p>
          </div>
        ))}
      </div>
      <div className={styles.panel}>
        <div className={styles.choices}>
          <ChoiceGroup
            label={text.level}
            options={LEVELS.map((value) => ({ value, label: text.levels[value] }))}
            value={preferences.fightLevel}
            onChange={(fightLevel) => update({ fightLevel })}
          />
          <ChoiceGroup
            label={text.length}
            options={ROUND_LENGTHS.map((value) => ({ value, label: text.lengths[value] }))}
            value={preferences.roundLength}
            onChange={(roundLength) => update({ roundLength })}
          />
        </div>
        <ControlsHelp />
        <div className={styles.actions} data-nav-main="">
          {isReady ? (
            <Button variant="primary" onClick={onBegin}>
              {text.enter}
            </Button>
          ) : (
            <p role="status" className={styles.loading}>
              {text.loading}
            </p>
          )}
          <Button onClick={onLeave}>{text.back}</Button>
        </div>
      </div>
    </div>
  );
}
