import { useCallback, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { ArenaBackdrop } from '../features/arena/ArenaBackdrop';
import { CareerScreen } from '../features/career/CareerScreen';
import { ChooseStart } from '../features/creator/ChooseStart';
import { CreatorScreen } from '../features/creator/CreatorScreen';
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
import { goBackOr, spotToRestore } from './navigation';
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
      return <CareerScreen key={route.slot} route={route} />;
    case 'slots':
      return <SlotsScreen />;
    case 'newCareer':
      if (route.start === 'criar') return <CreatorScreen slot={route.slot} />;
      return route.start === 'real' ? <NewCareerScreen slot={route.slot} /> : <ChooseStart slot={route.slot} />;
    case 'settings':
      return <SettingsScreen />;
    case 'credits':
      return <CreditsScreen />;
    case 'guide':
      return <GuideScreen />;
    case 'notFound':
      return (
        <Screen title={t.notFound.title} backHref={PATHS.home} isNarrow>
          <StatePanel
            kind="error"
            title={t.notFound.text}
            action={<Button href={PATHS.home}>{t.notFound.action}</Button>}
          />
        </Screen>
      );
  }
}

/** Abas da mesma carreira são o mesmo lugar; cada lutador, evento ou luta é um lugar próprio. */
function placeOf(route: Route): string {
  return JSON.stringify(route.screen === 'career' ? [route.screen, route.slot, route.detail] : route);
}

export function App() {
  const hash = useSyncExternalStore(subscribe, readHash);
  const route = useMemo(() => parseRoute(hash), [hash]);
  const { preferences } = usePreferences();
  const parent = parentPath(route);
  useMenuSounds();

  const goBack = useCallback(() => {
    if (!parent) return;
    if (route.screen === 'career' && route.detail) goBackOr(parent);
    else window.location.hash = parent;
  }, [parent, route]);
  useActionHandler('back', goBack);

  // Ao trocar de tela, volta ao ponto de onde o jogador saiu ou começa do topo, com o foco no título
  // para leitores de tela e navegação por setas. Trocar de aba ou de filtro não mexe no foco.
  const place = placeOf(route);
  const previousPlace = useRef(place);
  useLayoutEffect(() => {
    if (previousPlace.current === place) return;
    previousPlace.current = place;
    const spot = spotToRestore();
    window.scrollTo(0, spot?.scroll ?? 0);
    const link = spot?.href && document.querySelector<HTMLElement>(`a[href="${CSS.escape(spot.href)}"]`);
    (link || document.querySelector('h1'))?.focus({ preventScroll: true });
  }, [place]);

  return (
    <PhotosProvider>
      <ArenaBackdrop isDimmed={route.screen !== 'home'} />
      <CurrentScreen route={route} />
      {preferences.showPrompts && <PromptBar canGoBack={parent !== null} hasTabs={route.screen === 'career'} />}
    </PhotosProvider>
  );
}
