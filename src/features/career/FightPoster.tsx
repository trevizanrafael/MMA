import type { ReactNode } from 'react';
import { daysBetween, formatGameDate } from '../../domain/calendar/gameDate';
import { getFighter, ownDivision, totalRecord, type Career, type CareerFighter } from '../../domain/career/career';
import { fightOdds } from '../../domain/career/engine';
import { positionOf } from '../../domain/career/ladder';
import { formatRecord } from '../../domain/fighter/record';
import { formatHeight, formatPercent, formatPosition, splitName } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './FightPoster.module.css';

const UNKNOWN = 'Sem dado';

function Corner({ fighter, side }: { fighter: CareerFighter; side: 'red' | 'blue' }) {
  const { first, last } = splitName(fighter.name);
  return (
    <div className={`${styles.corner} ${styles[side]}`}>
      <FighterPhoto id={fighter.id} className={styles.bust} mirrored={side === 'blue'} />
      <p className={styles.name}>
        <span>{first}</span> <strong>{last}</strong>
      </p>
    </div>
  );
}

function whenText(days: number): string {
  if (days <= 0) return 'é hoje';
  return days === 1 ? 'falta 1 dia' : `faltam ${days} dias`;
}

export function FightPoster({ career, children }: { career: Career; children: ReactNode }) {
  const { nextFight, gameDate } = career;
  const division = ownDivision(career);
  const athlete = getFighter(career, career.athleteId);
  const opponent = getFighter(career, nextFight.opponentId);
  const chance = Math.round(fightOdds(career) * 100) / 100;
  const stats: [string, (fighter: CareerFighter) => string | number][] = [
    ['Chance', (fighter) => formatPercent(fighter === athlete ? chance : 1 - chance)],
    ['OVR', (fighter) => fighter.ovr],
    [t.career.record, (fighter) => formatRecord(totalRecord(fighter))],
    ['Ranking', (fighter) => formatPosition(positionOf(division.ladder, fighter.id))],
    ['Idade', (fighter) => fighter.age ?? UNKNOWN],
    ['Altura', (fighter) => (fighter.heightCm ? formatHeight(fighter.heightCm) : UNKNOWN)],
  ];
  const regular = nextFight.isBmf ? t.career.bmfFight : t.career.nextFight;
  const stakes = nextFight.isTitleFight ? t.career.titleFight : regular;
  return (
    <section className={styles.poster} aria-labelledby="poster-title">
      <header className={styles.header}>
        <h2 id="poster-title">{nextFight.eventName}</h2>
        <p>
          {stakes}: {formatGameDate(nextFight.date)}, {whenText(daysBetween(gameDate, nextFight.date))}
        </p>
      </header>
      <Corner fighter={athlete} side="red" />
      <table className={styles.tape}>
        <caption>
          {division.name} (até {String(division.limitKg).replace('.', ',')} kg), {nextFight.rounds} rounds
        </caption>
        <thead className={styles.hidden}>
          <tr>
            <th scope="col">{athlete.name}</th>
            <th scope="col">Medida</th>
            <th scope="col">{opponent.name}</th>
          </tr>
        </thead>
        <tbody>
          {stats.map(([label, read]) => (
            <tr key={label}>
              <td>{read(athlete)}</td>
              <th scope="row">{label}</th>
              <td>{read(opponent)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Corner fighter={opponent} side="blue" />
      <footer className={styles.footer}>{children}</footer>
    </section>
  );
}
