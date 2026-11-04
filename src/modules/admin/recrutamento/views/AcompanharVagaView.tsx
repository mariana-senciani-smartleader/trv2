import { useMemo, useRef, useState } from 'react';
import {
  Breadcrumbs,
  Button,
  ContentContainer,
  EmptyState,
  Icon,
  InternalContainer,
  Input,
  Pagination,
} from '@smartleader/ui';
import type { Job } from '../data/types';
import {
  buildCandidatesForJob,
  candidateColumnId,
  type Candidate,
  type CandidateOutcome,
} from '../data/candidates';
import { buildCandidateDetail, type CandidateDetail } from '../data/candidate-detail';
import {
  TRACKING_STAGES,
  FINALIZADOS_TAB_ID,
  FINALIZADOS_TAB_LABEL,
  APROVADOS_COLUMN_ID,
  KANBAN_COLUMNS,
  nextStageId,
  getColumnLabel,
} from '../data/tracking-stages';
import { JobStatusBadge } from '../components/JobsTable/jobStatusBadge';
import { CandidatosStageTabs, type StageTab } from '../components/Acompanhar/CandidatosStageTabs';
import {
  CandidatosTable,
  type CandidateRowAction,
} from '../components/Acompanhar/CandidatosTable';
import { KanbanBoard } from '../components/Acompanhar/KanbanBoard';
import { CandidateDrawer } from '../components/Acompanhar/CandidateDrawer/CandidateDrawer';
import { ViewToggle, type CandidateViewMode } from '../components/Acompanhar/ViewToggle';
import { CandidatosFilterPopover } from '../components/Acompanhar/CandidatosFilterPopover/CandidatosFilterPopover';
import { ColaboradorPickerModal } from '../components/Acompanhar/ColaboradorPickerModal/ColaboradorPickerModal';
import { ConfirmActionModal } from '../components/ConfirmActionModal/ConfirmActionModal';
import { BulkActionPanel, type BulkAction } from '../components/BulkActionPanel/BulkActionPanel';
import { useToast } from '../../../../hooks/useToast';
import styles from './AcompanharVagaView.module.css';

const PAGE_SIZE = 10;

export interface AcompanharVagaViewProps {
  job: Job;
  onExit: () => void;
}

/* Tela "Acompanhar vaga" (Figma 148-21315 lista · 175-25835/180-25760 kanban) ·
   candidatos da vaga por etapa do processo. Visão de lista (tabs + tabela) ou
   kanban (colunas + drag-and-drop). Estado de candidatos local/mock de sessão
   (re-seedado por job via key no router). */
