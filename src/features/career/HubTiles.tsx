import type { ReactNode } from 'react';
import { careerPath, eventPath, type CareerTab } from '../../app/routes';
import { getFighter, ownDivision, totalRecord, type Career } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { formatRecord } from '../../domain/fighter/record';
import { formatPosition } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import type { Slot } from '../../services/storage/careerRepository';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './HubTiles.module.css';

const FORM_LENGTH = 5;
const RESULT_WORDS = { red: 'venceu', blue: 'venceu', draw: 'empatou com', nc: 'ficou sem resultado contra' };
const NEIGHBOURS = 3;

interface TileProps {
  title: string;
  slot: Slot;
  tab: CareerTab;
  /** Destino mais específico que a aba. */
  href?: string;
  children: ReactNode;
}

function Tile({ title, slot, tab, href = careerPath(slot, tab), children }: TileProps) {
  return (
    <a className={styles.tile} href={href}>
      <h2 className={styles.title}>{title}</h2>
      {children}
    </a>
  );
}

function LastEventTile({ career, slot }: { career: Career; slot: Slot }) {
  const event = career.events.findLast(({ isDone }) => isDone);
  const main = event?.bouts[0];
  if (!event || !main) {
    return (
      <Tile title={t.events.last} slot={slot} tab="eventos">
        <p className={styles.soft}>{t.events.none}</p>
      </Tile>
    );
  }
  const names = [main.redId, main.blueId].map((id) => getFighter(career, id).name);
  const [winner, loser] = main.result === 'blue' ? names.toReversed() : names;
  return (
    <Tile title={`${t.events.last}: ${event.name}`} slot={slot} tab="eventos" href={eventPath(slot, event.id)}>
      <div className={styles.versus} aria-hidden="true">
        {(['red', 'blue'] as const).map((side) => (
          <span key={side} className={(main.result === 'red' || main.result === 'blue') && main.result !== side ? styles.loser : styles[side]}>
            <FighterPhoto id={side === 'red' ? main.redId : main.blueId} className={styles.face} mirrored={side === 'blue'} />
          </span>
        ))}
      </div>
      <p>
        <strong>{winner}</strong> {RESULT_WORDS[main.result ?? 'red']} {loser}
      </p>
    </Tile>
  );
}

function RankingTile({ career, slot }: { career: Career; slot: Slot }) {
  const { ladder } = ownDivision(career);
  const everyone = ladder.championId ? [ladder.championId, ...ladder.order] : ladder.order;
  const index = everyone.indexOf(career.athleteId);
  const start = Math.max(0, Math.min(index - 1, everyone.length - NEIGHBOURS));
  return (
    <Tile title="Sua faixa no ranking" slot={slot} tab="ranking">
      <ol className={styles.ladder}>
        {everyone.slice(start, start + NEIGHBOURS).map((id) => (
          <li key={id} className={id === career.athleteId ? styles.own : undefined}>
            <span>{formatPosition(positionOf(ladder, id))}</span>
            {getFighter(career, id).name}
          </li>
        ))}
      </ol>
    </Tile>
  );
}

function FormTile({ career, slot }: { career: Career; slot: Slot }) {
  const recent = career.history.slice(-FORM_LENGTH);
  const last = recent.at(-1);
  return (
    <Tile title="Seu momento" slot={slot} tab="lutas">
      <p className={styles.record}>{formatRecord(totalRecord(getFighter(career, career.athleteId)))}</p>
      <div className={styles.form} aria-hidden="true">
        {recent.map(({ id, outcome }) => (
          <span key={id} className={styles[outcome]}>
            {t.career.marks[outcome]}
          </span>
        ))}
      </div>
      <p className={styles.soft}>
        {last
          ? `${t.career.outcomes[last.outcome]} contra ${getFighter(career, last.opponentId).name}`
          : t.career.noFightsText}
      </p>
    </Tile>
  );
}

/** Três atalhos com notícia dentro: o mundo, o ranking e a sua fase. */
export function HubTiles({ career, slot }: { career: Career; slot: Slot }) {
  return (
    <div className={styles.tiles}>
      <LastEventTile career={career} slot={slot} />
      <RankingTile career={career} slot={slot} />
      <FormTile career={career} slot={slot} />
    </div>
  );
}
