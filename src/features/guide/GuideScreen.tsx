import { useCallback, useState } from 'react';
import { PATHS } from '../../app/routes';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { Chip } from '../../ui/Chip';
import { Logo } from '../../ui/Logo';
import { Modal } from '../../ui/Modal';
import { Panel } from '../../ui/Panel';
import { Screen } from '../../ui/Screen';
import { StatePanel } from '../../ui/StatePanel';
import styles from './GuideScreen.module.css';

const COLORS = [
  ['Arena', '--arena-900'],
  ['Painel', '--arena-800'],
  ['Lona', '--canvas'],
  ['Lima', '--accent'],
  ['Corner vermelho', '--corner-red'],
  ['Corner azul', '--corner-blue'],
] as const;

export function GuideScreen() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <Screen title={t.guide.title} backHref={PATHS.credits}>
      <div className={styles.grid}>
        <Panel title="Logotipo">
          <div className={styles.logos}>
            <div className={styles.onDark}>
              <Logo />
            </div>
            <div className={styles.onLight}>
              <Logo tone="light" />
            </div>
            <div className={styles.onLime}>
              <Logo tone="mono" />
            </div>
          </div>
        </Panel>
        <Panel title="Cores">
          <ul className={styles.colors}>
            {COLORS.map(([name, token]) => (
              <li key={token}>
                <span className={styles.swatch} style={{ background: `var(${token})` }} />
                {name}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Botões e selos">
          <div className={styles.row}>
            <Button variant="primary" onClick={() => setOpen(true)}>
              Abrir confirmação
            </Button>
            <Button href={PATHS.home}>Ir para o início</Button>
            <Button soon>Indisponível</Button>
          </div>
          <div className={styles.row}>
            <Chip>Neutro</Chip>
            <Chip tone="accent">Destaque</Chip>
            <Chip tone="warning">Aviso</Chip>
          </div>
        </Panel>
        <Panel title="Estados">
          <div className={styles.states}>
            <StatePanel kind="empty" title="Vazio">
              Ainda não há nada para mostrar.
            </StatePanel>
            <StatePanel kind="loading" title="Carregando" />
            <StatePanel kind="error" title="Erro">
              Algo falhou, e aqui diz como resolver.
            </StatePanel>
            <StatePanel kind="unavailable" title={t.soon}>
              A função ainda não existe.
            </StatePanel>
          </div>
        </Panel>
      </div>
      {open && (
        <Modal
          title="Exemplo de confirmação"
          onClose={close}
          actions={
            <Button variant="primary" onClick={close}>
              Entendi
            </Button>
          }
        >
          Esta janela só demonstra o componente. Nada é alterado.
        </Modal>
      )}
    </Screen>
  );
}