export default function AcompanharVagaView({ job, onExit }: AcompanharVagaViewProps) {
  const { show: showToast } = useToast();

  const [candidates, setCandidates] = useState<Candidate[]>(() => buildCandidatesForJob(job));
  const [viewMode, setViewMode] = useState<CandidateViewMode>('list');
  const [activeTabId, setActiveTabId] = useState<string>(TRACKING_STAGES[0].id);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [openCandidateId, setOpenCandidateId] = useState<string | null>(null);
  const [details, setDetails] = useState<Record<string, CandidateDetail>>({});
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterFavorite, setFilterFavorite] = useState(false);
  const [filterReferral, setFilterReferral] = useState(false);
  const filterBtnRef = useRef<HTMLDivElement>(null);
  /** Candidato-alvo do modal de indicação (null = fechado). */
  const [referralTarget, setReferralTarget] = useState<string | null>(null);
  /** Confirmação pendente · desqualificar (1+) ou mover múltiplos (null = fechada). */
  const [confirm, setConfirm] = useState<{ kind: 'disqualify' | 'move'; ids: string[] } | null>(null);

  const isKanban = viewMode === 'kanban';
  const isFinalizados = activeTabId === FINALIZADOS_TAB_ID;

  /* Contagem por bucket · badges das tabs (lista). */
  const counts = useMemo(() => {
    const map: Record<string, number> = { [FINALIZADOS_TAB_ID]: 0 };
    for (const s of TRACKING_STAGES) map[s.id] = 0;
    for (const c of candidates) {
      if (c.outcome) map[FINALIZADOS_TAB_ID] += 1;
      else if (map[c.stageId] !== undefined) map[c.stageId] += 1;
    }
    return map;
  }, [candidates]);

  const tabs: StageTab[] = useMemo(
    () => [
      ...TRACKING_STAGES.map((s) => ({ id: s.id, label: s.label, count: counts[s.id] ?? 0 })),
      { id: FINALIZADOS_TAB_ID, label: FINALIZADOS_TAB_LABEL, count: counts[FINALIZADOS_TAB_ID] ?? 0 },
    ],
    [counts],
  );

  /* Lista da aba ativa (sem busca). Em Finalizados, desqualificados sempre por
     último (aprovados primeiro) · sort estável preserva a ordem dentro de cada
     grupo. */
  const tabList = useMemo(() => {
    if (isFinalizados) {
      const rank = (o?: CandidateOutcome) => (o === 'desqualificado' ? 1 : 0);
      return candidates
        .filter((c) => Boolean(c.outcome))
        .sort((a, b) => rank(a.outcome) - rank(b.outcome));
    }
    return candidates.filter((c) => !c.outcome && c.stageId === activeTabId);
  }, [candidates, isFinalizados, activeTabId]);

  /* Busca por nome OU email · aplicada na aba (lista) ou no board (kanban). */
  function matchesSearch(c: Candidate, q: string) {
    return c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
  }

  /* Filtros do popover · favoritos e/ou indicados (intersecção com busca). */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tabList.filter(
      (c) =>
        (!filterFavorite || Boolean(c.favorite)) &&
        (!filterReferral || Boolean(c.referral)) &&
        (!q || matchesSearch(c, q)),
    );
  }, [tabList, search, filterFavorite, filterReferral]);

  /* Kanban · candidatos buscados + filtrados + os que estão no board (exclui desqualificados). */
  const searched = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter(
      (c) =>
        (!filterFavorite || Boolean(c.favorite)) &&
        (!filterReferral || Boolean(c.referral)) &&
        (!q || matchesSearch(c, q)),
    );
  }, [candidates, search, filterFavorite, filterReferral]);

  const onBoard = useMemo(
    () => searched.filter((c) => candidateColumnId(c) !== null),
    [searched],
  );

  /* Paginação (lista). */
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rangeStart = total === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, total);
  const pageItems = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage],
  );

  /* Seleção (lista · flags da página atual). */
  const selectedInPage = pageItems.filter((c) => selectedIds.has(c.id)).length;
  const allOnPageSelected = pageItems.length > 0 && selectedInPage === pageItems.length;
  const someOnPageSelected = selectedInPage > 0 && !allOnPageSelected;
  const selectedCount = selectedIds.size;

  /* Drawer · candidato aberto + ordem pra navegação ↑↓ (aba atual na lista ·
     ordem das colunas no kanban). */
  const openCandidate = openCandidateId
    ? candidates.find((c) => c.id === openCandidateId) ?? null
    : null;
  const openDetail = openCandidateId ? details[openCandidateId] ?? null : null;
  const orderedIds = useMemo(() => {
    if (isKanban) {
      return KANBAN_COLUMNS.flatMap((col) =>
        searched.filter((c) => candidateColumnId(c) === col.id).map((c) => c.id),
      );
    }
    return filtered.map((c) => c.id);
  }, [isKanban, searched, filtered]);
  const openIndex = openCandidateId ? orderedIds.indexOf(openCandidateId) : -1;

  function clearSelection() {
    setSelectedIds(new Set());
  }

  function handleViewMode(mode: CandidateViewMode) {
    setViewMode(mode);
    clearSelection();
  }

  function handleSelectTab(id: string) {
    setActiveTabId(id);
    setPage(1);
    clearSelection();
  }

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
    clearSelection();
  }

  function toggleFilterFavorite() {
    setFilterFavorite((v) => !v);
    setPage(1);
    clearSelection();
  }
  function toggleFilterReferral() {
    setFilterReferral((v) => !v);
    setPage(1);
    clearSelection();
  }
  function clearFilters() {
    setFilterFavorite(false);
    setFilterReferral(false);
    setPage(1);
  }

  function toggleRow(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllOnPage() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const c of pageItems) {
        if (allOnPageSelected) next.delete(c.id);
        else next.add(c.id);
      }
      return next;
    });
  }

  function selectMany(ids: string[], select: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (select) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  function deselectOne(id: string) {
    setSelectedIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  /* Universo de seleção do bulk · depende do modo. */
  const bulkTotal = isKanban ? onBoard.length : total;
  function selectAllBulk() {
    setSelectedIds(new Set((isKanban ? onBoard : filtered).map((c) => c.id)));
  }

  /* ─── Mutators ─────────────────────────────────────────────── */
  function applyMoveNext(ids: string[]) {
    const idSet = new Set(ids);
    setCandidates((prev) =>
      prev.map((c) => {
        if (!idSet.has(c.id) || c.outcome) return c;
        const next = nextStageId(c.stageId);
        if (next === null) return { ...c, outcome: 'aprovado', stageId: FINALIZADOS_TAB_ID };
        return { ...c, stageId: next };
      }),
    );
  }

  function applyDisqualify(ids: string[]) {
    const idSet = new Set(ids);
    setCandidates((prev) =>
      prev.map((c) =>
        idSet.has(c.id) && c.outcome !== 'desqualificado'
          ? { ...c, outcome: 'desqualificado', stageId: FINALIZADOS_TAB_ID }
          : c,
      ),
    );
  }

  function applyMoveToColumn(id: string, columnId: string) {
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (columnId === APROVADOS_COLUMN_ID) {
          return { ...c, outcome: 'aprovado', stageId: FINALIZADOS_TAB_ID };
        }
        return { ...c, stageId: columnId, outcome: undefined };
      }),
    );
  }

  function moveSelected() {
    const ids = [...selectedIds];
    if (ids.length === 0) return;
    /* Mover MÚLTIPLOS confirma; 1 só move direto (ação rápida). */
    if (ids.length > 1) {
      setConfirm({ kind: 'move', ids });
      return;
    }
    applyMoveNext(ids);
    showToast({ message: 'Candidato movido para a próxima etapa', variant: 'success' });
    clearSelection();
  }

  function disqualifySelected() {
    const ids = [...selectedIds];
    if (ids.length === 0) return;
    setConfirm({ kind: 'disqualify', ids });
  }

  function handleRowAction(action: CandidateRowAction, id: string) {
    if (action === 'favorite') {
      toggleFavorite(id);
      return;
    }
    if (action === 'add-referral') {
      openReferralPicker(id);
      return;
    }
    if (action === 'remove-referral') {
      removeReferral(id);
      return;
    }
    if (action === 'move') {
      applyMoveNext([id]);
      showToast({ message: 'Candidato movido para a próxima etapa', variant: 'success' });
      deselectOne(id);
    } else {
      /* Desqualificar (1) · sempre confirma. */
      setConfirm({ kind: 'disqualify', ids: [id] });
    }
  }

  /* Executa a ação confirmada no modal · desqualificar (1+) ou mover múltiplos. */
  function executeConfirm() {
    if (!confirm) return;
    const { kind, ids } = confirm;
    if (kind === 'disqualify') {
      applyDisqualify(ids);
      showToast({
        message:
          ids.length === 1 ? 'Candidato desqualificado' : `${ids.length} candidatos desqualificados`,
        variant: 'error',
      });
    } else {
      applyMoveNext(ids);
      showToast({
        message: `${ids.length} candidatos movidos para a próxima etapa`,
        variant: 'success',
      });
    }
    selectMany(ids, false);
    setConfirm(null);
  }

  /* ─── Favoritar / indicação / detalhe (drawer) ─────────────── */
  function toggleFavorite(id: string) {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, favorite: !c.favorite } : c)));
  }
  /* Adicionar/editar indicação · abre o modal de seleção de colaborador. */
  function openReferralPicker(id: string) {
    setReferralTarget(id);
  }
  /* Confirma a seleção do modal · marca indicação + grava quem indicou. */
  function applyReferral(id: string, referrerName: string) {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, referral: true } : c)));
    setDetails((prev) => {
      const cand = candidates.find((c) => c.id === id);
      const base = prev[id] ?? (cand ? buildCandidateDetail(cand) : null);
      if (!base) return prev;
      return { ...prev, [id]: { ...base, referredBy: referrerName } };
    });
    setReferralTarget(null);
  }
  /* Remove a indicação · limpa a flag e o nome de quem indicou. */
  function removeReferral(id: string) {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, referral: false } : c)));
    setDetails((prev) => {
      const base = prev[id];
      if (!base) return prev;
      return { ...prev, [id]: { ...base, referredBy: undefined } };
    });
  }
  function updateCandidate(id: string, partial: Partial<Candidate>) {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, ...partial } : c)));
  }
  function updateDetail(id: string, partial: Partial<CandidateDetail>) {
    setDetails((prev) => {
      const base = prev[id];
      if (!base) return prev;
      return { ...prev, [id]: { ...base, ...partial } };
    });
  }
  function openCandidateById(id: string) {
    setDetails((prev) => {
      if (prev[id]) return prev;
      const cand = candidates.find((c) => c.id === id);
      return cand ? { ...prev, [id]: buildCandidateDetail(cand) } : prev;
    });
    setOpenCandidateId(id);
  }

  function handleMoveToColumn(id: string, columnId: string) {
    applyMoveToColumn(id, columnId);
    showToast({ message: `Candidato movido para ${getColumnLabel(columnId)}`, variant: 'success' });
    deselectOne(id);
  }

  const activeFilterCount = (filterFavorite ? 1 : 0) + (filterReferral ? 1 : 0);
  const candidateCountLabel = `${job.applicants} ${job.applicants === 1 ? 'candidato' : 'candidatos'}`;
  const hasSearch = search.trim().length > 0;
  const emptyTitle = hasSearch
    ? 'Nenhum candidato encontrado'
    : isFinalizados
      ? 'Nenhum candidato finalizado'
      : 'Nenhum candidato nesta etapa';
  const emptySubtitle = hasSearch
    ? 'Tente ajustar a busca por nome ou email.'
    : isFinalizados
      ? 'Candidatos aprovados ou desqualificados aparecerão aqui.'
      : 'Quando candidatos entrarem nesta etapa, eles aparecerão aqui.';

  const showBulk = isKanban || !isFinalizados;

  return (
    <div className={styles.page}>
      <ContentContainer padding="none">
        <div className={styles.breadcrumbBar}>
          <div className={styles.breadcrumbInner}>
            <Breadcrumbs
              items={[
                { label: 'Recrutamento', onClick: onExit },
                { label: 'Vagas', onClick: onExit },
                { label: job.title },
              ]}
              divider="chevron"
              type="text"
            />
          </div>
        </div>

        <InternalContainer>
          <div className={styles.content}>
            <header className={styles.header}>
              <div className={styles.headerText}>
                <h1 className={styles.title}>{job.title}</h1>
                <div className={styles.sub}>
                  <JobStatusBadge status={job.status} />
                  <span className={styles.subDot} aria-hidden="true">
                    •
                  </span>
                  <span className={styles.subCount}>{candidateCountLabel}</span>
                </div>
              </div>
              <ViewToggle value={viewMode} onChange={handleViewMode} kanbanDisabled={false} />
            </header>

            {!isKanban && (
              <CandidatosStageTabs tabs={tabs} selectedId={activeTabId} onSelect={handleSelectTab} />
            )}

            <div className={styles.toolbar}>
              <div className={styles.toolbarLeft}>
                <div className={styles.searchWrap}>
                  <Input
                    value={search}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Pesquisar candidato..."
                    iconLeading={<Icon name="search-md" size={20} />}
                    aria-label="Pesquisar candidato"
                  />
                </div>
                <div className={styles.filterAnchor} ref={filterBtnRef}>
                  <Button
                    variant="secondary"
                    iconLeading={<Icon name="filter-funnel-02" size={20} />}
                    onClick={() => setFilterOpen((o) => !o)}
                  >
                    {activeFilterCount > 0 ? `Filtros (${activeFilterCount})` : 'Filtros'}
                  </Button>
                </div>
              </div>
            </div>

            <CandidatosFilterPopover
              open={filterOpen}
              anchorRef={filterBtnRef}
              favorite={filterFavorite}
              referral={filterReferral}
              onToggleFavorite={toggleFilterFavorite}
              onToggleReferral={toggleFilterReferral}
              onClear={clearFilters}
              onClose={() => setFilterOpen(false)}
            />

            {isKanban ? (
              <KanbanBoard
                candidates={searched}
                selectedIds={selectedIds}
                onToggleCard={toggleRow}
                onSelectMany={selectMany}
                onRowAction={handleRowAction}
                onMoveToColumn={handleMoveToColumn}
                onOpenCandidate={openCandidateById}
                activeCandidateId={openCandidateId}
              />
            ) : (
              <div className={styles.tableCard}>
                {pageItems.length === 0 ? (
                  <div className={styles.emptyWrap}>
                    <EmptyState
                      icon={<Icon name="users-01" size={24} />}
                      title={emptyTitle}
                      subtitle={emptySubtitle}
                    />
                  </div>
                ) : (
                  <>
                    <CandidatosTable
                      candidates={pageItems}
                      mode={isFinalizados ? 'finalizados' : 'stage'}
                      selectedIds={selectedIds}
                      allOnPageSelected={allOnPageSelected}
                      someOnPageSelected={someOnPageSelected}
                      onToggleRow={toggleRow}
                      onToggleAllOnPage={toggleAllOnPage}
                      onRowAction={handleRowAction}
                      onOpenCandidate={openCandidateById}
                      activeId={openCandidateId}
                    />
                    <div className={styles.paginationWrap}>
                      <Pagination
                        page={safePage}
                        totalPages={totalPages}
                        onPageChange={setPage}
                        variant="aligned-right"
                        resultsLabel={
                          total === 0
                            ? 'Nenhum candidato'
                            : `Resultados: ${rangeStart}-${rangeEnd} de ${total}`
                        }
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </InternalContainer>
      </ContentContainer>

      {/* Bulk · abas de etapa (lista) + kanban · Finalizados (lista) é read-only. */}
      {showBulk && (
        <BulkActionPanel
          open={selectedCount > 0}
          selectedCount={selectedCount}
          totalFiltered={bulkTotal}
          countLabel="Selecionados"
          onCancel={clearSelection}
          onSelectAll={selectAllBulk}
          actions={
            [
              {
                id: 'move',
                label: 'Mover para próxima etapa',
                icon: <Icon name="flip-forward" size={20} />,
                onClick: moveSelected,
              },
              {
                id: 'disqualify',
                label: 'Desqualificar',
                icon: <Icon name="x-circle" size={20} />,
                destructive: true,
                separated: true,
                onClick: disqualifySelected,
              },
            ] satisfies BulkAction[]
          }
        />
      )}

      <CandidateDrawer
        candidate={openCandidate}
        detail={openDetail}
        jobTitle={job.title}
        hasPrev={openIndex > 0}
        hasNext={openIndex >= 0 && openIndex < orderedIds.length - 1}
        onPrev={() => {
          if (openIndex > 0) openCandidateById(orderedIds[openIndex - 1]);
        }}
        onNext={() => {
          if (openIndex >= 0 && openIndex < orderedIds.length - 1) {
            openCandidateById(orderedIds[openIndex + 1]);
          }
        }}
        onClose={() => setOpenCandidateId(null)}
        onMoveToStage={handleMoveToColumn}
        onDisqualify={(id) => handleRowAction('disqualify', id)}
        onAddReferral={openReferralPicker}
        onRemoveReferral={removeReferral}
        onToggleFavorite={toggleFavorite}
        onUpdateDetail={updateDetail}
        onUpdateCandidate={updateCandidate}
      />

      {referralTarget && (
        <ColaboradorPickerModal
          open
          initialSelectedName={details[referralTarget]?.referredBy}
          onClose={() => setReferralTarget(null)}
          onConfirm={(colab) => applyReferral(referralTarget, colab.name)}
        />
      )}

      {confirm && (
        <ConfirmActionModal
          open
          title={
            confirm.kind === 'disqualify'
              ? confirm.ids.length === 1
                ? 'Desqualificar candidato?'
                : `Desqualificar ${confirm.ids.length} candidatos?`
              : `Mover ${confirm.ids.length} candidatos para a próxima etapa?`
          }
          subtitle={
            confirm.kind === 'disqualify'
              ? confirm.ids.length === 1
                ? 'O candidato vai para Finalizados como desqualificado.'
                : 'Os candidatos selecionados vão para Finalizados como desqualificados.'
              : 'Cada candidato avança uma etapa. Quem já está na última etapa é aprovado.'
          }
          icon={confirm.kind === 'disqualify' ? 'x-circle' : 'flip-forward'}
          confirmLabel={confirm.kind === 'disqualify' ? 'Desqualificar' : 'Mover'}
          tone={confirm.kind === 'disqualify' ? 'destructive' : 'primary'}
          onCancel={() => setConfirm(null)}
          onConfirm={executeConfirm}
        />
      )}
    </div>
  );
}
