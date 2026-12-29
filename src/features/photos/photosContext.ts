import { createContext, useContext } from 'react';
import { NO_PHOTOS, type PhotoMap } from '../../services/providers/photoProvider';

export const PhotosContext = createContext<PhotoMap>(NO_PHOTOS);
export const usePhotos = () => useContext(PhotosContext);
