import { totalRecord, type FightResult } from '../../domain/career/career';
import { formatRecord } from '../../domain/fighter/record';
import { formatPosition, splitName } from '../../i18n/format';
import { describeEnding } from '../../i18n/narration';
import { t } from '../../i18n/ptBR';
import { FighterPhoto } from '../photos/FighterPhoto';
import { describeRanking } from './describeRanking';
import type { Fight } from './fight';
import styles from './Verdict.module.css';

/** Luta dos outros: quem venceu e como. */
function NeutralVerdict({ fight }: { fight: Fight }) {
  const { bout, story } = fight;
  const winner = fight[bout.result === 'blue' ? 'blue' : 'red'];
  const loser = fight[bout.result === 'blue' ? 'red' : 'blue'];
  const isDraw = bout.result === 'draw';
  return (
    <div className={`${styles.verdict} ${isDraw ? styles.draw : styles.win}`}>
      <FighterPhoto id={winner.id} className={styles.photo} />
      <div className={styles.text}>
        <h2 className={styles.outcome}>
          {isDraw ? t.career.outcomes.draw : splitName(winner.name).last}
          <span>{isDraw ? `${winner.name} e ${loser.name}` : `venceu ${loser.name}`}</span>
        </h2>
        <p className={styles.how}>{describeEnding(story.ending)}</p>
        {bout.isTitleFight && !isDraw && <p className={styles.belt}>{t.fight.beltWinner}</p>}
      </div>
    </div>
  );
}

export function Verdict({ fight }: { fight: Fight }) {
  return fight.bout.own ? <OwnVerdict fight={fight} result={fight.bout.own} /> : <NeutralVerdict fight={fight} />;
}

/** O que a luta mudou na carreira: resultado, cartel e posição. */
function OwnVerdict({ fight, result }: { fight: Fight; result: FightResult }) {
  const { career, story, red, blue } = fight;
  // Ao rever uma luta antiga, o cartel e os cinturões de hoje não são os daquela noite.
  const isLatest = career.history.at(-1)?.id === result.id;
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
          {isLatest && (
            <div>
              <dt>{t.career.record}</dt>
              <dd>{formatRecord(totalRecord(red))}</dd>
            </div>
          )}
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
        {isLatest && result.isBmf && !wonBelt && <p>{ownsBmf ? 'O cinturão BMF continua seu.' : 'O BMF ficou com o adversário.'}</p>}
      </div>
    </div>
  );
}
