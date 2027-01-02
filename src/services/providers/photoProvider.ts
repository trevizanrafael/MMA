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

/** Atletas sem foto de licença livre que têm um retrato do próprio modelo 3D. */
export type PortraitIds = ReadonlySet<string>;
export const NO_PORTRAITS: PortraitIds = new Set();

/** Retratos são enfeite: se a lista falhar, o jogo segue com as silhuetas. */
async function read<T>(file: string, fallback: T): Promise<T> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}data/${file}`);
    return response.ok ? ((await response.json()) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const loadPhotos = () => read<PhotoMap>('photos.json', NO_PHOTOS);
export const loadPortraits = async (): Promise<PortraitIds> => new Set(await read<string[]>('portraits.json', []));

export const photoUrl = ({ file }: Photo) => `${import.meta.env.BASE_URL}photos/${file}`;
export const portraitUrl = (id: string) => `${import.meta.env.BASE_URL}portraits/${id}.webp`;
