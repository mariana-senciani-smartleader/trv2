import { Lock } from 'lucide-react';
import styles from '../styles/metas.module.css';

interface CycleClosedBannerProps {
  onReopen: () => void;
  /** Reabrir é exclusivo do Admin · oculta o botão pra Líder/Colaborador. */
  canReopen?: boolean;
}

export default function CycleClosedBanner({ onReopen, canReopen = true }: CycleClosedBannerProps) {
  return (
    <div className={styles.cycleClosedBanner} role="status">
      <div className={styles.cycleClosedBannerInfo}>
        <Lock
          className={styles.cycleClosedBannerIcon}
          aria-hidden="true"
          strokeWidth={2.5}
        />
        <span>Esse ciclo está encerrado</span>
      </div>
      {canReopen && (
        <button
          type="button"
          className={styles.cycleClosedBannerButton}
          onClick={onReopen}
        >
          Reabrir
        </button>
      )}
    </div>
  );
}
