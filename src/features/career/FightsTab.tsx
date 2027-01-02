import { getFighter, type Career } from '../../domain/career/career';
import { pastFights, upcomingFight } from '../../domain/career/fights';
import { formatPosition } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { StatePanel } from '../../ui/StatePanel';
import { FightRow } from '../fights/FightRow';
import styles from './FightsTab.module.css';

const ORIGINS = { simulated: '', manual: '. Resultado escolhido', played: '. Lutada por você' };

/** As lutas do jogador, com a próxima no topo. Cada uma abre a história completa. */
export function FightsTab({ career }: { career: Career }) {
  const { athleteId } = career;
  const next = upcomingFight(career, athleteId);
  const fights = pastFights(career, athleteId);
  const { wins, losses, draws, noContests } = getFighter(career, athleteId).gameRecord;
  return (
    <div className={styles.tab}>
      {next && (
        <section aria-labelledby="next-fight">
          <h2 id="next-fight" className={styles.heading}>
            {t.career.nextFight}
          </h2>
          <FightRow career={career} fight={next} viewerId={athleteId} />
        </section>
      )}
      <section aria-labelledby="own-history">
        <h2 id="own-history" className={styles.heading}>
          {t.career.history}
          {fights.length > 0 && (
            <span>
              {wins}V {losses}D {draws}E{noContests > 0 && ` ${noContests} NC`}
            </span>
          )}
        </h2>
        {fights.length === 0 ? (
          <StatePanel kind="empty" title={t.career.noFights}>
            {t.career.noFightsText}
          </StatePanel>
        ) : (
          <ol className={styles.list}>
            {fights.map((fight) => (
              <li key={fight.date}>
                <FightRow career={career} fight={fight} viewerId={athleteId}>
                  {fight.own && (
                    <>
                      Ranking: {formatPosition(fight.own.positionBefore)}
                      {fight.own.positionAfter !== fight.own.positionBefore &&
                        ` para ${formatPosition(fight.own.positionAfter)}`}
                      {ORIGINS[fight.own.origin]}
                    </>
                  )}
                </FightRow>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
