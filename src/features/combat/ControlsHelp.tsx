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
  const rows = (stance: Stance, isShifted = false) =>
    SLOTS.flatMap((slot) => {
      const move = moveFor(stance, slot, isShifted);
      return move ? [[labels[slot], moveNames[move]] as const] : [];
    });
  const general = padName
    ? ([['L', text.walk], ['RT', text.block]] as const)
    : ([['WASD', text.walk], ['Espaço', text.block]] as const);
  const groups = [
    { title: text.standing, commands: [...general, ...rows('standing')] },
    { title: text.shifted(padName ? 'LB' : 'Shift'), commands: rows('standing', true) },
    { title: text.onTop, commands: rows('top') },
    { title: text.onBottom, commands: rows('bottom') },
  ];
  return (
    <section className={styles.help} aria-label={text.controls}>
      {groups.map(({ title, commands }) => (
        <div key={title}>
          <h3>{title}</h3>
          <dl>
            {commands.map(([key, name]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{name}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </section>
  );
}
