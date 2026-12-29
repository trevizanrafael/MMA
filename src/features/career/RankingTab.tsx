import { useState } from 'react';
import { formatGameDate } from '../../domain/calendar/gameDate';
import { orgNameOf, RANKED_LIMIT, type Career, type CareerDivision } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { t } from '../../i18n/ptBR';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import { Panel } from '../../ui/Panel';
import styles from './Career.module.css';
import { ChampionBanner } from './ChampionBanner';
import { NearbyRanking } from './NearbyRanking';
import { RankingTable } from './RankingTable';

function describe(career: Career, { realRankedCount, orgId, ladder }: CareerDivision): string {
  const origin =
    realRankedCount === 0
      ? `O ${orgNameOf(career, orgId)} não tem ranking real nos dados: a ordem inicial foi estimada pelo OVR.`
      : `Começou no ranking real de ${formatGameDate(career.dataDate)} (${realRankedCount} posições).`;
  const vacant = ladder.championId ? '' : ' O cinturão está vago.';
  return `Ranking de ${formatGameDate(career.rankingDate)}. Sai um novo toda segunda.${vacant} ${origin}`;
}

export function RankingTab({ career }: { career: Career }) {
  const [orgId, setOrgId] = useState(career.orgId);
  const [divisionId, setDivisionId] = useState(career.divisionId);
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
          onChange={setOrgId}
        />
        <ChoiceGroup
          label={t.roster.division}
          options={divisions.map(({ id, name }) => ({ value: id, label: name }))}
          value={division.id}
          onChange={setDivisionId}
        />
      </div>
      {championId && <ChampionBanner career={career} championId={championId} />}
      <Panel title={`${orgNameOf(career, orgId)}: ${division.name.toLowerCase()}`}>
        <RankingTable career={career} division={division} ids={top} caption={describe(career, division)} />
      </Panel>
      {isOwn && positionOf(division.ladder, career.athleteId) > RANKED_LIMIT && <NearbyRanking career={career} />}
    </div>
  );
}
