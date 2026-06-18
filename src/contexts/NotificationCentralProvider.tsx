import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useProfile } from '../hooks/useProfile';
import { NotificationCentralContext } from './NotificationCentralContext';

/**
 * Abre o modal de Central de Notificação sempre que o perfil admin é ativado ·
 * tanto no load inicial já no admin quanto ao trocar de perfil para admin. Sem
 * persistência: sair e reentrar no admin reabre o modal. Espelha o padrão do
 * NewsPopProvider, mas gateado em `currentProfile === 'admin'`.
 */
export function NotificationCentralProvider({ children }: { children: ReactNode }) {
  const { currentProfile } = useProfile();
  const [isOpen, setIsOpen] = useState(() => currentProfile === 'admin');
  const prevProfile = useRef(currentProfile);

  useEffect(() => {
    const was = prevProfile.current;
    prevProfile.current = currentProfile;
    if (currentProfile === 'admin' && was !== 'admin') {
      /* Deferido via timer (não-síncrono no corpo do effect) · evita cascading
         render e satisfaz react-hooks/set-state-in-effect, igual ao NewsPopProvider.
         Fechar ao sair do admin é derivado no consumo (open && admin), não aqui. */
      const timer = window.setTimeout(() => setIsOpen(true), 0);
      return () => window.clearTimeout(timer);
    }
  }, [currentProfile]);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <NotificationCentralContext.Provider value={{ isOpen, open, close }}>
      {children}
    </NotificationCentralContext.Provider>
  );
}
