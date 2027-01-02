import { useEffect, useState, type ReactNode } from 'react';
import { loadPhotos, loadPortraits, NO_PHOTOS, NO_PORTRAITS } from '../../services/providers/photoProvider';
import { PhotosContext, PortraitsContext } from './photosContext';

export function PhotosProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState(NO_PHOTOS);
  const [portraits, setPortraits] = useState(NO_PORTRAITS);
  useEffect(() => {
    void loadPhotos().then(setPhotos);
    void loadPortraits().then(setPortraits);
  }, []);
  return (
    <PhotosContext value={photos}>
      <PortraitsContext value={portraits}>{children}</PortraitsContext>
    </PhotosContext>
  );
}
