import { getFighter, totalRecord, type Career } from '../../domain/career/career';
import { formatRecord } from '../../domain/fighter/record';
import { splitName } from '../../i18n/format';
import { FighterLink } from '../fighter/FighterLink';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './ChampionBanner.module.css';

/** Quem está com o cinturão, em destaque acima da lista. */
export function ChampionBanner({ career, championId }: { career: Career; championId: string }) {
  const champion = getFighter(career, championId);
  const { first, last } = splitName(champion.name);
  return (
    <FighterLink id={championId} className={styles.banner}>
      <FighterPhoto key={championId} id={championId} className={styles.photo} />
      <div>
        <p className={styles.belt}>Dono do cinturão</p>
        <p className={styles.first}>{first}</p>
        <p className={styles.last}>{last}</p>
        <p>
          {[champion.country, formatRecord(totalRecord(champion)), `OVR ${champion.ovr}`].filter(Boolean).join(', ')}
        </p>
      </div>
    </FighterLink>
  );
}
