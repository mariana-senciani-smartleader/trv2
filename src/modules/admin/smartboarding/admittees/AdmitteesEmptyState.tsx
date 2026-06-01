import { UserPlus } from 'lucide-react';
import styles from './AdmitteesEmptyState.module.css';

interface AdmitteesEmptyStateProps {
  onInvite: () => void;
}

/* Empty state padrão Nutshell (ref · AgendaEmptyState · patterns/empty-state.md):
   ilustração com ícone em círculo pulsante + dots flutuantes + título +
   subtítulo + CTA primário. */
export function AdmitteesEmptyState({ onInvite }: AdmitteesEmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.illustration}>
        <div className={styles.illustrationCircle} />
        <UserPlus size={48} strokeWidth={1.4} className={styles.icon} />
        <div className={`${styles.dot} ${styles.dot1}`} />
        <div className={`${styles.dot} ${styles.dot2}`} />
        <div className={`${styles.dot} ${styles.dot3}`} />
      </div>

      <div className={styles.textContent}>
        <h3 className={styles.title}>Ninguém convidado ainda</h3>
        <p className={styles.subtitle}>
          Convide a primeira pessoa e acompanhe o andamento da admissão dela
          por aqui.
        </p>
      </div>

      <button className={styles.ctaButton} onClick={onInvite} type="button">
        <UserPlus size={16} strokeWidth={2} />
        Convidar pessoa
      </button>
    </div>
  );
}
