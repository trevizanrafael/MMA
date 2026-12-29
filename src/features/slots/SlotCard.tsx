import { useRef } from 'react';
import { careerPath, newCareerPath } from '../../app/routes';
import { isInBackyard } from '../../domain/athlete/backyard';
import { formatGameDate } from '../../domain/calendar/gameDate';
import { getFighter, orgNameOf, ownDivision, totalRecord } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import { formatRecord } from '../../domain/fighter/record';
import { backyardText } from '../../i18n/creator';
import { formatPosition } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { exportCareer } from '../../services/storage/careerFile';
import type { Slot, SlotContent } from '../../services/storage/careerRepository';
import { Button } from '../../ui/Button';
import { OwnPhotoContext, ownPhotoOf } from '../photos/ownPhotoContext';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './Slots.module.css';

interface SlotCardProps {
  slot: Slot;
  content: SlotContent;
  onImport: (file: File) => void;
  onRemove: () => void;
}

export function SlotCard({ slot, content, onImport, onRemove }: SlotCardProps) {
  const fileInput = useRef<HTMLInputElement>(null);

  if (content.ok === 'empty') {
    return (
      <li className={`${styles.card} ${styles.empty}`}>
        <p className={styles.name}>{t.slots.empty}</p>
        <div className={styles.actions}>
          <Button href={newCareerPath(slot)} variant="primary">
            {t.slots.create}
          </Button>
          <Button onClick={() => fileInput.current?.click()}>{t.slots.import}</Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            aria-label={`${t.slots.import} ${slot}`}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) onImport(file);
            }}
          />
        </div>
      </li>
    );
  }

  if (!content.ok) {
    return (
      <li className={styles.card}>
        <p>{t.slots.problems[content.reason]}</p>
        <div className={styles.actions}>
          <Button variant="danger" onClick={onRemove}>
            {t.slots.remove}
          </Button>
        </div>
      </li>
    );
  }

  const { career } = content;
  const isStreet = isInBackyard(career);
  const athlete = getFighter(career, career.athleteId);
  const division = ownDivision(career);
  return (
    <li className={`${styles.card} ${styles.taken}`}>
      <OwnPhotoContext value={ownPhotoOf(career)}>
        <FighterPhoto id={athlete.id} className={styles.photo} />
      </OwnPhotoContext>
      <div className={styles.about}>
        <h2 className={styles.name}>{athlete.name}</h2>
        <p>
          {isStreet ? backyardText.title : orgNameOf(career, career.orgId)}, {division.name.toLowerCase()}
        </p>
        <p>
          {isStreet
            ? backyardText.informal
            : `${formatPosition(positionOf(division.ladder, athlete.id))}, cartel ${formatRecord(totalRecord(athlete))}`}
        </p>
        <p>No jogo: {formatGameDate(career.gameDate)}</p>
      </div>
      <div className={styles.actions}>
        <Button href={careerPath(slot)} variant="primary">
          {t.career.continue}
        </Button>
        <Button onClick={() => exportCareer(career)}>{t.slots.export}</Button>
        <Button variant="danger" onClick={onRemove}>
          {t.slots.remove}
        </Button>
      </div>
    </li>
  );
}
