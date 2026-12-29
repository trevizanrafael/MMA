import { useEffect, useState, type ReactNode } from 'react';
import { loadPhotos, NO_PHOTOS } from '../../services/providers/photoProvider';
import { PhotosContext } from './photosContext';

export function PhotosProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState(NO_PHOTOS);
  useEffect(() => {
    void loadPhotos().then(setPhotos);
  }, []);
  return <PhotosContext value={photos}>{children}</PhotosContext>;
}
