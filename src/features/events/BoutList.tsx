import { getDivision, getFighter, type Career } from '../../domain/career/career';
import type { Bout, FightEvent } from '../../domain/events/event';
import { t } from '../../i18n/ptBR';
import styles from './Events.module.css';

/** Quem venceu vem primeiro; antes da luta, vale a ordem do card. */
function describe({ redId, blueId, result }: Bout): [string, string, string] {
  if (result === 'blue') return [blueId, 'venceu', redId];
  if (result === 'red') return [redId, 'venceu', blueId];
  return [redId, result === 'draw' ? 'empatou com' : 'x', blueId];
}

export function BoutList({ career, event, bouts }: { career: Career; event: FightEvent; bouts: readonly Bout[] }) {
  return (
    <ol className={styles.bouts}>
      {bouts.map((bout) => {
        const [first, verb, second] = describe(bout);
        const isDecided = bout.result === 'red' || bout.result === 'blue';
        const { name } = getDivision(career, event.orgId, bout.divisionId);
        return (
          <li key={bout.redId}>
            <p>
              <span className={isDecided ? styles.winner : undefined}>{getFighter(career, first).name}</span>{' '}
              <span className={styles.verb}>{verb}</span> {getFighter(career, second).name}
            </p>
            <p className={bout.isTitleFight ? styles.title : styles.division}>
              {bout.isTitleFight ? `${t.career.titleFight}, ${name.toLowerCase()}` : name}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
