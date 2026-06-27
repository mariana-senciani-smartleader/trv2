import { useCallback, useState, type ReactNode } from 'react';
import { NotificationCentralContext } from './NotificationCentralContext';

/**
 * Estado do modal de Central de Notificação. Abertura manual via `open()` ·
 * disparada hoje por um botão de teste no módulo Início (AdminInicio).
 *
 * NOTA · a abertura automática ao ativar o perfil admin foi desligada para
 * facilitar os testes. Para restaurar, reintroduzir o efeito que chamava
 * `open()` quando `currentProfile` passa a 'admin' (ver histórico git).
 * Fechar ao sair do admin segue derivado no consumo (open && admin).
 */
export function NotificationCentralProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <NotificationCentralContext.Provider value={{ isOpen, open, close }}>
      {children}
    </NotificationCentralContext.Provider>
  );
}
