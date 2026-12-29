import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { ArenaBackdrop } from '../features/arena/ArenaBackdrop';
import { CareerScreen } from '../features/career/CareerScreen';
import { CreditsScreen } from '../features/credits/CreditsScreen';
import { GuideScreen } from '../features/guide/GuideScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { PhotosProvider } from '../features/photos/PhotosProvider';
import { NewCareerScreen } from '../features/roster/NewCareerScreen';
import { SettingsScreen } from '../features/settings/SettingsScreen';
import { SlotsScreen } from '../features/slots/SlotsScreen';
import { t } from '../i18n/ptBR';
import { useActionHandler } from '../input/inputContext';
import { Button } from '../ui/Button';
import { PromptBar } from '../ui/PromptBar';
import { Screen } from '../ui/Screen';
import { StatePanel } from '../ui/StatePanel';
import { useMenuSounds } from './useMenuSounds';
import { usePreferences } from './preferencesContext';
import { PATHS, parentPath, parseRoute, type Route } from './routes';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}
const readHash = () => window.location.hash;

function CurrentScreen({ route }: { route: Route }) {
  switch (route.screen) {
    case 'home':
      return <HomeScreen />;
    case 'career':
      return <CareerScreen key={route.slot} slot={route.slot} tab={route.tab} />;
    case 'slots':
      return <SlotsScreen />;
    case 'newCareer':
      return <NewCareerScreen slot={route.slot} />;
    case 'settings':
      return <SettingsScreen />;
    case 'credits':
      return <CreditsScreen />;
    case 'guide':
      return <GuideScreen />;
    case 'notFound':
      return (
        <Screen title={t.notFound.title} backHref={PATHS.home} width="narrow">
          <StatePanel
            kind="error"
            title={t.notFound.text}
            action={<Button href={PATHS.home}>{t.notFound.action}</Button>}
          />
        </Screen>
      );
  }
}

export function App() {
  const hash = useSyncExternalStore(subscribe, readHash);
  const route = useMemo(() => parseRoute(hash), [hash]);
  const { preferences } = usePreferences();
  const parent = parentPath(route);
  useMenuSounds();

  const goBack = useCallback(() => {
    if (parent) window.location.hash = parent;
  }, [parent]);
  useActionHandler('back', goBack);

  // Ao trocar de tela, leva o foco ao título para leitores de tela e navegação por setas.
  const previousScreen = useRef(route.screen);
  useEffect(() => {
    if (previousScreen.current === route.screen) return;
    previousScreen.current = route.screen;
    window.scrollTo(0, 0);
    document.querySelector('h1')?.focus({ preventScroll: true });
  }, [route.screen]);

  return (
    <PhotosProvider>
      <ArenaBackdrop isDimmed={route.screen !== 'home'} />
      <CurrentScreen route={route} />
      {preferences.showPrompts && <PromptBar canGoBack={parent !== null} hasTabs={route.screen === 'career'} />}
    </PhotosProvider>
  );
}
