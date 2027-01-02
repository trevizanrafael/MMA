import { createContext, useContext } from 'react';
import { NO_PHOTOS, NO_PORTRAITS, photoUrl, portraitUrl, type PhotoMap, type PortraitIds } from '../../services/providers/photoProvider';

export const PhotosContext = createContext<PhotoMap>(NO_PHOTOS);
export const PortraitsContext = createContext<PortraitIds>(NO_PORTRAITS);
export const usePhotos = () => useContext(PhotosContext);

/** Foto licenciada ou, na falta dela, o retrato em 3D. Null deixa a silhueta. */
export function useFighterImage(id: string): string | null {
  const photo = useContext(PhotosContext)[id];
  const portraits = useContext(PortraitsContext);
  if (photo) return photoUrl(photo);
  return portraits.has(id) ? portraitUrl(id) : null;
}
