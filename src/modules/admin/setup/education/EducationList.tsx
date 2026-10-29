import { useMemo, useState } from 'react';
import {
  Button,
  ContentContainer,
  EmptyState,
  Icon,
  ModuleHeader,
  Notification,
  Pagination,
  SegmentedControl,
  Table,
  TableCardHeader,
  Tooltip,
  type TableColumn,
} from '@smartleader/ui';
import { BulkActionPanel, type BulkAction } from '../../recrutamento/components/BulkActionPanel/BulkActionPanel';
import { ArchiveEducationModal } from './components/ArchiveEducationModal';
import { EducationFormModal } from './components/EducationFormModal';
import { EDUCATION_SEED } from './data/seed';
import {
  PAGE_SIZE,
  archiveEducations,
  countByStatus,
  createEducation,
  filterEducations,
  pageContaining,
  rangeLabel,
  renameEducation,
  sortEducations,
  unarchiveEducations,
} from './rules/education';
import type { Education, EducationStatus, SortDirection } from './types';
import styles from './EducationList.module.css';

interface FormState {
  key: number;
  education: Education | null;
}

interface ArchiveState {
  open: boolean;
  targets: Education[];
}

/** Tempo do aviso na tela. */
const TOAST_DURATION = 5000;
/** Duração da saída do aviso · igual à animação `toastOut` do CSS. */
const TOAST_EXIT = 200;

interface SavedToast {
  id: number;
  message: string;
  /** Saindo · fica no DOM até a animação de saída terminar. */
  closing: boolean;
}

let toastSeq = 0;

function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : `${count} ${many}`;
}

function formatDate(iso: string | null): string {
  return iso ? new Date(iso).toLocaleDateString('pt-BR') : '-';
}

/**
 * Setup > Escolaridade · lista paginada (10 por página) com busca, filtro de
 * ativas e arquivadas, criar e editar em modal, arquivar e desarquivar por
 * linha ou em massa. Estado local: recarregar a página volta ao seed.
 */
