import { useCallback } from 'react';
import { CAREER_TABS, PATHS, careerPath, type CareerTab } from '../../app/routes';
import { t } from '../../i18n/ptBR';
import { Chip } from '../../ui/Chip';
import { Screen } from '../../ui/Screen';
import { Tabs } from '../../ui/Tabs';
import { AthleteTab } from './AthleteTab';
import styles from './Career.module.css';
import { OrganizationsTab } from './OrganizationsTab';
import { OverviewTab } from './OverviewTab';
import { RankingTab } from './RankingTab';
import { SchedulePanel } from './SchedulePanel';

const TABS = CAREER_TABS.map((id) => ({ id, label: t.career.tabs[id] }));

const CONTENT: Record<CareerTab, () => React.JSX.Element> = {
  geral: OverviewTab,
  agenda: () => <SchedulePanel />,
  ranking: RankingTab,
  organizacoes: OrganizationsTab,
  atleta: AthleteTab,
};

export function CareerScreen({ tab }: { tab: CareerTab }) {
  // replace: trocar de aba não enche o histórico do navegador.
  const changeTab = useCallback((next: CareerTab) => window.location.replace(careerPath(next)), []);
  const Content = CONTENT[tab];
  return (
    <Screen title={t.career.title} backHref={PATHS.home} aside={<Chip tone="warning">Demonstração</Chip>}>
      <p className={styles.notice}>{t.career.notice}</p>
      <Tabs label={t.career.title} tabs={TABS} active={tab} onChange={changeTab}>
        <Content />
      </Tabs>
    </Screen>
  );
}
