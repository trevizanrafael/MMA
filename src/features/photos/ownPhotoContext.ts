import { createContext, useContext } from 'react';

/** Foto que o jogador deu ao atleta criado por ele; fica gravada na carreira. */
export interface OwnPhoto {
  id: string;
  data: string;
}
export const OwnPhotoContext = createContext<OwnPhoto | null>(null);
export const useOwnPhoto = () => useContext(OwnPhotoContext);

export const ownPhotoOf = (career: { athleteId: string; created: { photo: string | null } | null }): OwnPhoto | null =>
  career.created?.photo ? { id: career.athleteId, data: career.created.photo } : null;
