import { CalendarDays, RefreshCw } from 'lucide-react';
import styles from './AgendaEmptyState.module.css';

interface AgendaEmptyStateProps {
  onSync: () => void;
}

export default function AgendaEmptyState({ onSync }: AgendaEmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.illustration}>
        <div className={styles.illustrationCircle} />
        <CalendarDays size={48} strokeWidth={1.4} className={styles.calendarIcon} />
        <div className={`${styles.dot} ${styles.dot1}`} />
        <div className={`${styles.dot} ${styles.dot2}`} />
        <div className={`${styles.dot} ${styles.dot3}`} />
      </div>

      <div className={styles.textContent}>
        <h3 className={styles.title}>Sua agenda ainda não está conectada</h3>
        <p className={styles.subtitle}>
          Conecte sua agenda para visualizar seus compromissos, reuniões e eventos diretamente aqui.
        </p>
      </div>

      <button className={styles.syncButton} onClick={onSync} type="button">
        <RefreshCw size={16} strokeWidth={2} />
        Sincronizar agora
      </button>
    </div>
  );
}
