import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Checkbox,
  Notification,
  Pagination,
  Tooltip,
} from '@smartleader/ui';
import {
  ArrowDown,
  ArrowLeft,
  CirclePlus,
  Columns3,
  Download,
  Funnel,
  HelpCircle,
  ListFilter,
  Pencil,
  Search,
  SlidersHorizontal,
  Target,
  Trash2,
} from 'lucide-react';
import {
  MOCK_REPORTS,
  REPORTS_TOTAL_PAGES,
  REPORT_TYPES,
  type ReportRow,
} from '../logic/reports';
import ReportTypesList from '../components/ReportTypesList';
import ConfirmDeleteReportModal from '../components/modals/ConfirmDeleteReportModal';
import styles from '../styles/reports.module.css';

const TOAST_DURATION_MS = 3000;

interface ToastState {
  id: number;
  variant: 'success' | 'info';
  title: string;
  message?: string;
}

export default function OkrsReportsTab() {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [reports, setReports] = useState<ReportRow[]>(MOCK_REPORTS);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [deleteTargets, setDeleteTargets] = useState<ReportRow[] | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!toast) return;
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, [toast]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return reports;
    return reports.filter(r => r.name.toLowerCase().includes(term));
  }, [reports, search]);

  if (!selectedType) {
    return (
      <ReportTypesList
        onSelect={typeId => {
          setSelectedType(typeId);
          setSelectedIds(new Set());
          setSearch('');
          setPage(1);
        }}
      />
    );
  }

  const currentType = REPORT_TYPES.find(t => t.id === selectedType);
  const visibleIds = filtered.map(r => r.id);
  const allSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.has(id));
  const someSelected = selectedIds.size > 0 && !allSelected;
  const selectedRows = filtered.filter(r => selectedIds.has(r.id));
  const deletableRows = selectedRows.filter(r => !r.isPredefined);
  const canDelete = deletableRows.length > 0;
  const showSelectionBar = selectedIds.size > 0;

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(visibleIds));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const showToast = (title: string, message?: string) => {
    setToast({ id: Date.now(), variant: 'success', title, message });
  };

  const handleAddToPanel = () => {
    const count = selectedIds.size;
    setSelectedIds(new Set());
    showToast(
      count === 1 ? 'Relatório adicionado ao painel.' : `${count} relatórios adicionados ao painel.`,
    );
  };

  const handleDelete = () => {
    if (!deleteTargets) return;
    const ids = new Set(deleteTargets.map(r => r.id));
    setReports(prev => prev.filter(r => !ids.has(r.id)));
    setSelectedIds(prev => {
      const next = new Set(prev);
      ids.forEach(id => next.delete(id));
      return next;
    });
    showToast(
      deleteTargets.length === 1
        ? 'Relatório excluído com sucesso.'
        : `${deleteTargets.length} relatórios excluídos com sucesso.`,
    );
  };

  return (
    <div className={styles.shell}>
      <div className={styles.levelHeader}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => {
            setSelectedType(null);
            setSelectedIds(new Set());
          }}
        >
          <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
          Voltar
        </button>
        <div className={styles.levelHeaderRow}>
          <h2 className={styles.levelTitle}>
            <span className={styles.levelTitleIcon}>
              <Target size={14} strokeWidth={2} aria-hidden="true" />
            </span>
            {currentType?.label}
          </h2>
          <div className={styles.levelHeaderActions}>
            <Button
              variant="secondary"
              size="md"
              iconLeading={<ListFilter size={16} strokeWidth={2} />}
              disabled
            >
              Filtros
            </Button>
            <Button
              variant="secondary"
              size="md"
              iconLeading={<Funnel size={16} strokeWidth={2} />}
              disabled
            >
              Filtro Smart
            </Button>
          </div>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.toolbarSearchWrapper}>
          <Search size={16} className={styles.toolbarSearchIcon} aria-hidden="true" />
          <input
            type="search"
            className={styles.toolbarSearchInput}
            placeholder="Pesquisar relatório"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Button
          variant="secondary"
          size="md"
          iconLeading={<Columns3 size={16} strokeWidth={2} />}
          disabled
        >
          Colunas
        </Button>
        <button
          type="button"
          className={styles.toolbarIconBtn}
          aria-label="Opções de exibição"
          disabled
        >
          <SlidersHorizontal size={16} strokeWidth={2} />
        </button>
        <Button
          variant="secondary"
          size="md"
          iconLeading={<Download size={16} strokeWidth={2} />}
          disabled
        >
          Baixar Relatório
        </Button>
      </div>

      {showSelectionBar && (
        <div className={styles.selectionBar}>
          <span className={styles.selectionBarLabel}>
            {selectedIds.size} selecionado{selectedIds.size > 1 ? 's' : ''}
          </span>
          {canDelete ? (
            <button
              type="button"
              className={styles.selectionActionButton}
              onClick={() => setDeleteTargets(deletableRows)}
            >
              <Trash2 size={16} strokeWidth={2} />
              Excluir
            </button>
          ) : (
            <Tooltip
              text="Você selecionou um relatório pré-definido que não pode ser excluído."
              side="bottom"
            >
              <button
                type="button"
                className={styles.selectionActionButton}
                disabled
              >
                <Trash2 size={16} strokeWidth={2} />
                Excluir
              </button>
            </Tooltip>
          )}
          <button
            type="button"
            className={`${styles.selectionActionButton} ${styles.selectionActionButtonBrand}`}
            onClick={handleAddToPanel}
          >
            <CirclePlus size={16} strokeWidth={2} />
            Adicionar ao painel
          </button>
        </div>
      )}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead className={styles.tableThead}>
            <tr>
              <th className={styles.tableThCheckbox}>
                <Checkbox
                  size="sm"
                  checked={allSelected}
                  indeterminate={someSelected}
                  onChange={toggleAll}
                  aria-label="Selecionar todos os relatórios visíveis"
                />
              </th>
              <th className={styles.tableTh}>
                <span className={styles.tableThSortable}>
                  Relatórios
                  <ArrowDown size={12} strokeWidth={2} aria-hidden="true" />
                </span>
              </th>
              <th className={styles.tableTh}>Período</th>
              <th className={styles.tableTh}>Agrupado por</th>
              <th className={styles.tableTh}>Criado por</th>
              <th className={styles.tableTh}>Última atualização</th>
              <th className={`${styles.tableTh} ${styles.tableThActions}`}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className={styles.tableEmpty}>
                  Nenhum relatório encontrado.
                </td>
              </tr>
            )}
            {filtered.map(row => {
              const isChecked = selectedIds.has(row.id);
              return (
                <tr key={row.id} className={styles.tableTr}>
                  <td className={styles.tableTd}>
                    <Checkbox
                      size="sm"
                      checked={isChecked}
                      onChange={() => toggleRow(row.id)}
                      aria-label={`Selecionar ${row.name}`}
                    />
                  </td>
                  <td className={`${styles.tableTd} ${styles.tableTdPrimary}`}>{row.name}</td>
                  <td className={styles.tableTd}>{row.period}</td>
                  <td className={styles.tableTd}>{row.groupedBy}</td>
                  <td className={styles.tableTd}>
                    {row.isPredefined ? (
                      <span className={styles.predefinedBadge}>
                        Pré-definido
                        <Tooltip
                          text="Relatórios pré-definidos pelo sistema não podem ser excluídos."
                          supportingText="Eles servem como modelo base. Apenas relatórios que você criar poderão ser excluídos."
                          side="bottom"
                        >
                          <span className={styles.predefinedHelp} role="button" tabIndex={0}>
                            <HelpCircle size={14} strokeWidth={2} />
                          </span>
                        </Tooltip>
                      </span>
                    ) : (
                      row.createdBy
                    )}
                  </td>
                  <td className={styles.tableTd}>{row.updatedAt}</td>
                  <td className={styles.tableTd}>
                    <div className={styles.tableActions}>
                      <button
                        type="button"
                        className={styles.tableActionButton}
                        aria-label="Baixar relatório"
                      >
                        <Download size={16} strokeWidth={2} />
                      </button>
                      <button
                        type="button"
                        className={styles.tableActionButton}
                        aria-label="Editar relatório"
                      >
                        <Pencil size={16} strokeWidth={2} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        totalPages={REPORTS_TOTAL_PAGES}
        onPageChange={setPage}
        variant="default"
      />

      <ConfirmDeleteReportModal
        open={deleteTargets !== null}
        onClose={() => setDeleteTargets(null)}
        targets={deleteTargets ?? []}
        onConfirm={handleDelete}
      />

      {toast && (
        <div className={styles.toastWrap}>
          <Notification
            variant={toast.variant}
            title={toast.title}
            message={toast.message}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}
