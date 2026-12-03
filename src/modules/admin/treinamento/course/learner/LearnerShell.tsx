import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from '@smartleader/ui';
import styles from './LearnerShell.module.css';

interface LearnerShellProps {
  ariaLabel: string;
  /** Texto do botão de fechar (também é o rótulo acessível). */
  closeLabel: string;
  onClose: () => void;
  /** Muda quando a tela troca (página do curso ↔ atividade) · a rolagem volta ao topo. */
  viewKey: string;
  sidebar: ReactNode;
  children: ReactNode;
}

/**
 * Tela cheia do curso · sem a barra "Smartleader" do shell de detalhe do DS:
 * dentro do curso só fica um X discreto no canto pra voltar ao catálogo.
 * Fecha por Escape e trava a rolagem da página de trás.
 */
export function LearnerShell({ ariaLabel, closeLabel, onClose, viewKey, sidebar, children }: LearnerShellProps) {
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    shellRef.current?.scrollTo({ top: 0 });
  }, [viewKey]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div ref={shellRef} className={styles.shell} role="dialog" aria-modal="true" aria-label={ariaLabel}>
      <button type="button" className={styles.close} onClick={onClose} aria-label={closeLabel} title={closeLabel}>
        <Icon name="x-close" size={20} />
      </button>
      <div className={styles.layout}>
        <div className={styles.main}>{children}</div>
        <aside className={styles.sidebar}>{sidebar}</aside>
      </div>
    </div>
  );
}
