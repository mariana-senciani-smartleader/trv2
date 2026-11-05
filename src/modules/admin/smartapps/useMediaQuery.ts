import { useSyncExternalStore } from 'react';

/* Media query reativa sem setState em efeito · useSyncExternalStore assina o
   matchMedia e lê o valor atual (false fora do browser). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
