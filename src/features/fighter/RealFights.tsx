import { formatGameDate, type GameDate } from '../../domain/calendar/gameDate';
import { countWins, type RealFight, type WinMethod } from '../../domain/world/history';
import { t } from '../../i18n/ptBR';
import { DataTable, type Column } from '../../ui/DataTable';
import { StatePanel } from '../../ui/StatePanel';
import { FighterLink } from './FighterLink';
import styles from './RealFights.module.css';

const METHODS: [WinMethod, string][] = [
  ['knockout', 'Nocaute'],
  ['submission', 'Finalização'],
  ['decision', 'Decisão'],
  ['other', 'Outros'],
];

/** Como ele costuma vencer. */
export function WinsByMethod({ fights }: { fights: readonly RealFight[] }) {
  const counts = countWins(fights);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  if (total === 0) return null;
  return (
    <>
      <h3 className={styles.heading}>Como vence</h3>
      <dl className={styles.methods}>
        {METHODS.filter(([method]) => counts[method] > 0).map(([method, label]) => (
          <div key={method}>
            <dt>{label}</dt>
            <dd>
              <span className={styles.bar} style={{ width: `${(counts[method] / total) * 100}%` }} aria-hidden="true" />
              {counts[method]}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

const COLUMNS: readonly Column<RealFight>[] = [
  {
    header: 'Resultado',
    cell: ({ outcome }) => <span className={`${styles.outcome} ${styles[outcome]}`}>{t.profile.outcomes[outcome]}</span>,
  },
  {
    header: 'Adversário',
    cell: ({ opponent, opponentId, date }) => (
      <>
        {opponentId ? (
          <FighterLink id={opponentId} className={styles.opponent}>
            {opponent}
          </FighterLink>
        ) : (
          opponent
        )}
        {/* Em tela estreita não cabe a coluna da data. */}
        <span className={styles.narrowDate}>{formatGameDate(date)}</span>
      </>
    ),
  },
  {
    header: 'Como foi',
    cell: ({ method, round, time }) => (
      <>
        {method}
        {round && <span className={styles.soft}> R{round}{time && `, ${time}`}</span>}
      </>
    ),
  },
  { header: 'Evento', cell: ({ event }) => event, optional: true },
  {
    header: 'Data',
    cell: ({ date }) => <span className={styles.date}>{formatGameDate(date)}</span>,
    optional: true,
  },
];

interface RealFightsProps {
  status: 'loading' | 'error' | 'ready';
  fights: readonly RealFight[];
  until: GameDate;
}

/** O histórico de verdade, de antes de a carreira começar. */
export function RealFights({ status, fights, until }: RealFightsProps) {
  if (status === 'loading') return <p className={styles.soft}>{t.profile.loading}</p>;
  if (status === 'error') return <StatePanel kind="error" title={t.profile.failed} />;
  if (fights.length === 0) {
    return (
      <StatePanel kind="empty" title={t.profile.noReal}>
        {t.profile.noRealText}
      </StatePanel>
    );
  }
  return (
    <DataTable
      caption={`${fights.length} lutas reais até ${formatGameDate(until)}. Os nomes destacados abrem o perfil.`}
      columns={COLUMNS}
      rows={fights}
      rowKey={({ date, opponent }) => `${date}-${opponent}`}
    />
  );
}
