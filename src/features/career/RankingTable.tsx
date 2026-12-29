import {
  getFighter,
  totalRecord,
  type Career,
  type CareerDivision,
  type CareerFighter,
} from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { formatRecord } from '../../domain/fighter/record';
import { formatPosition } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { DataTable, type Column } from '../../ui/DataTable';
import { FighterLink } from '../fighter/FighterLink';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './Movement.module.css';

function Movement({ change = 0 }: { change: number | undefined }) {
  if (change === 0) return null;
  const places = Math.abs(change);
  const label = `${change > 0 ? 'Subiu' : 'Desceu'} ${places} ${places === 1 ? 'posição' : 'posições'}`;
  return (
    <span className={change > 0 ? styles.up : styles.down}>
      <span aria-hidden="true">
        {change > 0 ? '▲' : '▼'}
        {places}
      </span>
      <span className={styles.hidden}>{label}</span>
    </span>
  );
}

interface RankingTableProps {
  career: Career;
  division: CareerDivision;
  ids: readonly string[];
  caption: string;
}

export function RankingTable({ career, division, ids, caption }: RankingTableProps) {
  const columns: readonly Column<CareerFighter>[] = [
    {
      header: 'Posição',
      cell: ({ id }) => (
        <span className={styles.position}>
          {formatPosition(positionOf(division.ladder, id))} <Movement change={division.movement[id]} />
        </span>
      ),
    },
    {
      header: 'Atleta',
      cell: ({ id, name }) => (
        <FighterLink id={id} className={styles.athlete}>
          <FighterPhoto id={id} className={styles.photo} />
          {id === career.athleteId ? `${name} (você)` : name}
        </FighterLink>
      ),
    },
    { header: 'OVR', cell: ({ ovr }) => ovr, numeric: true, optional: true },
    { header: t.career.record, cell: (fighter) => formatRecord(totalRecord(fighter)), numeric: true },
  ];
  return (
    <DataTable
      caption={caption}
      columns={columns}
      rows={ids.map((id) => getFighter(career, id))}
      rowKey={({ id }) => id}
      isSelected={({ id }) => id === career.athleteId}
    />
  );
}
