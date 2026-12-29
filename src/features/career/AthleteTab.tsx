import { formatGameDate } from '../../domain/calendar/gameDate';
import { getFighter, orgNameOf, ownDivision, type Career } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { formatHeight, formatPosition } from '../../i18n/format';
import styles from './Career.module.css';
import { FighterPhoto } from '../photos/FighterPhoto';
import { RecordPanel } from './RecordPanel';

export function AthleteTab({ career }: { career: Career }) {
  const athlete = getFighter(career, career.athleteId);
  const division = ownDivision(career);
  const facts: [string, string | number | null][] = [
    ['Organização', orgNameOf(career, career.orgId)],
    ['Categoria', division.name],
    ['Ranking', formatPosition(positionOf(division.ladder, athlete.id))],
    ['País', athlete.country],
    ['Cinturão BMF', career.bmf.championId === athlete.id ? 'É o dono' : 'Não tem'],
    [`Idade em ${formatGameDate(career.dataDate)}`, athlete.age],
    ['Altura', athlete.heightCm && formatHeight(athlete.heightCm)],
    ['OVR estimado pelo jogo', athlete.ovr],
  ];
  return (
    <div className={styles.columns}>
      <section className={styles.profile} aria-labelledby="athlete-name">
        <div className={styles.portrait}>
          <FighterPhoto id={athlete.id} className={styles.portraitBust} />
          <h2 id="athlete-name" className={styles.athleteName}>
            {athlete.name}
          </h2>
          {athlete.nickname && <p>“{athlete.nickname}”</p>}
        </div>
        <dl className={styles.facts}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value ?? 'Sem dado'}</dd>
            </div>
          ))}
        </dl>
      </section>
      <RecordPanel career={career} />
    </div>
  );
}
