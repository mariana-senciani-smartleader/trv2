import { useCallback, useState, type ReactNode } from 'react';
import { NotificationCentralContext } from './NotificationCentralContext';

/**
 * Estado aberto/fechado do modal de Central de Notificação · controlado por
 * quem chama `open()`. Enquanto não há ponto de entrada definitivo, o acesso
 * fica atrás do modo dev (botão na DevFloatingBar), por isso o modal não abre
 * sozinho ao entrar no admin.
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
