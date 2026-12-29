import { formatGameDate } from '../../domain/calendar/gameDate';
import { RANKED_LIMIT, type Career } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { Panel } from '../../ui/Panel';
import { NearbyRanking } from './NearbyRanking';
import { RankingTable } from './RankingTable';
import styles from './Career.module.css';

function describeOrigin({ realRankedCount, orgName, dataDate }: Career): string {
  if (realRankedCount === 0) {
    return `Não há ranking real do ${orgName} nos dados: a ordem inicial foi estimada pelo OVR do jogo.`;
  }
  return `Começou no ranking real de ${formatGameDate(dataDate)} (${realRankedCount} posições). Abaixo disso, a ordem é estimada.`;
}

export function RankingTab({ career }: { career: Career }) {
  const { championId, order } = career.ladder;
  const top = [...(championId ? [championId] : []), ...order.slice(0, RANKED_LIMIT)];
  return (
    <div className={styles.stack}>
      <Panel title={`${career.division.name}: ranking da carreira`}>
        <RankingTable career={career} ids={top} caption={describeOrigin(career)} />
      </Panel>
      {positionOf(career.ladder, career.athleteId) > RANKED_LIMIT && <NearbyRanking career={career} />}
    </div>
  );
}
