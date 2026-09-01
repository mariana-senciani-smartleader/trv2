import { useCallback, useMemo, useState, type ReactNode } from 'react';

import { ComponentPickerContext } from './ComponentPickerContext';

/* Seletor de componente · afordância de desenvolvimento.

   Só existe em dev: a localização vem do `_debugStack` do fiber, que o React
   não popula em build de produção. O provider fica sempre montado pra não
   ramificar a árvore, mas `toggle` é inerte fora do dev. */
export function ComponentPickerProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);

  const toggle = useCallback(() => {
    if (!import.meta.env.DEV) return;
    setActive((v) => !v);
  }, []);

  const stop = useCallback(() => setActive(false), []);

  const value = useMemo(() => ({ active, toggle, stop }), [active, toggle, stop]);

  return (
    <ComponentPickerContext.Provider value={value}>{children}</ComponentPickerContext.Provider>
  );
}
