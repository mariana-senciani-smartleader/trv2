import { AvatarLabelGroup, Checkbox, Icon, Input, Pagination } from '@smartleader/ui';
import type { Colaborador } from '../../../data/facilitadores-types';
import styles from './FacilitadorPickerModal.module.css';

export interface ColaboradoresTableProps {
  /** Lista total filtrada (pós search + filters). */
  filtered: Colaborador[];
  /** Lista da página atual (slice de 10 sobre filtered). */
  pageItems: Colaborador[];
  /** Ids já adicionados como facilitadores · linha fica disabled+grey. */
  alreadyAddedIds: Set<string>;
  /** Ids selecionados pra bulk-add. */
  selectedIds: Set<string>;
  onToggleSelect: (id: string, next: boolean) => void;
  onSelectAllInPage: (next: boolean) => void;
  onAddOne: (id: string) => void;
  /** Search query controlado pelo orquestrador. */
  search: string;
  onSearchChange: (q: string) => void;
  /** Paginação. */
  page: number;
  pageSize: number;
  onPageChange: (next: number) => void;
}

/* Tabela central do modal · pattern espelha JobsTable (table HTML + checkbox
   sml-ui + AvatarLabelGroup).

   Header tem checkbox "select all" da página + título + sortable indicator
   (visual only · sort não implementado nesse phase).

   Cada row · checkbox + AvatarLabelGroup (name + role) + Unidade + ícone
   "+" pra adicionar individual. Rows already-added ficam disabled e cinza
   pra indicar que já são facilitadores · click no "+" continua disabled. */
export function ColaboradoresTable({
  filtered,
  pageItems,
  alreadyAddedIds,
  selectedIds,
  onToggleSelect,
  onSelectAllInPage,
  onAddOne,
  search,
  onSearchChange,
  page,
  pageSize,
  onPageChange,
}: ColaboradoresTableProps) {
  /* Página: seleção do header refletindo os items VISÍVEIS na página
     (excluindo já-adicionados que não podem ser selecionados). */
  const selectableInPage = pageItems.filter(
    (c) => !alreadyAddedIds.has(c.id),
  );
  const selectedInPageCount = selectableInPage.filter((c) =>
    selectedIds.has(c.id),
  ).length;
  const allInPageSelected =
    selectableInPage.length > 0 &&
    selectedInPageCount === selectableInPage.length;
  const someInPageSelected =
    selectedInPageCount > 0 && !allInPageSelected;

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, total);

  return (
    <section className={styles.tableSection} aria-label="Lista de colaboradores">
      <header className={styles.tableHeader}>
        <div className={styles.tableCount}>
          <span className={styles.tableCountValue}>{total}</span>
          <span className={styles.tableCountLabel}>
            {total === 1 ? 'Colaborador encontrado' : 'Colaboradores encontrados'}
          </span>
        </div>
        <div className={styles.tableSearchWrap}>
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Pesquisar colaborador..."
            iconLeading={<Icon name="search-lg" size={16} />}
            aria-label="Pesquisar colaborador"
          />
        </div>
      </header>

      <div className={styles.tableScroll}>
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
                  Colaboradores
                  <Icon name="arrows-down" size={14} aria-hidden="true" />
                </span>
              </th>
              <th scope="col" className={styles.thUnidade}>
                Unidade
              </th>
              <th scope="col" className={styles.thAcoes}>
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {pageItems.length === 0 && (
              <tr>
                <td colSpan={4} className={styles.tableEmpty}>
                  Nenhum colaborador encontrado.
                </td>
              </tr>
            )}
            {pageItems.map((c) => {
              const isAdded = alreadyAddedIds.has(c.id);
              const isSelected = selectedIds.has(c.id);
              return (
                <tr
                  key={c.id}
                  className={styles.tableRow}
                  data-added={isAdded || undefined}
                >
                  <td>
                    {/* Checkbox oculto pra rows already-added · só fica
                       visualmente coerente · não dá pra bulk-selecionar
                       facilitador que já está adicionado. */}
                    {!isAdded && (
                      <Checkbox
                        checked={isSelected}
                        onChange={(checked) => onToggleSelect(c.id, checked)}
                        aria-label={`Selecionar ${c.name}`}
                      />
                    )}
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
                  <td className={styles.tdUnidade}>{c.unidade}</td>
                  <td>
                    {isAdded ? (
                      <span
                        className={styles.alreadyAddedBadge}
                        aria-label={`${c.name} já foi adicionado`}
                      >
                        <Icon name="check-circle" size={14} />
                        Já adicionado
                      </span>
                    ) : (
                      <button
                        type="button"
                        className={styles.rowAddBtn}
                        onClick={() => onAddOne(c.id)}
                        aria-label={`Adicionar ${c.name}`}
                      >
                        <Icon name="user-plus-02" size={16} />
                      </button>
                    )}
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
