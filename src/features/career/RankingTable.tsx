import { getFighter, totalRecord, type Career, type CareerFighter } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { formatRecord } from '../../domain/fighter/record';
import { formatPosition } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { DataTable, type Column } from '../../ui/DataTable';

export function RankingTable({ career, ids, caption }: { career: Career; ids: readonly string[]; caption: string }) {
  const columns: readonly Column<CareerFighter>[] = [
    { header: 'Posição', cell: ({ id }) => formatPosition(positionOf(career.ladder, id)) },
    { header: 'Atleta', cell: ({ id, name }) => (id === career.athleteId ? `${name} (você)` : name) },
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
