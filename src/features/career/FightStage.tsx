import type { ReactNode } from 'react';
import { daysBetween, formatGameDate } from '../../domain/calendar/gameDate';
import { getFighter, ownDivision, type Career, type ScheduledFight } from '../../domain/career/career';
import { fightOdds } from '../../domain/career/engine';
import { t } from '../../i18n/ptBR';
import { compare } from '../fights/compare';
import { Belt } from '../orgs/Belt';
import { Stage, TaleOfTheTape } from '../fights/Stage';
import styles from '../fights/Stage.module.css';

function whenText(days: number): string {
  if (days <= 0) return 'É hoje';
  return days === 1 ? 'Falta 1 dia' : `Faltam ${days} dias`;
}

/** A próxima luta como abertura do jogo: os dois atletas na arena e, no meio, o que está em jogo. */
export function FightStage({ career, nextFight, children }: { career: Career; nextFight: ScheduledFight; children: ReactNode }) {
  const { gameDate } = career;
  const division = ownDivision(career);
  const red = getFighter(career, career.athleteId);
  const blue = getFighter(career, nextFight.opponentId);
  const belt = nextFight.isTitleFight ? t.career.titleFight : nextFight.isBmf && t.career.bmfFight;
  return (
    <Stage titleId="stage-title" red={red} blue={blue}>
      <p className={styles.countdown}>{whenText(daysBetween(gameDate, nextFight.date))}</p>
      <h2 id="stage-title" className={styles.event}>
        {nextFight.eventName}
      </h2>
      {belt && <Belt orgId={career.orgId} isBmf={nextFight.isBmf} className={styles.plate} />}
      {belt && <p className={styles.belt}>{belt}</p>}
      <p className={styles.terms}>
        {formatGameDate(nextFight.date)}, {division.name.toLowerCase()} (até {String(division.limitKg).replace('.', ',')}{' '}
        kg), {nextFight.rounds} rounds
      </p>
      <TaleOfTheTape red={red} blue={blue} rows={compare(red, blue, division, fightOdds(career, nextFight.opponentId))} />
      <div className={styles.actions} data-nav-main="">
        {children}
      </div>
    </Stage>
  );
}
