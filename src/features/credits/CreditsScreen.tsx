import { PATHS } from '../../app/routes';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import styles from './CreditsScreen.module.css';

const SECTIONS = [
  ['Projeto', 'MMA é um projeto independente, sem vínculo com organizações reais de MMA.'],
  ['Marca e ilustrações', 'Logotipo, ícone, arena e silhuetas foram desenhados em SVG para este jogo.'],
  ['Fontes', 'Barlow e Barlow Condensed, de Jeremy Tribby, sob a licença SIL Open Font License 1.1.'],
  ['Software', 'React e React DOM, sob a licença MIT.'],
  ['Atletas e organizações', 'Todos os nomes, cartéis e rankings desta versão são inventados.'],
] as const;

export function CreditsScreen() {
  return (
    <Screen title={t.credits.title} backHref={PATHS.home} narrow>
      <dl className={styles.list}>
        {SECTIONS.map(([title, text]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <Button href={PATHS.guide}>{t.credits.guide}</Button>
    </Screen>
  );
}
