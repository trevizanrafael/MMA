import { t } from '../../i18n/ptBR';
import { Chip } from '../../ui/Chip';
import { DataTable, type Column } from '../../ui/DataTable';
import { Panel } from '../../ui/Panel';
import { StatePanel } from '../../ui/StatePanel';
import styles from './Career.module.css';
import { ORGANIZATIONS } from './demoData';

type Row = (typeof ORGANIZATIONS)[number];

const COLUMNS: readonly Column<Row>[] = [
  { header: 'Nome', cell: (row) => row.name },
  { header: 'Região', cell: (row) => row.region, optional: true },
  { header: 'Nível', cell: (row) => row.level },
];

export function OrganizationsTab() {
  return (
    <div className={styles.stack}>
      <Panel title={t.career.tabs.organizacoes}>
        <DataTable
          caption="A linha destacada é a organização do atleta. Todas são fictícias."
          columns={COLUMNS}
          rows={ORGANIZATIONS}
          rowKey={(row) => row.id}
          isSelected={(row) => row.isCurrent}
        />
      </Panel>
      <Panel title={t.career.contracts} action={<Chip>{t.soon}</Chip>}>
        <StatePanel kind="empty" title={t.career.noContracts}>
          {t.career.noContractsText}
        </StatePanel>
      </Panel>
    </div>
  );
}
