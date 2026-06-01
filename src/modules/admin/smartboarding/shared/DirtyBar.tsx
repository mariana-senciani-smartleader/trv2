import { Button } from '@smartleader/ui';
import { AlertCircle } from 'lucide-react';
import { useSmartboarding } from '../useSmartboarding';
import styles from './DirtyBar.module.css';

export function DirtyBar() {
  const { isDirty, save, discard } = useSmartboarding();
  if (!isDirty) return null;
  return (
    <div className={styles.bar} role="status" aria-live="polite">
      <div className={styles.label}>
        <span className={styles.icon} aria-hidden="true">
          <AlertCircle size={16} strokeWidth={2.2} />
        </span>
        Alterações não salvas
      </div>
      <div className={styles.actions}>
        <Button variant="tertiary" size="sm" onClick={discard}>
          Descartar
        </Button>
        <Button variant="primary" size="sm" onClick={save}>
          Salvar alterações
        </Button>
      </div>
    </div>
  );
}
