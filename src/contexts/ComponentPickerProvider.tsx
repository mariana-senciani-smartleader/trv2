import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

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

  /* Atalho `Alt+C` · a única entrada que sobrevive a uma modal aberta.

     O gatilho visual mora no `leftAction` do TopMenu, que é componente do
     `@smartleader/ui`. O backdrop de qualquer modal se pinta por cima dele
     (`elementFromPoint` sobre o botão devolve o overlay da modal), e levantar o
     z-index exigiria mexer no CSS do pacote · proibido pelo invariante 12. O
     teclado não disputa empilhamento: o listener em `capture` no document roda
     antes de qualquer handler da modal, inclusive do focus trap.

     `event.code` em vez de `event.key` pra não depender de layout, e sem
     ctrl/meta pra não colidir com atalho do browser (Ctrl+Shift+C é o inspetor
     do Chrome). */
  useEffect(() => {
    if (!import.meta.env.DEV) return;

    const handleKey = (event: KeyboardEvent) => {
      /* `code` cobre o teclado fisico em qualquer layout; `key` cobre evento
         sintetico e layout que devolve outra letra com Alt (ABNT2 manda 'c'
         mesmo, mas nem todo teclado). Um dos dois basta. */
      const isC = event.code === 'KeyC' || event.key.toLowerCase() === 'c';
      if (!isC) return;
      if (!event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      setActive((v) => !v);
    };

    document.addEventListener('keydown', handleKey, true);
    return () => document.removeEventListener('keydown', handleKey, true);
  }, []);

  const value = useMemo(() => ({ active, toggle, stop }), [active, toggle, stop]);

  return (
    <ComponentPickerContext.Provider value={value}>{children}</ComponentPickerContext.Provider>
  );
}
