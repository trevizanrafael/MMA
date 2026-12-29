import { formatGameDate } from '../../domain/calendar/gameDate';
import { orgNameOf, totalRecord, type Career, type CareerFighter } from '../../domain/career/career';
import { pastFights, upcomingFight } from '../../domain/career/fights';
import { positionOf } from '../../domain/career/ladder';
import { formatRecord } from '../../domain/fighter/record';
import { formatHeight, formatPosition, splitName } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { useRealHistory } from '../../services/providers/useRealHistory';
import { Chip } from '../../ui/Chip';
import { Panel } from '../../ui/Panel';
import { StatePanel } from '../../ui/StatePanel';
import { FightRow } from '../fights/FightRow';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './FighterProfile.module.css';
import { RealFights, WinsByMethod } from './RealFights';

function Hero({ career, fighter }: { career: Career; fighter: CareerFighter }) {
  const { id, name, nickname, ovr } = fighter;
  const division = career.divisions.find(({ ladder }) => ladder.championId === id || ladder.order.includes(id));
  const { first, last } = splitName(name);
  const { wins, losses, draws } = totalRecord(fighter);
  const numbers = [
    [t.career.recordParts.wins, wins],
    [t.career.recordParts.losses, losses],
    [t.career.recordParts.draws, draws],
    ['OVR', ovr],
  ] as const;
  return (
    <section className={styles.hero} aria-labelledby="fighter-name">
      <FighterPhoto id={id} className={styles.photo} />
      <div className={styles.intro}>
        <h2 id="fighter-name" className={styles.name}>
          <span>{first}</span> <strong>{last}</strong>
        </h2>
        {nickname && <p className={styles.nickname}>“{nickname}”</p>}
        <p className={styles.chips}>
          {division?.ladder.championId === id && <Chip tone="accent">Campeão da divisão</Chip>}
          {career.bmf.championId === id && <Chip tone="accent">Dono do BMF</Chip>}
          {career.athleteId === id && <Chip tone="warning">Seu lutador</Chip>}
        </p>
        {division && (
          <p className={styles.rank}>
            <strong>{formatPosition(positionOf(division.ladder, id))}</strong> {division.name},{' '}
            {orgNameOf(career, division.orgId)}
          </p>
        )}
        <dl className={styles.numbers}>
          {numbers.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Perfil de qualquer lutador da carreira, inclusive o do jogador. */
export function FighterProfile({ career, id }: { career: Career; id: string }) {
  const real = useRealHistory(id);
  const fighter = career.fighters[id];
  if (!fighter) return <StatePanel kind="empty" title={t.profile.missing} />;

  const next = upcomingFight(career, id);
  const fights = pastFights(career, id);
  // Uma carreira antiga não conhece as lutas reais que aconteceram depois do começo dela.
  const realFights = real.status === 'ready' ? real.fights.filter(({ date }) => date <= career.dataDate) : [];
  const facts: [string, string | number | null][] = [
    ['País', fighter.country],
    [`Idade em ${formatGameDate(career.dataDate)}`, fighter.age],
    ['Altura', fighter.heightCm && formatHeight(fighter.heightCm)],
    ['Cartel real', formatRecord(fighter.realRecord)],
    ['Cartel no jogo', formatRecord(fighter.gameRecord)],
  ];
  return (
    <>
      <Hero career={career} fighter={fighter} />
      <div className={styles.columns}>
        <div className={styles.stack}>
          <Panel title={t.career.nextFight}>
            {next ? <FightRow career={career} fight={next} viewerId={id} /> : <p className={styles.soft}>{t.profile.noNext}</p>}
          </Panel>
          <Panel title={t.profile.gameFights}>
            {fights.length === 0 ? (
              <p className={styles.soft}>{t.profile.noGameFights}</p>
            ) : (
              <ol className={styles.stack}>
                {fights.map((fight) => (
                  <li key={fight.date}>
                    <FightRow career={career} fight={fight} viewerId={id} />
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </div>
        <Panel title="Ficha">
          <dl className={styles.facts}>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value ?? t.noData}</dd>
              </div>
            ))}
          </dl>
          {realFights.length > 0 && <WinsByMethod fights={realFights} />}
        </Panel>
      </div>
      <div className={styles.real}>
        <Panel title={t.profile.realFights}>
          <RealFights status={real.status} fights={realFights} until={career.dataDate} />
        </Panel>
      </div>
    </>
  );
}
