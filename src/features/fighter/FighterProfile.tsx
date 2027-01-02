import type { CreatedAthlete } from '../../domain/athlete/profile';
import { formatGameDate } from '../../domain/calendar/gameDate';
import { orgNameOf, totalRecord, type Career, type CareerFighter } from '../../domain/career/career';
import { pastFights, upcomingFight } from '../../domain/career/fights';
import { standingsOf } from '../../domain/career/ladder';
import { formatRecord, type Outcome } from '../../domain/fighter/record';
import { backyardText, creatorText } from '../../i18n/creator';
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
  const standings = standingsOf(career, id);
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
          {standings[0]?.position === 0 && <Chip tone="accent">Campeão da divisão</Chip>}
          {career.bmf.championId === id && <Chip tone="accent">Dono do BMF</Chip>}
          {fighter.kind === 'fictional' && <Chip>Lutador fictício</Chip>}
          {career.athleteId === id && <Chip tone="warning">Seu lutador</Chip>}
        </p>
        {standings.map(({ division, position }) => (
          <p key={`${division.orgId}-${division.id}`} className={styles.rank}>
            <strong>{formatPosition(position)}</strong> {division.name}, {orgNameOf(career, division.orgId)}
          </p>
        ))}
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

function createdFacts({ origin, stance, base, gym, backyard }: CreatedAthlete): [string, string][] {
  const nights = backyard.flatMap(({ outcome }) => outcome ?? []);
  const count = (outcome: Outcome) => nights.filter((item) => item === outcome).length;
  return [
    ['Cidade', [origin.city, origin.region].filter(Boolean).join(', ')],
    [creatorText.stance, creatorText.stances[stance]],
    [creatorText.base, creatorText.bases[base]],
    ...(gym ? [['Academia', gym.name] as [string, string]] : []),
    [backyardText.record, `${count('win')}V ${count('loss')}D ${count('draw')}E${count('nc') > 0 ? ` ${count('nc')} NC` : ''}`],
  ];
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
  const isReal = fighter.kind === 'real';
  const created = career.athleteId === id ? career.created : null;
  const facts: [string, string | number | null][] = [
    ['País', fighter.country],
    ...(created ? createdFacts(created) : []),
    [`Idade em ${formatGameDate(career.dataDate)}`, fighter.age],
    ...(isReal ? [['Altura', fighter.heightCm && formatHeight(fighter.heightCm)] as [string, string | null]] : []),
    ...(created ? [] : [[isReal ? 'Cartel real' : 'Cartel anterior', formatRecord(fighter.realRecord)] as [string, string]]),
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
          {created?.gym?.logo && <img className={styles.gym} src={created.gym.logo} alt={`Logo da ${created.gym.name}`} />}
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
      {isReal && (
        <div className={styles.real}>
          <Panel title={t.profile.realFights}>
            <RealFights status={real.status} fights={realFights} until={career.dataDate} />
          </Panel>
        </div>
      )}
    </>
  );
}
