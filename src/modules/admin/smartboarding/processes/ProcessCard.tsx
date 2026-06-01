import { Trash2 } from 'lucide-react';
import type { OnboardingProcess } from '../../../shared/onboarding/types';
import { useSmartboarding } from '../useSmartboarding';
import styles from './ProcessCard.module.css';

interface ProcessCardProps {
  process: OnboardingProcess;
  onEdit: () => void;
}

function rolesLabel(roles: string[]): string {
  if (roles.length === 0) return 'sem roles';
  if (roles.includes('*')) return 'todos';
  return roles.join(', ');
}

export function ProcessCard({ process, onEdit }: ProcessCardProps) {
  const { updateProcess, deleteProcess } = useSmartboarding();

  function handleDelete() {
    const ok = window.confirm(`Remover o processo "${process.name}"?`);
    if (ok) deleteProcess(process.id);
  }

  function handleToggle() {
    updateProcess(process.id, { enabled: !process.enabled });
  }

  return (
    <li className={styles.card}>
      <button
        type="button"
        className={styles.body}
        onClick={onEdit}
        aria-label={`Editar ${process.name}`}
      >
        <div className={styles.header}>
          <h4 className={styles.name}>{process.name}</h4>
          <span
            className={styles.statusBadge}
            data-on={process.enabled}
          >
            <span className={styles.statusDot} aria-hidden="true" />
            {process.enabled ? 'ativo' : 'desativado'}
          </span>
        </div>
        {process.description && (
          <p className={styles.description}>{process.description}</p>
        )}
        <div className={styles.metaRow}>
          <span className={styles.metaPill}>
            Roles · {rolesLabel(process.assignedRoles)}
          </span>
          <span className={styles.metaPill}>
            {process.itemIds.length} {process.itemIds.length === 1 ? 'item' : 'items'}
          </span>
        </div>
      </button>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.toggleBtn}
          onClick={handleToggle}
          aria-label={
            process.enabled ? 'Desativar processo' : 'Ativar processo'
          }
          data-on={process.enabled}
          role="switch"
          aria-checked={process.enabled}
        >
          <span className={styles.toggleThumb} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
          onClick={handleDelete}
          aria-label={`Excluir ${process.name}`}
          title="Excluir"
        >
          <Trash2 size={14} strokeWidth={2.2} />
        </button>
      </div>
    </li>
  );
}
