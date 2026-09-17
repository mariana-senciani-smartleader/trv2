import { useCallback, useRef, useState } from 'react';
import {
  ModuleHeader,
  ContentContainer,
  Pagination,
  EmptyState,
  Icon,
} from '@smartleader/ui';
import { ActionBar } from '../components/ActionBar/ActionBar';
import { JobsTable } from '../components/JobsTable/JobsTable';
import { SmartFilterPanel } from '../components/SmartFilterPanel/SmartFilterPanel';
import { RowActionsMenu } from '../components/RowActionsMenu/RowActionsMenu';
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal/ConfirmDeleteModal';
import { BulkActionPanel, type BulkAction } from '../components/BulkActionPanel/BulkActionPanel';
import { useJobsFilter } from '../hooks/useJobsFilter';
import { useToast } from '../../../../hooks/useToast';
import { useRecrutamentoNav } from '../hooks/useRecrutamentoNav';
import styles from './RecrutamentoListView.module.css';

const TABS = ['Vagas', 'Templates de E-mail'] as const;
type TabLabel = typeof TABS[number];

export interface RecrutamentoListViewProps {
  onCreateClick: () => void;
}

export default function RecrutamentoListView({ onCreateClick }: RecrutamentoListViewProps) {
  const smartfilterAnchorRef = useRef<HTMLDivElement>(null);
  const rowMenuAnchorRef = useRef<HTMLElement | null>(null);

  const [openedRowMenuId, setOpenedRowMenuId] = useState<string | null>(null);
  const [smartfilterOpen, setSmartfilterOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{ ids: string[]; title?: string } | null>(null);
  const [activeTab, setActiveTab] = useState<TabLabel>('Vagas');

  const { show: showToast } = useToast();
  const { goToEdit, goToTrack } = useRecrutamentoNav();

  const {
    jobs,
    visibleJobs,
    totalFiltered,
    totalPages,
    page,
    pageSize,
    setPage,
    search,
    setSearch,
    filters,
    setFilters,
    sortBy,
    sortDir,
    setSort,
    selectedIds,
    selectedCount,
    allOnPageSelected,
    someOnPageSelected,
    toggleRow,
    toggleAllOnPage,
    selectAllFiltered,
    clearSelection,
    clearAllFilters,
    activeFilterCount,
    freezeJobs,
    unfreezeJobs,
    deleteJobs,
  } = useJobsFilter();

  const openRowMenu = useCallback((jobId: string, anchor: HTMLElement) => {
    rowMenuAnchorRef.current = anchor;
    setOpenedRowMenuId((prev) => (prev === jobId ? null : jobId));
  }, []);

  const closeRowMenu = useCallback(() => {
    setOpenedRowMenuId(null);
  }, []);

  const handleSmartfilterClick = useCallback(() => {
    setSmartfilterOpen((prev) => !prev);
  }, []);

  const handleSmartfilterClose = useCallback(() => {
    setSmartfilterOpen(false);
  }, []);

  function handleCreateClick() {
    onCreateClick();
  }

  async function copyToClipboard(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      showToast({ message: label, variant: 'success' });
    } catch {
      showToast({ message: 'Não foi possível copiar o link', variant: 'error' });
    }
  }

  const openedJob = openedRowMenuId
    ? jobs.find((j) => j.id === openedRowMenuId) ?? null
    : null;

  function handleCopyExternal() {
    if (!openedJob) return;
    void copyToClipboard(openedJob.externalLink, 'Link externo copiado');
  }

  function handleCopyInternal() {
    if (!openedJob) return;
    void copyToClipboard(openedJob.internalLink, 'Link interno copiado');
  }

  /* Alterna congelar/descongelar conforme o status da vaga aberta. */
  function handleToggleFreezeSingle() {
    if (!openedJob) return;
    if (openedJob.status === 'congelada') {
      unfreezeJobs([openedJob.id]);
      showToast({ message: `Vaga "${openedJob.title}" descongelada`, variant: 'success' });
    } else {
      freezeJobs([openedJob.id]);
      showToast({ message: `Vaga "${openedJob.title}" congelada`, variant: 'success' });
    }
  }

  function handleDeleteSingle() {
    if (!openedJob) return;
    setPendingDelete({ ids: [openedJob.id], title: openedJob.title });
  }

  function handleConfirmDelete() {
    if (!pendingDelete) return;
    const { ids, title } = pendingDelete;
    deleteJobs(ids);
    if (ids.length === 1) {
      showToast({
        message: title ? `Vaga "${title}" excluída` : 'Vaga excluída',
        variant: 'error',
      });
    } else {
      showToast({ message: `${ids.length} vagas excluídas`, variant: 'error' });
      clearSelection();
    }
    setPendingDelete(null);
  }

  function handleCancelDelete() {
    setPendingDelete(null);
  }

  /* Acompanhar · abre a tela de gestão de candidatos da vaga
     (AcompanharVagaView). O openedJob é capturado no render · vale mesmo se o
     menu fechar antes. */
  function handleWatchJob() {
    if (openedJob) goToTrack(openedJob);
  }

  /* Editar · abre a vaga no modo de edição (NovaVagaView mode="edit"). O
     openedJob é capturado no render · vale mesmo se o menu fechar antes. */
  function handleEditJob() {
    if (openedJob) goToEdit(openedJob);
  }

  function handleBulkFreeze() {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    freezeJobs(ids);
    showToast({ message: `${ids.length} vagas congeladas`, variant: 'success' });
    clearSelection();
  }

  function handleBulkUnfreeze() {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    unfreezeJobs(ids);
    showToast({
      message: ids.length === 1 ? 'Vaga descongelada' : `${ids.length} vagas descongeladas`,
      variant: 'success',
    });
    clearSelection();
  }

  function handleBulkDelete() {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setPendingDelete({ ids });
  }

  /* Bulk · se TODAS as vagas selecionadas estão congeladas, a ação vira
     "Descongelar"; senão "Congelar" (congela as ativas da seleção). */
  const allSelectedFrozen =
    selectedCount > 0 &&
    jobs
      .filter((j) => selectedIds.has(j.id))
      .every((j) => j.status === 'congelada');

  const isEmpty = visibleJobs.length === 0;
  const hasAnyFilter = search.length > 0 || activeFilterCount > 0;

  const fromResult = totalFiltered === 0 ? 0 : (page - 1) * pageSize + 1;
  const toResult = Math.min(page * pageSize, totalFiltered);
  const resultsLabel = totalFiltered === 0
    ? 'Nenhuma vaga'
    : `Resultados: ${fromResult}-${toResult} de ${totalFiltered}`;

  const isVagasTab = activeTab === 'Vagas';

  return (
    <div>
      <ModuleHeader
        title="Recrutamento"
        subtitle="Gerencie suas vagas, acompanhe candidatos e mantenha o pipeline em movimento."
        tabs={TABS.map((label) => ({ label, active: label === activeTab }))}
        onTabChange={(label) => setActiveTab(label as TabLabel)}
      />
      <div className={styles.body}>
        <ContentContainer>
          {isVagasTab ? (
            <>
              <div className={styles.actionBarWrapper}>
                <ActionBar
                  ref={smartfilterAnchorRef}
                  searchValue={search}
                  onSearchChange={setSearch}
                  onSmartfilterClick={handleSmartfilterClick}
                  onCreateClick={handleCreateClick}
                  smartfilterActiveCount={activeFilterCount}
                  smartfilterOpen={smartfilterOpen}
                />
              </div>

              {isEmpty ? (
                <div className={styles.emptyWrapper}>
                  <EmptyState
                    icon={<Icon name="briefcase-01" size={24} />}
                    title={hasAnyFilter ? 'Nenhuma vaga encontrada' : 'Sem vagas cadastradas'}
                    subtitle={
                      hasAnyFilter
                        ? 'Tente ajustar a busca ou os filtros para ver mais resultados.'
                        : 'Crie sua primeira vaga para começar a receber candidaturas.'
                    }
                    action={
                      hasAnyFilter
                        ? { label: 'Limpar filtros', onClick: clearAllFilters }
                        : { label: 'Criar nova vaga', onClick: handleCreateClick }
                    }
                  />
                </div>
              ) : (
                <div className={styles.tableCard}>
                  <JobsTable
                    jobs={visibleJobs}
                    selectedIds={selectedIds}
                    allOnPageSelected={allOnPageSelected}
                    someOnPageSelected={someOnPageSelected}
                    sortBy={sortBy}
                    sortDir={sortDir}
                    onSortChange={setSort}
                    onToggleRow={toggleRow}
                    onToggleAllOnPage={toggleAllOnPage}
                    onOpenRowMenu={openRowMenu}
                    openedRowMenuId={openedRowMenuId}
                    onOpenJob={(job) => (job.status === 'rascunho' ? goToEdit(job) : goToTrack(job))}
                  />
                  <div className={styles.paginationWrapper}>
                    <Pagination
                      page={page}
                      totalPages={totalPages}
                      onPageChange={setPage}
                      variant="aligned-right"
                      resultsLabel={resultsLabel}
                    />
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className={styles.emptyWrapper}>
              <EmptyState
                icon={<Icon name="mail-01" size={24} />}
                title="Templates de e-mail em construção"
                subtitle="Em breve você poderá criar e gerenciar templates de e-mail pra cada etapa do funil de recrutamento."
              />
            </div>
          )}
        </ContentContainer>
      </div>

      <SmartFilterPanel
        open={smartfilterOpen}
        anchorRef={smartfilterAnchorRef}
        filters={filters}
        onChange={setFilters}
        onClose={handleSmartfilterClose}
      />

      <BulkActionPanel
        open={selectedCount > 0}
        selectedCount={selectedCount}
        totalFiltered={totalFiltered}
        onCancel={clearSelection}
        onSelectAll={selectAllFiltered}
        actions={[
          {
            id: 'freeze',
            label: allSelectedFrozen ? 'Descongelar' : 'Congelar',
            icon: <Icon name="snowflake-01" size={20} />,
            onClick: allSelectedFrozen ? handleBulkUnfreeze : handleBulkFreeze,
          },
          {
            id: 'delete',
            label: 'Excluir',
            icon: <Icon name="trash-03" size={20} />,
            destructive: true,
            separated: true,
            onClick: handleBulkDelete,
          },
        ] satisfies BulkAction[]}
      />

      <ConfirmDeleteModal
        open={pendingDelete !== null}
        count={pendingDelete?.ids.length ?? 0}
        singleJobTitle={pendingDelete?.title}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />

      <RowActionsMenu
        open={openedRowMenuId !== null}
        anchorRef={rowMenuAnchorRef}
        onClose={closeRowMenu}
        watchable={openedJob ? openedJob.status !== 'rascunho' : false}
        onWatch={handleWatchJob}
        onEdit={handleEditJob}
        onCopyExternal={handleCopyExternal}
        onCopyInternal={handleCopyInternal}
        onFreeze={handleToggleFreezeSingle}
        frozen={openedJob?.status === 'congelada'}
        onDelete={handleDeleteSingle}
      />
    </div>
  );
}
