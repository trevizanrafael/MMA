import { formatRecord } from '../../domain/fighter/record';
import { t } from '../../i18n/ptBR';
import { DataTable, type Column } from '../../ui/DataTable';
import { Panel } from '../../ui/Panel';
import { ATHLETE, DIVISION, RANKING } from './demoData';

type Row = (typeof RANKING)[number];

const COLUMNS: readonly Column<Row>[] = [
  { header: 'Posição', cell: (row) => (row.position === null ? 'Campeão' : `${row.position}º`) },
  { header: 'Atleta', cell: (row) => (row.id === ATHLETE.id ? `${row.name} (você)` : row.name) },
  { header: 'País', cell: (row) => row.country, optional: true },
  { header: t.career.record, cell: (row) => formatRecord(row.record), numeric: true },
];

export function RankingTab() {
  return (
    <Panel title="Ranking da Arena Atlântica">
      <DataTable
        caption={`${DIVISION}. Ranking inventado para esta prévia.`}
        columns={COLUMNS}
        rows={RANKING}
        rowKey={(row) => row.id}
        isSelected={(row) => row.id === ATHLETE.id}
      />
    </Panel>
  );
}
