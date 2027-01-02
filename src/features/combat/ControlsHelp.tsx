import { combatText as text, moveNames } from '../../i18n/combat';
import { useInput } from '../../input/inputContext';
import styles from './ControlsHelp.module.css';
import { KEY_LABELS, moveFor, PAD_LABELS, SLOTS, type Stance } from './controls';

/** Lista de comandos do aparelho em uso. Sai da mesma tabela que move o jogo. */
export function ControlsHelp() {
  const { padName } = useInput();
  // Na tela de toque, os botões já trazem o nome do golpe.
  if (!padName && window.matchMedia('(pointer: coarse)').matches) return null;
  const labels = padName ? PAD_LABELS : KEY_LABELS;
  const rows = (stance: Stance) =>
    SLOTS.flatMap((slot) => {
      const move = moveFor(stance, slot, false);
      return move ? [[labels[slot], moveNames[move]] as const] : [];
    });
  const general = padName
    ? ([['L', text.walk], ['RT', text.block], ['LB +', text.shift]] as const)
    : ([['WASD', text.walk], ['Espaço', text.block], ['Shift +', text.shift]] as const);
  return (
    <section className={styles.help} aria-label={text.controls}>
      <dl>
        {[...general, ...rows('standing')].map(([key, name]) => (
          <div key={name}>
            <dt>{key}</dt>
            <dd>{name}</dd>
          </div>
        ))}
      </dl>
      <h3>{text.ground}</h3>
      <dl>
        {[...rows('top'), ...rows('bottom').filter(([, name]) => name !== moveNames.bottomSub)].map(([key, name]) => (
          <div key={name}>
            <dt>{key}</dt>
            <dd>{name}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
