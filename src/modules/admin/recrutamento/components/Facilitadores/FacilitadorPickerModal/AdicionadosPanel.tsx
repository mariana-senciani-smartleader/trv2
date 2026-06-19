import { Avatar, Checkbox, Icon } from '@smartleader/ui';
import type { Colaborador, Facilitador } from '../../../data/facilitadores-types';
import styles from './FacilitadorPickerModal.module.css';

export interface AdicionadosPanelProps {
  /** Facilitadores adicionados · vem do NovaVagaState. */
  facilitadores: Facilitador[];
  /** Resolver id → Colaborador (busca no MOCK_COLABORADORES). */
  getColaborador: (id: string) => Colaborador | undefined;
  /** Set de ids selecionados pra ação em lote. */
  selectedIds: Set<string>;
  onToggleSelect: (id: string, next: boolean) => void;
  onSelectAll: (next: boolean) => void;
  onRemove: (ids: string[]) => void;
}

/* Painel direito do modal · 2 estados:
   · Empty · ícone user-plus + texto motivacional
   · Populado · header "Adicionados N" + checkbox "Selecionar todos" + lista
     de cards (avatar+name+role+trash + chips de etapas) + footer "Remover todos"

   Bulk action panel é renderizado pelo orquestrador (Modal) quando há
   seleção · esse component só dispara onToggleSelect/onSelectAll. */
export function AdicionadosPanel({
  facilitadores,
  getColaborador,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onRemove,
}: AdicionadosPanelProps) {
  const total = facilitadores.length;
  const allSelected = total > 0 && selectedIds.size === total;
  const someSelected = selectedIds.size > 0 && !allSelected;

  if (total === 0) {
    return (
      <aside className={styles.adicionadosPanel} aria-label="Facilitadores adicionados">
        <header className={styles.adicionadosHeader}>
          <span className={styles.adicionadosTitle}>Adicionados</span>
          <span className={styles.adicionadosCount}>0</span>
        </header>
        <div className={styles.adicionadosEmpty}>
          <span className={styles.adicionadosEmptyIcon} aria-hidden="true">
            <Icon name="user-plus-02" size={20} />
          </span>
          <p className={styles.adicionadosEmptyTitle}>Nenhum facilitador adicionado</p>
          <p className={styles.adicionadosEmptySub}>
            Selecione colaboradores na lista ao lado para adicioná-los como
            facilitadores
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside className={styles.adicionadosPanel} aria-label="Facilitadores adicionados">
      <header className={styles.adicionadosHeader}>
        <span className={styles.adicionadosTitle}>Adicionados</span>
        <span className={styles.adicionadosCount}>{total}</span>
      </header>

      <div className={styles.adicionadosSelectAll}>
        <Checkbox
          checked={allSelected}
          indeterminate={someSelected}
          onChange={(checked) => onSelectAll(checked)}
        >
          Selecionar todos
        </Checkbox>
      </div>

      <ul className={styles.adicionadosList} role="list">
        {facilitadores.map((f) => {
          const c = getColaborador(f.colaboradorId);
          if (!c) return null;
          const isSelected = selectedIds.has(f.colaboradorId);
          return (
            <li key={f.colaboradorId} className={styles.facilitadorCard}>
              <Checkbox
                checked={isSelected}
                onChange={(checked) => onToggleSelect(f.colaboradorId, checked)}
                aria-label={`Selecionar ${c.name}`}
              />
              <Avatar
                size="sm"
                initials={c.avatarInitials}
                color={c.avatarColor}
              />
              <div className={styles.facilitadorInfo}>
                <span className={styles.facilitadorName}>{c.name}</span>
                <span className={styles.facilitadorRole}>{c.role}</span>
                {/* Etapas NÃO aparecem no stage 1 · são definidas no stage 2.
                   Mantemos só avatar + name + role aqui. */}
              </div>
              <button
                type="button"
                className={styles.facilitadorRemoveBtn}
                onClick={() => onRemove([f.colaboradorId])}
                aria-label={`Remover ${c.name}`}
              >
                <Icon name="trash-01" size={16} />
              </button>
            </li>
          );
        })}
      </ul>

      <footer className={styles.adicionadosFooter}>
        <button
          type="button"
          className={styles.removerTodosBtn}
          onClick={() => onRemove(facilitadores.map((f) => f.colaboradorId))}
        >
          <Icon name="trash-01" size={16} />
          Remover todos
        </button>
      </footer>
    </aside>
  );
}
