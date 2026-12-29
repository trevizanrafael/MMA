import { useCallback } from 'react';
import { CAREER_TABS, careerPath, PATHS, type CareerTab } from '../../app/routes';
import { formatGameDate } from '../../domain/calendar/gameDate';
import { orgNameOf, ownDivision, type Career } from '../../domain/career/career';
import { t } from '../../i18n/ptBR';
import type { Slot } from '../../services/storage/careerRepository';
import { Button } from '../../ui/Button';
import { Chip } from '../../ui/Chip';
import { Screen } from '../../ui/Screen';
import { StatePanel } from '../../ui/StatePanel';
import { Tabs } from '../../ui/Tabs';
import { AthleteTab } from './AthleteTab';
import styles from './Career.module.css';
import { EventsTab } from '../events/EventsTab';
import { FightsTab } from './FightsTab';
import { OverviewTab } from './OverviewTab';
import { RankingTab } from './RankingTab';
import { useCareer } from './useCareer';

const TABS = CAREER_TABS.map((id) => ({ id, label: t.career.tabs[id] }));

export type UpdateCareer = (change: (career: Career) => Career) => Promise<boolean>;

interface TabContentProps {
  tab: CareerTab;
  slot: Slot;
  career: Career;
  update: UpdateCareer;
}

function TabContent({ tab, slot, career, update }: TabContentProps) {
  switch (tab) {
    case 'geral':
      return <OverviewTab career={career} slot={slot} update={update} />;
    case 'eventos':
      return <EventsTab career={career} />;
    case 'lutas':
      return <FightsTab career={career} />;
    case 'ranking':
      return <RankingTab career={career} />;
    case 'atleta':
      return <AthleteTab career={career} />;
  }
}

export function CareerScreen({ slot, tab }: { slot: Slot; tab: CareerTab }) {
  const { state, saveProblem, update, reload } = useCareer(slot);
  // replace: trocar de aba não enche o histórico do navegador.
  const changeTab = useCallback((next: CareerTab) => window.location.replace(careerPath(slot, next)), [slot]);

  if (state.status !== 'ready') {
    return (
      <Screen title={t.career.title} backHref={PATHS.slots}>
        {state.status !== 'loading' && (
          <StatePanel
            kind={state.status === 'missing' ? 'empty' : 'error'}
            title={state.status === 'missing' ? t.career.missing : t.slots.problems[state.status]}
            action={<Button href={PATHS.slots}>{t.career.toSlots}</Button>}
          />
        )}
      </Screen>
    );
  }

  const { career } = state;
  return (
    <Screen
      title={formatGameDate(career.gameDate)}
      backHref={PATHS.slots}
      width={tab === 'geral' ? 'full' : 'page'}
      aside={<Chip tone="warning">{t.career.simulation}</Chip>}
    >
      {saveProblem && (
        <div className={styles.problem}>
          <StatePanel
            kind="error"
            title={saveProblem === 'conflict' ? t.career.saveConflict : t.career.saveFailed}
            action={saveProblem === 'conflict' && <Button onClick={() => void reload()}>{t.career.reload}</Button>}
          />
        </div>
      )}
      <Tabs label={t.career.title} tabs={TABS} active={tab} onChange={changeTab}>
        <TabContent tab={tab} slot={slot} career={career} update={update} />
      </Tabs>
      <p className={styles.notice}>
        {orgNameOf(career, career.orgId)}, {ownDivision(career).name.toLowerCase()}. Dados reais até{' '}
        {formatGameDate(career.dataDate)}; depois disso, tudo é simulado.
      </p>
    </Screen>
  );
}
