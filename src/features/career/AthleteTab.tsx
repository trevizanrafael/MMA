import styles from './Career.module.css';
import { ATHLETE, DIVISION } from './demoData';
import { FighterBust } from './FighterBust';
import { RecordPanel } from './RecordPanel';

const FACTS = [
  ['Categoria', DIVISION],
  ['Origem', `${ATHLETE.city}, ${ATHLETE.country}`],
  ['Academia', ATHLETE.gym],
  ['Base', ATHLETE.style],
  ['Guarda', ATHLETE.stance],
  ['Idade', `${ATHLETE.age} anos`],
  ['Altura', ATHLETE.height],
  ['Envergadura', ATHLETE.reach],
] as const;

export function AthleteTab() {
  return (
    <div className={styles.columns}>
      <section className={styles.profile} aria-labelledby="athlete-name">
        <div className={styles.portrait}>
          <FighterBust className={styles.portraitBust} />
          <h2 id="athlete-name" className={styles.athleteName}>
            {ATHLETE.firstName} {ATHLETE.lastName}
          </h2>
          <p>“{ATHLETE.nickname}”</p>
        </div>
        <dl className={styles.facts}>
          {FACTS.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <RecordPanel />
    </div>
  );
}
