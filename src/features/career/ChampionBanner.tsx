import { getFighter, totalRecord, type Career } from '../../domain/career/career';
import { formatRecord } from '../../domain/fighter/record';
import { splitName } from '../../i18n/format';
import { FighterLink } from '../fighter/FighterLink';
import { FighterPhoto } from '../photos/FighterPhoto';
import { Belt } from '../orgs/Belt';
import styles from './ChampionBanner.module.css';

/** Quem está com o cinturão, em destaque acima da lista. */
export function ChampionBanner({ career, championId, orgId }: { career: Career; championId: string; orgId: string }) {
  const champion = getFighter(career, championId);
  const { first, last } = splitName(champion.name);
  return (
    <FighterLink id={championId} className={styles.banner}>
      <FighterPhoto key={championId} id={championId} className={styles.photo} />
      <div>
        <Belt orgId={orgId} className={styles.plate} />
        <p className={styles.belt}>Dono do cinturão</p>
        <p className={styles.first}>{first}</p>
        <p className={styles.last} data-long={last.length > 9 || undefined}>{last}</p>
        <p>
          {[champion.country, formatRecord(totalRecord(champion)), `OVR ${champion.ovr}`].filter(Boolean).join(', ')}
        </p>
      </div>
    </FighterLink>
  );
}
