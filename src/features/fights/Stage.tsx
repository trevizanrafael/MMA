import type { ReactNode } from 'react';
import type { CareerFighter } from '../../domain/career/career';
import type { Side } from '../../domain/fight/story';
import { splitName } from '../../i18n/format';
import { FighterLink } from '../fighter/FighterLink';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './Stage.module.css';

interface CornerProps {
  fighter: CareerFighter;
  side: Side;
  isLoser: boolean;
  hasProfile: boolean;
}

function Corner({ fighter, side, isLoser, hasProfile }: CornerProps) {
  const { first, last } = splitName(fighter.name);
  const className = `${styles.corner} ${styles[side]} ${isLoser ? styles.loser : ''}`;
  const content = (
    <>
      <FighterPhoto id={fighter.id} className={styles.photo} mirrored={side === 'blue'} />
      <span className={styles.name}>
        <span>{first}</span> <strong>{last}</strong>
      </span>
    </>
  );
  if (!hasProfile) return <div className={className}>{content}</div>;
  return (
    <FighterLink id={fighter.id} className={className}>
      {content}
    </FighterLink>
  );
}

interface StageProps {
  titleId: string;
  red: CareerFighter;
  blue: CareerFighter;
  loser?: Side | undefined;
  /** No fundo de quintal ninguém tem perfil ainda. */
  hasProfiles?: boolean;
  children: ReactNode;
}

/** Os dois atletas na arena, frente a frente. Cada um leva ao próprio perfil. */
export function Stage({ titleId, red, blue, loser, hasProfiles = true, children }: StageProps) {
  return (
    <section className={styles.stage} aria-labelledby={titleId}>
      <Corner fighter={red} side="red" isLoser={loser === 'red'} hasProfile={hasProfiles} />
      <Corner fighter={blue} side="blue" isLoser={loser === 'blue'} hasProfile={hasProfiles} />
      <div className={styles.center}>{children}</div>
    </section>
  );
}

export interface Comparison {
  red: CareerFighter;
  blue: CareerFighter;
  rows: readonly [label: string, red: string | number, blue: string | number][];
}

export function TaleOfTheTape({ red, blue, rows }: Comparison) {
  return (
    <table className={styles.tape}>
      <caption className={styles.hidden}>Comparação dos atletas</caption>
      <thead className={styles.hidden}>
        <tr>
          <th scope="col">{red.name}</th>
          <th scope="col">Medida</th>
          <th scope="col">{blue.name}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, redValue, blueValue]) => (
          <tr key={label}>
            <td>{redValue}</td>
            <th scope="row">{label}</th>
            <td>{blueValue}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
