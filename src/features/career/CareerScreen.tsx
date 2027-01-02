import { useCallback } from 'react';
import { goBackOr, replaceHash } from '../../app/navigation';
import { CAREER_TABS, careerPath, PATHS, type CareerRoute, type CareerTab } from '../../app/routes';
import { isInBackyard } from '../../domain/athlete/backyard';
import { formatGameDate } from '../../domain/calendar/gameDate';
import { isFictionalOrg, orgNameOf, ownDivision, realOrgNames, type Career } from '../../domain/career/career';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { Chip } from '../../ui/Chip';
import { Screen } from '../../ui/Screen';
import { StatePanel } from '../../ui/StatePanel';
import { Tabs } from '../../ui/Tabs';
import styles from './Career.module.css';
import { orgInRoute } from './orgInRoute';
import { useOrgDress } from '../orgs/orgTheme';
import { BackyardScreen } from '../backyard/BackyardScreen';
import { OwnPhotoContext, ownPhotoOf } from '../photos/ownPhotoContext';
import { EventPage } from '../events/EventPage';
import { EventsTab } from '../events/EventsTab';
import { FighterProfile } from '../fighter/FighterProfile';
import { FightPage } from '../fights/FightPage';
import { LeaguesTab } from '../contracts/LeaguesTab';
import { FightsTab } from './FightsTab';
import { OverviewTab } from './OverviewTab';
import { RankingTab } from './RankingTab';
import { SlotContext } from './slotContext';
import { useCareer } from './useCareer';

const TABS = CAREER_TABS.map((id) => ({ id, label: t.career.tabs[id] }));

export type UpdateCareer = (change: (career: Career) => Career) => Promise<boolean>;

interface ContentProps {
  route: CareerRoute;
  career: Career;
  update: UpdateCareer;
}

function Content({ route, career, update }: ContentProps) {
  const { slot, tab, filter, detail } = route;
  switch (detail?.kind) {
    case 'fighter':
      return <FighterProfile key={detail.id} career={career} id={detail.id} />;
    case 'event':
      return <EventPage career={career} id={detail.id} />;
    case 'fight':
      return <FightPage key={`${detail.date}-${detail.redId}`} career={career} date={detail.date} redId={detail.redId} />;
  }
  switch (tab) {
    case 'geral':
      return <OverviewTab career={career} slot={slot} update={update} />;
    case 'eventos':
      return <EventsTab career={career} orgId={filter.orgId ?? career.orgId} />;
    case 'lutas':
      return <FightsTab career={career} />;
    case 'ranking':
      return <RankingTab career={career} filter={filter} />;
    case 'ligas':
      return <LeaguesTab career={career} />;
    case 'atleta':
      return <FighterProfile career={career} id={career.athleteId} />;
  }
}

export function CareerScreen({ route }: { route: CareerRoute }) {
  const { slot, tab, detail } = route;
  const { state, saveProblem, update, reload } = useCareer(slot);
  useOrgDress(state.status === 'ready' ? orgInRoute(state.career, route) : null);
  // Trocar de aba não enche o histórico do navegador; sair de um perfil ou evento por uma aba, sim.
  const isDetail = detail !== null;
  const changeTab = useCallback(
    (next: CareerTab) => {
      window.scrollTo(0, 0);
      if (isDetail) window.location.hash = careerPath(slot, next);
      else replaceHash(careerPath(slot, next));
    },
    [slot, isDetail],
  );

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
  if (isInBackyard(career)) {
    return (
      <OwnPhotoContext value={ownPhotoOf(career)}>
        <BackyardScreen career={career} update={update} hasSaveProblem={saveProblem !== null} />
      </OwnPhotoContext>
    );
  }
  return (
    <OwnPhotoContext value={ownPhotoOf(career)}>
      <Screen
        title={formatGameDate(career.gameDate)}
        backHref={isDetail ? careerPath(slot, tab) : PATHS.slots}
        onBack={isDetail ? () => goBackOr(careerPath(slot, tab)) : undefined}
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
          <SlotContext value={slot}>
            <Content route={route} career={career} update={update} />
          </SlotContext>
        </Tabs>
        <p className={styles.notice}>
          {orgNameOf(career, career.orgId)}, {ownDivision(career).name.toLowerCase()}.{' '}
          {isFictionalOrg(career, career.orgId) && 'Liga fictícia. '}
          {career.created ? `${realOrgNames(career)} têm dados reais até` : 'Dados reais até'} {formatGameDate(career.dataDate)}; depois
          disso, tudo é simulado.
        </p>
      </Screen>
    </OwnPhotoContext>
  );
}
