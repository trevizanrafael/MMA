import { PATHS } from '../../app/routes';
import { t } from '../../i18n/ptBR';
import { useCatalog } from '../../services/providers/useCatalog';
import { PhotoCredits } from './PhotoCredits';
import { Button } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import styles from './CreditsScreen.module.css';

const SECTIONS = [
  ['Projeto', 'MMA é um projeto independente, sem vínculo com UFC, PFL, ONE, KSW ou qualquer atleta citado.'],
  ['Marca e ilustrações', 'Logotipo, ícone, arena, quintal e silhuetas foram desenhados em SVG para este jogo. A arena 3D, as lonas e os calções também são próprios. Atleta sem foto de licença livre aparece num retrato do modelo 3D do jogo, que é uma interpretação e não uma fotografia.'],
  ['Fontes', 'Barlow e Barlow Condensed, de Jeremy Tribby, sob a licença SIL Open Font License 1.1.'],
  ['Software', 'React, React DOM e Three.js, sob a licença MIT.'],
  ['Ficção', 'OVR, chances, resultados e rankings dentro de uma carreira são do jogo, e não previsões ou fatos. O Circuito Vira-Lata, seus lutadores e o pessoal do quintal são inventados.'],
] as const;

export function CreditsScreen() {
  const { state } = useCatalog();
  return (
    <Screen title={t.credits.title} backHref={PATHS.home} isNarrow>
      <dl className={styles.list}>
        {SECTIONS.map(([title, text]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{text}</dd>
          </div>
        ))}
        <div>
          <dt>Dados dos atletas</dt>
          <dd>
            Nomes, cartéis, rankings, perfis e o histórico de lutas, tirado do artigo de cada atleta, vêm da Wikipédia em
            inglês, adaptados para o jogo, sob a licença{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br">CC BY-SA 4.0</a>. Os arquivos de dados do
            jogo seguem a mesma licença.
            {state.status === 'ready' && (
              <ul>
                {state.catalog.sources.map(({ title, url }) => (
                  <li key={url}>
                    <a href={url}>{title}</a>
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </div>
        <div>
          <dt>Corpos em 3D</dt>
          <dd>
            Gerados para este jogo com a malha, as formas, as peles e os cabelos do{' '}
            <a href="http://www.makehumancommunity.org/">MakeHuman</a>, que hoje os distribui como{' '}
            <a href="https://creativecommons.org/publicdomain/zero/1.0/deed.pt-br">CC0 1.0</a>. Muitos atletas
            do UFC têm modelo próprio, esculpido para este jogo sobre essa base: é uma interpretação, sem vínculo com eles nem com
            o UFC. Os demais usam rostos sorteados. Os cinturões e os cenários de cada organização também são desenhos originais,
            sem vínculo com elas.
          </dd>
        </div>
        <div>
          <dt>Cidades</dt>
          <dd>
            Do <a href="https://www.geonames.org/">GeoNames</a>, pelo pacote cities.json, reorganizadas por país e estado, sob
            a licença <a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br">CC BY 4.0</a>.
          </dd>
        </div>
        <PhotoCredits />
      </dl>
      <Button href={PATHS.guide}>{t.credits.guide}</Button>
    </Screen>
  );
}
