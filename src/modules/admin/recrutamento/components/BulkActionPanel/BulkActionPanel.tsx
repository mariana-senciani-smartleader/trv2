import type { ReactNode } from 'react';
import { Icon } from '@smartleader/ui';
import styles from './BulkActionPanel.module.css';

/* Ação atômica do BulkActionPanel · genérica pra que diferentes consumers
   (vagas listing, modal de facilitadores, etc) possam plugar suas próprias
   ações em vez do panel ter callbacks rígidos onFreeze/onDelete. */
export interface BulkAction {
  id: string;
  label: string;
  icon?: ReactNode;
  /* `destructive` aplica visual vermelho (mesma vibe do `data-destructive`).
     Sem efeito além da cor · consumer decide se pede confirmação antes. */
  destructive?: boolean;
  /* Quando true · renderiza com separador antes (ex · ação delete fica
     visualmente isolada das outras). */
  separated?: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export interface BulkActionPanelProps {
  open: boolean;
  selectedCount: number;
  totalFiltered: number;
  /* Override do label do contador · default "Selecionados". Útil quando o
     contexto é diferente (ex · "Facilitadores selecionados"). */
  countLabel?: string;
  onCancel: () => void;
  onSelectAll: () => void;
  /* Array de ações · ordem do array = ordem visual. Cada item pode marcar
     `separated` pra adicionar um divider antes (típico em ações destrutivas). */
  actions: BulkAction[];
  /* Modo de posicionamento:
     · 'viewport' (default) · position: fixed no bottom da viewport · usado
       em listagens full-page (ex · RecrutamentoListView)
     · 'parent' · position: absolute no bottom do positioned ancestor mais
       próximo · usado dentro de modais. Requer `position: relative` no
       container pai. */
  positioning?: 'viewport' | 'parent';
}

export function BulkActionPanel({
  open,
  selectedCount,
  totalFiltered,
  countLabel = 'Selecionados',
  onCancel,
  onSelectAll,
  actions,
  positioning = 'viewport',
}: BulkActionPanelProps) {
  const allFilteredSelected = selectedCount >= totalFiltered && totalFiltered > 0;

  return (
    <div
      className={styles.viewport}
      data-open={open}
      data-positioning={positioning}
      aria-hidden={!open}
      role="region"
      aria-label="Ações em lote"
    >
      <div className={styles.panel}>
        <div className={styles.section}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onCancel}
            aria-label="Cancelar seleção"
            tabIndex={open ? 0 : -1}
          >
            <Icon name="x" size={20} />
          </button>
        </div>

        <div className={styles.section}>
          <span className={styles.selectionInfos}>
            <span>{countLabel}</span>
            <span className={styles.count}>{selectedCount}</span>
            <span className={styles.bullet}>•</span>
            <button
              type="button"
              className={styles.selectAllBtn}
              onClick={onSelectAll}
              disabled={allFilteredSelected}
              tabIndex={open ? 0 : -1}
            >
              Selecionar todos
              <span className={styles.count}>{totalFiltered}</span>
            </button>
          </span>
        </div>

        {actions.map((action) => (
          <div
            key={action.id}
            className={action.separated ? styles.deleteSection : styles.section}
          >
            <button
              type="button"
              className={styles.actionBtn}
              data-destructive={action.destructive ? 'true' : undefined}
              onClick={action.onClick}
              disabled={action.disabled}
              tabIndex={open ? 0 : -1}
            >
              {action.icon && (
                <span className={styles.actionIcon} aria-hidden="true">
                  {action.icon}
                </span>
              )}
              {action.label}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
