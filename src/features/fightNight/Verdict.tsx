import { BACKYARD_ORG } from '../../domain/athlete/backyard';
import { totalRecord, type FightResult } from '../../domain/career/career';
import { outcomeFor } from '../../domain/career/fights';
import { hasBelt } from '../../domain/events/event';
import { formatRecord, type Outcome } from '../../domain/fighter/record';
import { backyardText } from '../../i18n/creator';
import { formatPosition, splitName } from '../../i18n/format';
import { describeEnding } from '../../i18n/narration';
import { t } from '../../i18n/ptBR';
import { FighterPhoto } from '../photos/FighterPhoto';
import { Belt } from '../orgs/Belt';
import { describeRanking } from './describeRanking';
import type { Fight } from './fight';
import styles from './Verdict.module.css';

/** Luta dos outros: quem venceu e como. */
function NeutralVerdict({ fight }: { fight: Fight }) {
  const { bout, story } = fight;
  const winner = fight[bout.result === 'blue' ? 'blue' : 'red'];
  const loser = fight[bout.result === 'blue' ? 'red' : 'blue'];
  const open = bout.result === 'draw' || bout.result === 'nc' ? bout.result : null;
  return (
    <div className={`${styles.verdict} ${open ? styles.draw : styles.win}`}>
      <FighterPhoto id={winner.id} className={styles.photo} />
      <div className={styles.text}>
        <h2 className={styles.outcome}>
          {open ? t.career.outcomes[open] : splitName(winner.name).last}
          <span>{open ? `${winner.name} e ${loser.name}` : `venceu ${loser.name}`}</span>
        </h2>
        <p className={styles.how}>{describeEnding(story.ending)}</p>
        {hasBelt(bout) && !open && <Belt orgId={bout.orgId} isBmf={bout.isBmf} className={styles.plate} />}
        {bout.isTitleFight && !open && <p className={styles.belt}>{t.fight.beltWinner}</p>}
      </div>
    </div>
  );
}

/** No quintal não há ranking nem cartel: só o resultado e a vizinhança. */
function BackyardVerdict({ fight, outcome }: { fight: Fight; outcome: Outcome }) {
  return (
    <div className={`${styles.verdict} ${styles[outcome]}`}>
      <FighterPhoto id={fight.red.id} className={styles.photo} />
      <div className={styles.text}>
        <h2 className={styles.outcome}>
          {t.career.outcomes[outcome]}
          <span> contra {splitName(fight.blue.name).last}</span>
        </h2>
        <p className={styles.how}>{describeEnding(fight.story.ending)}</p>
        <p>{backyardText.verdicts[outcome]}</p>
      </div>
    </div>
  );
}

export function Verdict({ fight }: { fight: Fight }) {
  const outcome = outcomeFor(fight.bout, fight.red.id);
  if (fight.bout.orgId === BACKYARD_ORG && outcome) return <BackyardVerdict fight={fight} outcome={outcome} />;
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
        {wonBelt && <Belt orgId={fight.bout.orgId} isBmf={!result.isTitleFight} className={styles.plate} />}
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
          {result.ovrBefore !== result.ovrAfter && (
            <div>
              <dt>OVR</dt>
              <dd>
                <s aria-hidden="true">{result.ovrBefore}</s> {result.ovrAfter}
              </dd>
            </div>
          )}
        </dl>
        {!(wonBelt && result.isTitleFight) && <p>{describeRanking(result)}</p>}
        {isLatest && result.isBmf && !wonBelt && <p>{ownsBmf ? 'O cinturão BMF continua seu.' : 'O BMF ficou com o adversário.'}</p>}
      </div>
    </div>
  );
}