export default function EducationList() {
  const [educations, setEducations] = useState<Education[]>(EDUCATION_SEED);
  const [status, setStatus] = useState<EducationStatus>('active');
  const [query, setQuery] = useState('');
  /* `null` = ordem de cadastro, a padrão do Setup. */
  const [sortDirection, setSortDirection] = useState<SortDirection | null>(null);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [form, setForm] = useState<FormState | null>(null);
  const [archive, setArchive] = useState<ArchiveState>({ open: false, targets: [] });
  const [toast, setToast] = useState<SavedToast | null>(null);

  /* Só mexe no aviso que pediu · um aviso novo no meio da saída não é apagado. */
  const closeToast = (id: number) => {
    setToast((current) => (current?.id === id ? { ...current, closing: true } : current));
    window.setTimeout(() => setToast((current) => (current?.id === id ? null : current)), TOAST_EXIT);
  };

  const showToast = (message: string) => {
    toastSeq += 1;
    const id = toastSeq;
    setToast({ id, message, closing: false });
    window.setTimeout(() => closeToast(id), TOAST_DURATION);
  };

  const counts = useMemo(() => countByStatus(educations), [educations]);
  const visible = useMemo(
    () => sortEducations(filterEducations(educations, status, query), sortDirection),
    [educations, status, query, sortDirection],
  );
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageRows = visible.slice(firstIndex, firstIndex + PAGE_SIZE);
  const isArchivedView = status === 'archived';
  const searching = query.trim() !== '';

  /* A seleção vale só pro recorte que o admin está vendo · trocar o recorte zera. */
  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
    setSelectedIds([]);
  };
  const changeStatus = (value: EducationStatus) => {
    setStatus(value);
    setPage(1);
    setSelectedIds([]);
  };

  /* `key` positivo = modal aberto; ao fechar ele vira negativo, o modal segue
     montado pra animar a saída, e a próxima abertura remonta o campo do zero. */
  const openForm = (education: Education | null) =>
    setForm((current) => ({ key: Math.abs(current?.key ?? 0) + 1, education }));
  const closeForm = () => setForm((current) => (current ? { ...current, key: -Math.abs(current.key) } : null));

  const saveForm = (name: string) => {
    const editing = form?.education ?? null;
    if (editing) {
      setEducations(renameEducation(educations, editing.id, name));
      showToast('Escolaridade atualizada.');
    } else {
      /* A nova nasce ativa · leva o admin até a página onde ela caiu, mesmo que
         ele estivesse vendo as arquivadas ou com uma busca aberta. */
      const id = `edu-${Date.now()}`;
      const next = createEducation(educations, id, name);
      setEducations(next);
      setStatus('active');
      setQuery('');
      setSelectedIds([]);
      setPage(pageContaining(sortEducations(filterEducations(next, 'active', ''), sortDirection), id));
      showToast('Escolaridade criada.');
    }
    closeForm();
  };

  const askArchive = (targets: Education[]) => setArchive({ open: true, targets });
  const cancelArchive = () => setArchive((current) => ({ ...current, open: false }));
  const confirmArchive = () => {
    const ids = archive.targets.map((education) => education.id);
    setEducations(archiveEducations(educations, ids, new Date().toISOString()));
    setSelectedIds([]);
    cancelArchive();
    showToast(plural(ids.length, 'Escolaridade arquivada.', 'escolaridades arquivadas.'));
  };

  const unarchive = (ids: string[]) => {
    setEducations(unarchiveEducations(educations, ids));
    setSelectedIds([]);
    showToast(plural(ids.length, 'Escolaridade desarquivada.', 'escolaridades desarquivadas.'));
  };

  const selectedRows = educations.filter((education) => selectedIds.includes(education.id));
  const bulkActions: BulkAction[] = isArchivedView
    ? [
        {
          id: 'unarchive',
          label: 'Desarquivar',
          /* `duo` = seta curva de desfazer do Untitled · o `single` vira uma seta reta do Lucide. */
          icon: <Icon name="reverse-left" variant="duo" size={20} />,
          onClick: () => unarchive(selectedIds),
        },
      ]
    : [
        {
          id: 'archive',
          label: 'Arquivar',
          icon: <Icon name="archive" size={20} />,
          onClick: () => askArchive(selectedRows),
        },
      ];

  const columns: TableColumn<Education>[] = [
    {
      key: 'name',
      header: 'Nome da escolaridade',
      sortable: true,
      wrap: true,
      render: (row) => <span className={styles.name}>{row.name}</span>,
    },
    ...(isArchivedView
      ? [
          {
            key: 'archivedAt',
            header: 'Arquivada em',
            width: 160,
            render: (row: Education) => <span className={styles.date}>{formatDate(row.archivedAt)}</span>,
          },
        ]
      : []),
    {
      key: 'actions',
      header: 'Ações',
      align: 'center',
      width: 120,
      render: (row) =>
        isArchivedView ? (
          <Tooltip text="Desarquivar">
            <Button variant="tertiary" size="sm" iconOnly aria-label={`Desarquivar ${row.name}`} onClick={() => unarchive([row.id])}>
              <Icon name="reverse-left" variant="duo" size={16} />
            </Button>
          </Tooltip>
        ) : (
          <span className={styles.rowActions}>
            <Tooltip text="Editar">
              <Button variant="tertiary" size="sm" iconOnly aria-label={`Editar ${row.name}`} onClick={() => openForm(row)}>
                <Icon name="edit-02" size={16} />
              </Button>
            </Tooltip>
            <Tooltip text="Arquivar">
              <Button variant="tertiary" size="sm" iconOnly aria-label={`Arquivar ${row.name}`} onClick={() => askArchive([row])}>
                <Icon name="archive" size={16} />
              </Button>
            </Tooltip>
          </span>
        ),
    },
  ];

  const emptyState = searching ? (
    <EmptyState
      icon={<Icon name="file-search-02" size={24} />}
      title="Nenhuma escolaridade encontrada"
      subtitle="Nenhuma escolaridade tem esse termo no nome. Ajuste a busca ou limpe para ver todas."
      action={{ label: 'Limpar busca', onClick: () => changeQuery('') }}
    />
  ) : isArchivedView ? (
    <EmptyState
      icon={<Icon name="archive" size={24} />}
      title="Nenhuma escolaridade arquivada"
      subtitle="As escolaridades que você arquivar aparecem aqui e podem ser desarquivadas a qualquer momento."
    />
  ) : (
    <EmptyState
      icon={<Icon name="graduation-hat-01" size={24} />}
      title="Nenhuma escolaridade ativa"
      subtitle="Crie uma escolaridade para ela aparecer nas opções do perfil do colaborador e das vagas."
      action={{ label: 'Nova escolaridade', onClick: () => openForm(null) }}
    />
  );

  return (
    <>
      <ModuleHeader
        title="Escolaridade"
        subtitle="Níveis de escolaridade disponíveis no perfil do colaborador e nas vagas."
        searchPlaceholder="Buscar escolaridade"
        searchValue={query}
        onSearchChange={changeQuery}
        actions={
          <Button iconLeading={<Icon name="plus" size={20} />} onClick={() => openForm(null)}>
            Nova escolaridade
          </Button>
        }
      />

      <div className={styles.body}>
        <ContentContainer>
          <Table<Education>
            header={
              <TableCardHeader
                title={isArchivedView ? 'Escolaridades arquivadas' : 'Escolaridades ativas'}
                badge={plural(visible.length, '1 escolaridade', 'escolaridades')}
                actions={
                  <SegmentedControl<EducationStatus>
                    ariaLabel="Situação das escolaridades"
                    value={status}
                    onChange={changeStatus}
                    options={[
                      { value: 'active', label: `Ativas (${counts.active})` },
                      { value: 'archived', label: `Arquivadas (${counts.archived})` },
                    ]}
                  />
                }
              />
            }
            columns={columns}
            data={pageRows}
            rowKey="id"
            size="sm"
            selectable
            selectedRowIds={selectedIds}
            onSelectionChange={setSelectedIds}
            sortKey={sortDirection ? 'name' : undefined}
            sortDirection={sortDirection ?? undefined}
            onSortChange={({ direction }) => {
              setSortDirection(direction);
              setPage(1);
            }}
            pagination={
              visible.length > 0 ? (
                <Pagination
                  page={currentPage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  variant="aligned-right"
                  resultsLabel={rangeLabel(firstIndex + 1, firstIndex + pageRows.length, visible.length)}
                />
              ) : undefined
            }
            empty={emptyState}
          />
        </ContentContainer>
      </div>

      <BulkActionPanel
        open={selectedIds.length > 0}
        selectedCount={selectedIds.length}
        totalFiltered={visible.length}
        countLabel="Selecionadas"
        onCancel={() => setSelectedIds([])}
        onSelectAll={() => setSelectedIds(visible.map((education) => education.id))}
        actions={bulkActions}
      />

      {form && (
        <EducationFormModal
          key={Math.abs(form.key)}
          open={form.key > 0}
          education={form.education}
          educations={educations}
          onClose={closeForm}
          onSave={saveForm}
        />
      )}
      <ArchiveEducationModal
        open={archive.open}
        targets={archive.targets}
        onCancel={cancelArchive}
        onConfirm={confirmArchive}
      />

      {toast && (
        /* `key` por aviso · uma ação nova repete a entrada. */
        <div
          key={toast.id}
          className={toast.closing ? `${styles.toast} ${styles.toastClosing}` : styles.toast}
          role="status"
        >
          <Notification
            type="icon"
            color="success"
            icon={<Icon name="check-circle" size={20} />}
            title={toast.message}
            onClose={() => closeToast(toast.id)}
            closeLabel="Fechar aviso"
          />
        </div>
      )}
    </>
  );
}
