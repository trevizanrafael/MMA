import { formatGameDate } from '../../domain/calendar/gameDate';
import { ownDivision, type Career } from '../../domain/career/career';
import { Panel } from '../../ui/Panel';
import { RankingTable } from './RankingTable';

const VISIBLE = 7;

export function NearbyRanking({ career }: { career: Career }) {
  const division = ownDivision(career);
  const { championId, order } = division.ladder;
  const everyone = championId ? [championId, ...order] : order;
  const index = everyone.indexOf(career.athleteId);
  const start = Math.max(0, Math.min(index - Math.floor(VISIBLE / 2), everyone.length - VISIBLE));
  return (
    <Panel title="Sua faixa no ranking">
      <RankingTable
        career={career}
        division={division}
        ids={everyone.slice(start, start + VISIBLE)}
        caption={`Ranking de ${formatGameDate(career.rankingDate)}. Sai um novo toda segunda.`}
      />
    </Panel>
  );
}
