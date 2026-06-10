import { useMemo } from 'react';
import { AvatarLabelGroup, Checkbox, Icon, Pagination, Tooltip } from '@smartleader/ui';
import type { Colaborador, Facilitador } from '../../../data/facilitadores-types';
import { Chip } from './Chip';
import { FACILITADOR_ETAPAS, getEtapaLabel } from '../../../data/facilitador-etapas';
import styles from './FacilitadorPickerModal.module.css';

export interface SelectedFacilitadoresTableProps {
  facilitadores: Facilitador[];
  getColaborador: (id: string) => Colaborador | undefined;
  /** id do facilitator focado em modo single. null quando bulk. */
  focusedId: string | null;
  onFocusRow: (id: string) => void;
  /** Ids selecionados via checkbox (bulk mode). */
  selectedIds: Set<string>;
  onToggleSelect: (id: string, next: boolean) => void;
  onSelectAllInPage: (next: boolean) => void;
  page: number;
  pageSize: number;
  onPageChange: (next: number) => void;
}

/* Tabela esquerda do stage 2 · lista facilitators selecionados em stage 1.
   · Row click (não no checkbox) · single focus · painel direito mostra detalhes
   · Checkbox click · bulk select · painel direito vira bulk mode
   · Status column · chips das etapas (até 2 visíveis + "+N" overflow) ou
     "Todas as etapas" badge quando todas selecionadas
   · Ações · 3-dot menu inline · Remover · simplificado V1 pra apenas Remover

   Linha focada (single mode) tem destaque visual. Linhas checkboxed tem
   highlight também. */
export function SelectedFacilitadoresTable({
  facilitadores,
  getColaborador,
  focusedId,
  onFocusRow,
  selectedIds,
  onToggleSelect,
  onSelectAllInPage,
  page,
  pageSize,
  onPageChange,
}: SelectedFacilitadoresTableProps) {
  const total = facilitadores.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, total);

  const pageItems = useMemo(
    () => facilitadores.slice((page - 1) * pageSize, page * pageSize),
    [facilitadores, page, pageSize],
  );

  const selectedInPageCount = pageItems.filter((f) =>
    selectedIds.has(f.colaboradorId),
  ).length;
  const allInPageSelected =
    pageItems.length > 0 && selectedInPageCount === pageItems.length;
  const someInPageSelected =
    selectedInPageCount > 0 && !allInPageSelected;

  return (
    <section className={styles.selectedTableSection} aria-label="Facilitadores selecionados">
      <div className={styles.selectedTableScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col" className={styles.thCheckbox}>
                <Checkbox
                  checked={allInPageSelected}
                  indeterminate={someInPageSelected}
                  onChange={(checked) => onSelectAllInPage(checked)}
                  aria-label="Selecionar todos da página"
                />
              </th>
              <th scope="col" className={styles.thColab}>
                <span className={styles.thLabel}>
                  Facilitador
                  <Icon name="arrows-down" size={14} aria-hidden="true" />
                </span>
              </th>
              <th scope="col" className={styles.thStatus}>
                <span className={styles.thLabel}>
                  Status
                  <Icon name="arrows-down" size={14} aria-hidden="true" />
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((f) => {
              const c = getColaborador(f.colaboradorId);
              if (!c) return null;
              const isFocused = focusedId === f.colaboradorId;
              const isSelected = selectedIds.has(f.colaboradorId);
              return (
                <tr
                  key={f.colaboradorId}
                  className={styles.selectedRow}
                  data-focused={isFocused || undefined}
                  data-selected={isSelected || undefined}
                  onClick={() => onFocusRow(f.colaboradorId)}
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={isSelected}
                      onChange={(checked) => onToggleSelect(f.colaboradorId, checked)}
                      aria-label={`Selecionar ${c.name}`}
                    />
                  </td>
                  <td>
                    <AvatarLabelGroup
                      size="sm"
                      initials={c.avatarInitials}
                      color={c.avatarColor}
                      title={c.name}
                      supportingText={c.role}
                    />
                  </td>
                  <td>
                    <EtapasStatusCell etapas={f.etapas} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <footer className={styles.tableFooter}>
        <Pagination
          variant="aligned-right"
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
          resultsLabel={`Resultados: ${rangeStart}-${rangeEnd} de ${total}`}
        />
      </footer>
    </section>
  );
}

/* Renderiza a coluna Status com chips · até 2 chips visíveis + "+N"
   pro restante. Hover no "+N" mostra tooltip com as etapas ocultas.
   Se TODAS as etapas estão selecionadas, mostra "Todas as etapas". */
function EtapasStatusCell({ etapas }: { etapas: string[] }) {
  if (etapas.length === 0) {
    return <span className={styles.statusEmpty}>Nenhuma etapa</span>;
  }
  if (etapas.length === FACILITADOR_ETAPAS.length) {
    return (
      <div className={styles.statusChips}>
        <Chip selected>Todas as etapas</Chip>
      </div>
    );
  }
  const visible = etapas.slice(0, 2);
  const hidden = etapas.slice(2);
  const overflow = hidden.length;
  /* Tooltip text · lista das etapas ocultas separadas por bullet. */
  const tooltipText = hidden.map((id) => getEtapaLabel(id)).join(' · ');
  return (
    <div className={styles.statusChips}>
      {visible.map((id) => (
        <Chip key={id} selected>
          {getEtapaLabel(id)}
        </Chip>
      ))}
      {overflow > 0 && (
        /* arrow + alignEnd · ancora a borda direita do tooltip à borda
           direita do chip · estende SÓ pra esquerda · evita clipping pelo
           overflow:hidden do modal panel + table card (chip fica perto do
           sidepanel à direita). */
        <Tooltip text={tooltipText} side="top" arrow arrowAlign="end">
          <span className={styles.overflowChipWrap}>
            <Chip selected>{`+${overflow}`}</Chip>
          </span>
        </Tooltip>
      )}
    </div>
  );
}
