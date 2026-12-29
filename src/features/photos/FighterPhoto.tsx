import { useState } from 'react';
import { photoUrl } from '../../services/providers/photoProvider';
import { FighterBust } from './FighterBust';
import styles from './FighterPhoto.module.css';
import { useOwnPhoto } from './ownPhotoContext';
import { usePhotos } from './photosContext';

interface FighterPhotoProps {
  id: string;
  className?: string | undefined;
  mirrored?: boolean;
}

/** Retrato licenciado ou, na falta dele, a silhueta. O nome sempre aparece em texto ao lado. */
export function FighterPhoto({ id, className = '', mirrored = false }: FighterPhotoProps) {
  const photo = usePhotos()[id];
  const own = useOwnPhoto();
  const [failedFile, setFailedFile] = useState<string | null>(null);
  if (own?.id === id) {
    return (
      <span className={`${styles.frame} ${styles.own} ${className}`} data-photo="">
        <img src={own.data} alt="" />
      </span>
    );
  }
  return (
    <span className={`${styles.frame} ${className}`} data-photo={photo ? '' : undefined}>
      {photo && failedFile !== photo.file ? (
        <img src={photoUrl(photo)} alt="" loading="lazy" decoding="async" onError={() => setFailedFile(photo.file)} />
      ) : (
        <FighterBust className={styles.bust} mirrored={mirrored} />
      )}
    </span>
  );
}
