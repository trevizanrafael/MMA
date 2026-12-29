import { usePhotos } from '../photos/photosContext';

/** Autor, licença e origem de cada foto, como pedem as licenças Creative Commons. */
export function PhotoCredits() {
  const photos = Object.values(usePhotos());
  if (photos.length === 0) return null;
  return (
    <div>
      <dt>Fotos</dt>
      <dd>
        Do Wikimedia Commons, reduzidas e com o fundo removido; o jogo ajusta luz e cor. As versões alteradas seguem a licença de cada original.
        <details>
          <summary>Ver autor e licença das {photos.length} fotos</summary>
          <ul>
            {photos.map(({ file, author, license, licenseUrl, sourceUrl, name }) => (
              <li key={file}>
                <a href={sourceUrl}>{name}</a>, por {author},{' '}
                {licenseUrl ? <a href={licenseUrl}>{license}</a> : license}
              </li>
            ))}
          </ul>
        </details>
      </dd>
    </div>
  );
}
