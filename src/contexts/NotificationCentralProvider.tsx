import { useCallback, useState, type ReactNode } from 'react';
import { NotificationCentralContext } from './NotificationCentralContext';

/**
 * Estado aberto/fechado do modal de Central de Notificação · controlado por
 * quem chama `open()`. Enquanto não há ponto de entrada definitivo, a abertura
 * é manual por um botão de teste no módulo Início (AdminInicio), atrás do modo
 * dev · por isso o modal não abre sozinho ao entrar no admin.
 *
 * NOTA · a abertura automática ao ativar o perfil admin foi desligada. Para
 * restaurar, reintroduzir o efeito que chamava `open()` quando `currentProfile`
 * passa a 'admin' (ver histórico git). Fechar ao sair do admin segue derivado
 * no consumo (open && admin).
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
