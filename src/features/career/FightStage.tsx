import type { ReactNode } from 'react';
import { daysBetween, formatGameDate } from '../../domain/calendar/gameDate';
import { getFighter, ownDivision, totalRecord, type Career, type CareerFighter } from '../../domain/career/career';
import { fightOdds } from '../../domain/career/engine';
import { positionOf } from '../../domain/career/ladder';
import { formatRecord } from '../../domain/fighter/record';
import { formatHeight, formatPercent, formatPosition, splitName } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './FightStage.module.css';

const UNKNOWN = 'Sem dado';

function Corner({ fighter, side }: { fighter: CareerFighter; side: 'red' | 'blue' }) {
  const { first, last } = splitName(fighter.name);
  return (
    <div className={`${styles.corner} ${styles[side]}`}>
      <FighterPhoto id={fighter.id} className={styles.photo} mirrored={side === 'blue'} />
      <p className={styles.name}>
        <span>{first}</span> <strong>{last}</strong>
      </p>
    </div>
  );
}

function whenText(days: number): string {
  if (days <= 0) return 'É hoje';
  return days === 1 ? 'Falta 1 dia' : `Faltam ${days} dias`;
}

/** A próxima luta como abertura do jogo: os dois atletas na arena e, no meio, o que está em jogo. */
export function FightStage({ career, children }: { career: Career; children: ReactNode }) {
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
  const belt = nextFight.isTitleFight ? t.career.titleFight : nextFight.isBmf && t.career.bmfFight;
  return (
    <section className={styles.stage} aria-labelledby="stage-title">
      <Corner fighter={athlete} side="red" />
      <Corner fighter={opponent} side="blue" />
      <div className={styles.center}>
        <p className={styles.countdown}>{whenText(daysBetween(gameDate, nextFight.date))}</p>
        <h2 id="stage-title" className={styles.event}>
          {nextFight.eventName}
        </h2>
        {belt && <p className={styles.belt}>{belt}</p>}
        <p className={styles.terms}>
          {formatGameDate(nextFight.date)}, {division.name.toLowerCase()} (até {String(division.limitKg).replace('.', ',')}{' '}
          kg), {nextFight.rounds} rounds
        </p>
        <table className={styles.tape}>
          <caption className={styles.hidden}>Comparação dos atletas</caption>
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
        <div className={styles.actions} data-nav-main="">{children}</div>
      </div>
    </section>
  );
}
