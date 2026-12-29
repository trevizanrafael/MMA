import { useCallback, useEffect, useState } from 'react';
import type { Catalog } from '../../domain/world/catalog';
import { catalogProvider } from './catalogProvider';

type CatalogState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; catalog: Catalog };

export function useCatalog() {
  const [state, setState] = useState<CatalogState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    catalogProvider.load().then(
      (catalog) => active && setState({ status: 'ready', catalog }),
      () => active && setState({ status: 'error' }),
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  }, []);
  return { state, retry };
}
