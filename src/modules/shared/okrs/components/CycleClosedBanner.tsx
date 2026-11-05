import { Alert, Button } from '@smartleader/ui';
import styles from '../styles/metas.module.css';

interface CycleClosedBannerProps {
  onReopen: () => void;
  /** Reabrir é exclusivo do Admin · oculta o botão pra Líder/Colaborador. */
  canReopen?: boolean;
}

export default function CycleClosedBanner({ onReopen, canReopen = true }: CycleClosedBannerProps) {
  return (
    <div className={styles.cycleClosedBanner}>
      <Alert
        size="full-width"
        color="warning"
        title="Esse ciclo está encerrado"
        actions={
          canReopen ? (
            <Button variant="primary" size="sm" onClick={onReopen}>
              Reabrir
            </Button>
          ) : undefined
        }
      />
    </div>
  );
}
