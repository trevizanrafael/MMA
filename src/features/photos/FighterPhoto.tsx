import { useState } from 'react';
import { FighterBust } from './FighterBust';
import styles from './FighterPhoto.module.css';
import { useOwnPhoto } from './ownPhotoContext';
import { useFighterImage } from './photosContext';

interface FighterPhotoProps {
  id: string;
  className?: string | undefined;
  mirrored?: boolean;
}

/** Foto licenciada, retrato do modelo 3D ou, na falta dos dois, a silhueta. O nome sempre aparece em texto ao lado. */
export function FighterPhoto({ id, className = '', mirrored = false }: FighterPhotoProps) {
  const image = useFighterImage(id);
  const own = useOwnPhoto();
  const [failed, setFailed] = useState<string | null>(null);
  if (own?.id === id) {
    return (
      <span className={`${styles.frame} ${styles.own} ${className}`} data-photo="">
        <img src={own.data} alt="" />
      </span>
    );
  }
  return (
    <span className={`${styles.frame} ${className}`} data-photo={image ? '' : undefined}>
      {image && failed !== image ? (
        <img src={image} alt="" loading="lazy" decoding="async" onError={() => setFailed(image)} />
      ) : (
        <FighterBust className={styles.bust} mirrored={mirrored} />
      )}
    </span>
  );
}
