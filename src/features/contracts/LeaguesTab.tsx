import { formatGameDate } from '../../domain/calendar/gameDate';
import { getDivision, isFictionalOrg, orgNameOf, type Career } from '../../domain/career/career';
import { currentContract, fightsLeft } from '../../domain/contracts/contract';
import { leagueOf } from '../../domain/contracts/leagues';
import { requirementsFor } from '../../domain/contracts/requirements';
import { trajectoryOf } from '../../domain/contracts/trajectory';
import { formatRecord } from '../../domain/fighter/record';
import { contractText as text, countFights, describeRequirement } from '../../i18n/contracts';
import { Chip } from '../../ui/Chip';
import { Panel } from '../../ui/Panel';
import { FighterPhoto } from '../photos/FighterPhoto';
import { Belt } from '../orgs/Belt';
import styles from './LeaguesTab.module.css';

function ContractPanel({ career }: { career: Career }) {
  const contract = currentContract(career);
  if (!contract) {
    return (
      <Panel title={text.current}>
        <p>{text.free}</p>
      </Panel>
    );
  }
  const left = fightsLeft(career);
  return (
    <Panel title={`${text.current}: ${orgNameOf(career, contract.orgId)}`} action={<p>Desde {formatGameDate(contract.startDate)}</p>}>
      <p className={styles.left}>
        {left === 1 ? 'Falta' : 'Faltam'} <strong>{countFights(left)}</strong> para negociar de novo.
      </p>
      <div className={styles.progress} role="img" aria-label={`${contract.fought} de ${countFights(contract.fights)}`}>
        {Array.from({ length: Math.min(contract.fights, 12) }, (_, index) => {
          const shown = Math.min(contract.fights, 12);
          return <span key={index} className={index < shown - left ? styles.done : undefined} />;
        })}
      </div>
    </Panel>
  );
}

/** Uma liga que o atleta ainda não conquistou: o dono do cinturão e o que falta para chegar lá. */
function LeagueCard({ career, orgId }: { career: Career; orgId: string }) {
  const requirements = requirementsFor(career, orgId);
  const isReady = requirements.every(({ isMet }) => isMet);
  const hasDivision = requirements[0]?.id !== 'division';
  const championId = hasDivision ? getDivision(career, orgId, career.divisionId).ladder.championId : null;
  return (
    <li className={`${styles.league} ${isReady ? styles.ready : ''}`} data-org={orgId}>
      <Belt orgId={orgId} className={styles.belt} />
      {championId && <FighterPhoto id={championId} className={styles.champion} mirrored />}
      <div className={styles.head}>
        <h3>{orgNameOf(career, orgId)}</h3>
        <p>
          <Chip tone={isReady ? 'accent' : 'neutral'}>{isReady ? text.ready : text.closed}</Chip>{' '}
          {isFictionalOrg(career, orgId) && <Chip>Liga fictícia</Chip>}
        </p>
      </div>
      <ul className={styles.requirements}>
        {requirements.map((requirement) => {
          const { text: label, status } = describeRequirement(requirement);
          return (
            <li key={requirement.id} className={requirement.isMet ? styles.met : undefined}>
              <span aria-hidden="true" className={styles.mark} />
              <span className={styles.when}>
                {label}
                <small>{requirement.isMet ? `Cumprido. ${status}` : status}</small>
              </span>
            </li>
          );
        })}
      </ul>
    </li>
  );
}

function Trajectory({ career }: { career: Career }) {
  return (
    <Panel title={text.trajectory}>
      <ol className={styles.stints}>
        {trajectoryOf(career).map(({ orgId, divisionId, startDate, endDate, record, contracts, titleWins }) => (
          <li key={`${orgId}-${startDate}`}>
            <strong>{orgNameOf(career, orgId)}</strong>
            <span className={styles.when}>
              {formatGameDate(startDate)} {endDate ? `a ${formatGameDate(endDate)}` : 'até hoje'}
            </span>
            <span className={styles.when}>
              {formatRecord(record)} no {getDivision(career, orgId, divisionId).name.toLowerCase()}
              {contracts > 1 && `, ${contracts} contratos`}
            </span>
            {titleWins > 0 && <Chip tone="accent">{titleWins === 1 ? '1 vitória valendo cinturão' : `${titleWins} vitórias valendo cinturão`}</Chip>}
          </li>
        ))}
      </ol>
      {career.refusals.length > 0 && (
        <p className={styles.soft}>
          {text.refused}: {career.refusals.slice(-5).map(({ orgId, date }) => `${orgNameOf(career, orgId)} em ${formatGameDate(date)}`).join('; ')}
        </p>
      )}
    </Panel>
  );
}

/** Onde o atleta está, para onde pode ir e por onde passou. */
export function LeaguesTab({ career }: { career: Career }) {
  const others = career.organizations
    .filter(({ id }) => id !== career.orgId)
    .sort((a, b) => leagueOf(b.id).level - leagueOf(a.id).level);
  return (
    <div className={styles.tab}>
      <div className={styles.columns}>
        <ContractPanel career={career} />
        <Trajectory career={career} />
      </div>
      <section aria-labelledby="leagues-title">
        <h2 id="leagues-title" className={styles.title}>
          {text.leagues}
        </h2>
        <p className={styles.soft}>{text.leaguesText}</p>
        <ol className={styles.leagues}>
          {others.map(({ id }) => (
            <LeagueCard key={id} career={career} orgId={id} />
          ))}
        </ol>
      </section>
    </div>
  );
}
