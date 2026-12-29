import type { Career } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { Panel } from '../../ui/Panel';
import { RankingTable } from './RankingTable';

const VISIBLE = 7;

export function NearbyRanking({ career }: { career: Career }) {
  const { championId, order } = career.ladder;
  const everyone = championId ? [championId, ...order] : order;
  const index = everyone.indexOf(career.athleteId);
  const start = Math.max(0, Math.min(index - Math.floor(VISIBLE / 2), everyone.length - VISIBLE));
  return (
    <Panel title="Sua faixa no ranking">
      <RankingTable
        career={career}
        ids={everyone.slice(start, start + VISIBLE)}
        caption={positionOf(career.ladder, career.athleteId) === 0 ? 'Seus desafiantes.' : 'Quem está perto de você.'}
      />
    </Panel>
  );
}
