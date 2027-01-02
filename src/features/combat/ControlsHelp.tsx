import { useState } from 'react';
import { combatText as text, moveNames } from '../../i18n/combat';
import { useInput } from '../../input/inputContext';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import styles from './ControlsHelp.module.css';
import { KEY_LABELS, moveFor, PAD_LABELS, SLOTS, type Stance } from './controls';

type Tab = 'standing' | 'shifted' | 'clinch' | 'top' | 'bottom';

/** Comandos do aparelho em uso, uma situação por vez. Saem da mesma tabela que move o jogo. */
export function ControlsHelp() {
  const { padName } = useInput();
  const [tab, setTab] = useState<Tab>('standing');
  // Na tela de toque, os botões já trazem o nome do golpe.
  if (!padName && window.matchMedia('(pointer: coarse)').matches) return null;
  const labels = padName ? PAD_LABELS : KEY_LABELS;
  const rows = (stance: Stance, isShifted = false) =>
    SLOTS.flatMap((slot) => {
      const move = moveFor(stance, slot, isShifted);
      return move ? [[labels[slot], moveNames[move]] as const] : [];
    });
  const general = padName
    ? ([['L', text.walk], ['RT', text.block]] as const)
    : ([['WASD', text.walk], ['Espaço', text.block]] as const);
  const commands: Record<Tab, readonly (readonly [string, string])[]> = {
    standing: [...general, ...rows('standing')],
    shifted: rows('standing', true),
    clinch: [...rows('holding'), [labels.middle, text.whenHeld]],
    top: rows('top'),
    bottom: rows('bottom'),
  };
  const tabs: readonly { value: Tab; label: string }[] = [
    { value: 'standing', label: text.standing },
    { value: 'shifted', label: text.shifted(padName ? 'LB' : 'Shift') },
    { value: 'clinch', label: text.clinch },
    { value: 'top', label: text.onTop },
    { value: 'bottom', label: text.onBottom },
  ];
  return (
    <section className={styles.help} aria-label={text.controls}>
      <ChoiceGroup label={text.controls} options={tabs} value={tab} onChange={setTab} />
      <dl>
        {commands[tab].map(([key, name]) => (
          <div key={name}>
            <dt>{key}</dt>
            <dd>{name}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
