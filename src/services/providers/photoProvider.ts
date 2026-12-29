export interface Photo {
  name: string;
  /** Nome do arquivo em public/photos. */
  file: string;
  author: string;
  license: string;
  licenseUrl: string | null;
  sourceUrl: string;
}
export type PhotoMap = Readonly<Record<string, Photo>>;

export const NO_PHOTOS: PhotoMap = {};

/** Fotos são enfeite: se a lista falhar, o jogo segue com as silhuetas. */
export async function loadPhotos(): Promise<PhotoMap> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}data/photos.json`);
    return response.ok ? ((await response.json()) as PhotoMap) : NO_PHOTOS;
  } catch {
    return NO_PHOTOS;
  }
}

export const photoUrl = ({ file }: Photo) => `${import.meta.env.BASE_URL}photos/${file}`;
