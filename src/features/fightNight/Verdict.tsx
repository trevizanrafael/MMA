import { totalRecord } from '../../domain/career/career';
import { formatRecord } from '../../domain/fighter/record';
import { formatPosition, splitName } from '../../i18n/format';
import { describeEnding } from '../../i18n/narration';
import { t } from '../../i18n/ptBR';
import { FighterPhoto } from '../photos/FighterPhoto';
import { describeRanking } from './describeRanking';
import type { Fight } from './fight';
import styles from './Verdict.module.css';

/** O que a luta mudou na carreira: resultado, cartel e posição. */
export function Verdict({ fight }: { fight: Fight }) {
  const { career, result, story, red, blue } = fight;
  const ownsBmf = career.bmf.championId === career.athleteId;
  const wonBelt = result.outcome === 'win' && (result.isTitleFight || result.isBmf);
  return (
    <div className={`${styles.verdict} ${styles[result.outcome]}`}>
      <FighterPhoto id={red.id} className={styles.photo} />
      <div className={styles.text}>
        <h2 className={styles.outcome}>
          {t.career.outcomes[result.outcome]}
          <span> contra {splitName(blue.name).last}</span>
        </h2>
        <p className={styles.how}>{describeEnding(story.ending)}</p>
        {wonBelt && <p className={styles.belt}>{result.isTitleFight ? t.fight.champion : t.fight.bmfChampion}</p>}
        <dl className={styles.changes}>
          <div>
            <dt>{t.career.record}</dt>
            <dd>{formatRecord(totalRecord(red))}</dd>
          </div>
          <div>
            <dt>Ranking</dt>
            <dd>
              {result.positionBefore !== result.positionAfter && (
                <s aria-hidden="true">{formatPosition(result.positionBefore)}</s>
              )}{' '}
              {formatPosition(result.positionAfter)}
            </dd>
          </div>
        </dl>
        {!(wonBelt && result.isTitleFight) && <p>{describeRanking(result)}</p>}
        {result.isBmf && !wonBelt && <p>{ownsBmf ? 'O cinturão BMF continua seu.' : 'O BMF ficou com o adversário.'}</p>}
      </div>
    </div>
  );
}
