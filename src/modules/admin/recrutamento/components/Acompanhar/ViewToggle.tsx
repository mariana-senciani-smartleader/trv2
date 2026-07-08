import { Icon } from '@smartleader/ui';
import styles from './ViewToggle.module.css';

export type CandidateViewMode = 'list' | 'kanban';

export interface ViewToggleProps {
  value: CandidateViewMode;
  onChange?: (value: CandidateViewMode) => void;
  /** Kanban fica desabilitado nesta fase (construído depois). Default true. */
  kanbanDisabled?: boolean;
}

/* Toggle lista/kanban do header de "Acompanhar vaga" (Figma 148-21315). Dois
   botões de ícone · lista ativa, kanban desabilitado nesta fase. */
export function ViewToggle({ value, onChange, kanbanDisabled = true }: ViewToggleProps) {
  return (
    <div className={styles.group} role="group" aria-label="Alternar visualização">
      <button
        type="button"
        className={styles.btn}
        data-active={value === 'list' || undefined}
        aria-pressed={value === 'list'}
        aria-label="Visão em lista"
        onClick={() => onChange?.('list')}
      >
        <Icon name="list" size={20} />
      </button>
      <button
        type="button"
        className={styles.btn}
        data-active={value === 'kanban' || undefined}
        aria-pressed={value === 'kanban'}
        aria-label="Visão em kanban"
        disabled={kanbanDisabled}
        title={kanbanDisabled ? 'Visão Kanban em breve' : undefined}
        onClick={() => onChange?.('kanban')}
      >
        <Icon name="grid-01" size={20} />
      </button>
    </div>
  );
}
