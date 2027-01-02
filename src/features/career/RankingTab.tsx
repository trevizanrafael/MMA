import { replaceHash } from '../../app/navigation';
import { rankingPath, type CareerRoute } from '../../app/routes';
import { formatGameDate } from '../../domain/calendar/gameDate';
import { isFictionalOrg, orgNameOf, RANKED_LIMIT, type Career, type CareerDivision } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { t } from '../../i18n/ptBR';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import { Panel } from '../../ui/Panel';
import styles from './Career.module.css';
import { ChampionBanner } from './ChampionBanner';
import { NearbyRanking } from './NearbyRanking';
import { RankingTable } from './RankingTable';
import { useSlot } from './slotContext';

function describe(career: Career, { realRankedCount, orgId, ladder }: CareerDivision): string {
  const origin = isFictionalOrg(career, orgId)
    ? 'Liga fictícia: os adversários foram inventados pelo jogo.'
    : realRankedCount === 0
      ? `O ${orgNameOf(career, orgId)} não tem ranking real nos dados: a ordem inicial foi estimada pelo OVR.`
      : `Começou no ranking real de ${formatGameDate(career.dataDate)} (${realRankedCount} posições).`;
  const vacant = ladder.championId ? '' : ' O cinturão está vago.';
  return `Ranking de ${formatGameDate(career.rankingDate)}. Sai um novo toda segunda.${vacant} ${origin}`;
}

/** O filtro fica no endereço: voltar do perfil de um lutador reabre a mesma lista. */
export function RankingTab({ career, filter }: { career: Career; filter: CareerRoute['filter'] }) {
  const slot = useSlot();
  const orgId = filter.orgId ?? career.orgId;
  const divisionId = filter.divisionId ?? career.divisionId;
  const divisions = career.divisions.filter((division) => division.orgId === orgId);
  const division = divisions.find(({ id }) => id === divisionId) ?? divisions[0];
  if (!division) return null;

  const { championId, order } = division.ladder;
  const top = [...(championId ? [championId] : []), ...order.slice(0, RANKED_LIMIT)];
  const isOwn = orgId === career.orgId && division.id === career.divisionId;
  return (
    <div className={styles.stack}>
      <div>
        <ChoiceGroup
          label={t.roster.organization}
          options={career.organizations.map(({ id, name }) => ({ value: id, label: name }))}
          value={orgId}
          onChange={(next) => replaceHash(rankingPath(slot, next))}
        />
        <ChoiceGroup
          label={t.roster.division}
          options={divisions.map(({ id, name }) => ({ value: id, label: name }))}
          value={division.id}
          onChange={(next) => replaceHash(rankingPath(slot, orgId, next))}
        />
      </div>
      <div className={styles.ranking}>
        {championId && <ChampionBanner career={career} championId={championId} orgId={orgId} />}
        <Panel title={`${orgNameOf(career, orgId)}: ${division.name.toLowerCase()}`}>
          <RankingTable career={career} division={division} ids={top} caption={describe(career, division)} />
        </Panel>
      </div>
      {isOwn && positionOf(division.ladder, career.athleteId) > RANKED_LIMIT && <NearbyRanking career={career} />}
    </div>
  );
}
