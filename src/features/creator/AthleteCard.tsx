import { cleanName, type AthleteProfile } from '../../domain/athlete/profile';
import { STARTING_OVR } from '../../domain/athlete/regionalLeague';
import { creatorText as text } from '../../i18n/creator';
import { FighterBust } from '../photos/FighterBust';
import styles from './AthleteCard.module.css';

interface AthleteCardProps {
  profile: AthleteProfile;
  divisionName: string;
}

/** Cartão que se preenche enquanto o atleta é criado. */
export function AthleteCard({ profile, divisionName }: AthleteCardProps) {
  const { firstName, lastName, nickname, origin, stance, base, age, gym, photo } = profile;
  return (
    <section className={styles.card} aria-label={text.preview}>
      {photo ? <img className={styles.photo} src={photo} alt="" /> : <FighterBust className={styles.bust} />}
      <p className={styles.rating}>
        {STARTING_OVR} <span>OVR</span>
      </p>
      {gym?.logo && <img className={styles.logo} src={gym.logo} alt="" />}
      <div className={styles.bio}>
        <p className={styles.first}>{cleanName(firstName) || text.firstName}</p>
        <p className={styles.last}>{cleanName(lastName) || text.lastName}</p>
        {nickname && <p className={styles.nickname}>“{nickname}”</p>}
        <p>{[origin.city, origin.region, origin.country].filter(Boolean).join(', ')}</p>
        <p>
          {divisionName}, {age} anos, {text.stances[stance].toLowerCase()}
        </p>
        <p>{[text.bases[base], gym?.name].filter(Boolean).join(', ')}</p>
      </div>
    </section>
  );
}
