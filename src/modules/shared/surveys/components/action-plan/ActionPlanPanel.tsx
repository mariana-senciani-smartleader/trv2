import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Alert,
  Badge,
  Button,
  DropdownMenu,
  EmptyState,
  Icon,
  Input,
  Pagination,
  Table,
  type DropdownMenuItem,
  type SortChange,
  type TableColumn,
} from '@smartleader/ui';
import { useProfile } from '../../../../../hooks/useProfile';
import {
  actionPlanViewerFor,
  deleteActionPlan,
  findPlanPerson,
  lookupActionPlan,
  planPersonName,
  todayIso,
  transferActionPlan,
  useActionPlans,
} from '../../data/action-plans';
import { downloadXlsx } from '../../../../../lib/xlsx';
import { surveyActionPlanPath } from '../../paths';
import {
  ACTION_PLAN_EXPORT_SHEET_NAME,
  DEFAULT_ACTION_PLAN_SORT,
  EMPTY_ACTION_PLAN_FILTERS,
  actionPlanExportFileName,
  buildActionPlanExportRows,
  canCreateActionPlan,
  countActiveActionPlanFilters,
  duplicateActionPlanDraft,
  emptyActionPlanDraft,
  filterActionPlans,
  formatActionPlanPeriod,
  formatActivityCount,
  hasActionPlanFilters,
  needsNewResponsible,
  resolveActionPlanPermissions,
  sortActionPlans,
  type ActionPlanListFilters,
  type ActionPlanSort,
  type ActionPlanSortKey,
} from '../../rules';
import type { ActionPlan, ActionPlanDraft, ActionPlanViewer } from '../../types';
import { ActionPlanFiltersSheet, type ActionPlanSheetFilters } from './ActionPlanFiltersSheet';
import { ActionPlanModal, NewActionPlanModal } from './ActionPlanModal';
import { ActionPlanStatusBadge } from './ActionPlanStatusBadge';
import { ActionPlanToast } from './ActionPlanToast';
import { DeletePlanModal } from './DeletePlanModal';
import { InactiveBadge, PersonAvatar } from './PersonLabel';
import { TransferPlanModal, type TransferChoice } from './TransferPlanModal';
import { useActionPlanToast } from './useActionPlanToast';
import styles from './ActionPlanPanel.module.css';

const PAGE_SIZE = 10;

/** Ativa/desligada · a regra de destaque recebe a consulta pronta (não lê o mock). */
function isPersonActive(personId: string): boolean {
  return findPlanPerson(personId)?.active ?? false;
}

const SORT_KEYS: readonly ActionPlanSortKey[] = ['name', 'responsible', 'activities', 'startsAt', 'endsAt', 'status'];

function parseSortKey(value: string): ActionPlanSortKey | undefined {
  return SORT_KEYS.find((key) => key === value);
}

interface Creating {
  draft: ActionPlanDraft;
  duplicatedFrom?: string;
}

interface RowActionHandlers {
  onView: () => void;
  onEdit: () => void;
  onTransfer: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

/**
 * Itens do kebab da linha (Victor, 13/10/2026: os ícones soltos viraram menu) · só o
 * que a pessoa pode fazer naquele plano. "Acompanhar plano" vem sempre primeiro e abre
 * o mesmo modal do clique na linha (Victor, 13/10/2026).
 */
function rowActionItems(plan: ActionPlan, viewer: ActionPlanViewer, handlers: RowActionHandlers): DropdownMenuItem[] {
  const permissions = resolveActionPlanPermissions(plan, viewer);
  const items: DropdownMenuItem[] = [
    { id: 'view', label: 'Acompanhar plano', icon: <Icon name="eye" size={16} />, onSelect: handlers.onView },
  ];
  if (permissions.canEdit) {
    items.push({ id: 'edit', label: 'Editar plano', icon: <Icon name="edit-01" size={16} />, onSelect: handlers.onEdit });
  }
  if (permissions.canChangeResponsible) {
    items.push({
      id: 'transfer',
      label: 'Transferir plano',
      icon: <Icon name="user-right-01" variant="duo" size={16} />,
      onSelect: handlers.onTransfer,
    });
  }
  if (permissions.canDuplicate) {
    items.push({ id: 'duplicate', label: 'Duplicar plano', icon: <Icon name="copy-01" size={16} />, onSelect: handlers.onDuplicate });
  }
  if (permissions.canDelete) {
    items.push(
      { type: 'separator' },
      {
        id: 'delete',
        label: 'Excluir plano',
        icon: <Icon name="trash-01" size={16} />,
        destructive: true,
        onSelect: handlers.onDelete,
      },
    );
  }
  return items;
}

interface ActionPlanPanelProps {
  surveyId: string;
  surveyName: string;
  /** Plano aberto na URL (`/results/action-plan/:planId`) · o link do e-mail cai aqui. */
  planId?: string;
}

/**
 * Aba Resultados > Plano de ação da pesquisa · o mesmo desenho do Smartleader atual
 * (cabeçalho com Exportar e Criar, card com a tabela) com as regras novas do card
 * 86ajjn4zq: cada pessoa vê só o que pode ver, as ações da linha seguem a
 * permissão, a coluna "Criado por" mostra o dono e o Admin pode trazer os excluídos.
 */
export function ActionPlanPanel({ surveyId, surveyName, planId }: ActionPlanPanelProps) {
  const { currentProfile } = useProfile();
  const viewer = actionPlanViewerFor(currentProfile);
  if (!viewer) {
    return (
      <EmptyState
        icon={<Icon name="lock-01" size={24} />}
        title="Plano de ação indisponível para o seu perfil"
        subtitle="Os planos de ação ficam com administradores, líderes e os responsáveis por cada plano."
      />
    );
  }
  /* `key` zera filtros, página e modal ao trocar de perfil na barra de dev. */
  return (
    <ActionPlanPanelContent
      key={`${surveyId}:${currentProfile}`}
      surveyId={surveyId}
      surveyName={surveyName}
      planId={planId}
      viewer={viewer}
    />
  );
}

function ActionPlanPanelContent({
  surveyId,
  surveyName,
  planId,
  viewer,
}: ActionPlanPanelProps & { viewer: ActionPlanViewer }) {
  const navigate = useNavigate();
  const allPlans = useActionPlans();
  const [filters, setFilters] = useState<ActionPlanListFilters>(EMPTY_ACTION_PLAN_FILTERS);
  const [sort, setSort] = useState<ActionPlanSort | null>(null);
  const [page, setPage] = useState(1);
  const [openMode, setOpenMode] = useState<'view' | 'edit'>('view');
  const [creating, setCreating] = useState<Creating | null>(null);
  const [deleting, setDeleting] = useState<ActionPlan | null>(null);
  const [transferring, setTransferring] = useState<ActionPlan | null>(null);
  /* Painel de filtros · a key remonta o rascunho a cada abertura; open=false com a
     mesma key deixa a saída animar. */
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filtersKey, setFiltersKey] = useState(0);
  const { toast, notify, dismiss } = useActionPlanToast();

  const today = todayIso();
  const isAdmin = viewer.profile === 'admin';
  const canCreate = canCreateActionPlan(viewer.profile);
  const surveyPlans = useMemo(() => allPlans.filter((plan) => plan.surveyId === surveyId), [allPlans, surveyId]);
  const visible = useMemo(
    () =>
      sortActionPlans(filterActionPlans(surveyPlans, viewer, filters, today), sort ?? DEFAULT_ACTION_PLAN_SORT, {
        today,
        nameOf: planPersonName,
      }),
    [surveyPlans, viewer, filters, sort, today],
  );
  const activeFilterCount = countActiveActionPlanFilters(filters);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageRows = visible.slice(firstIndex, firstIndex + PAGE_SIZE);

  const opened = planId ? lookupActionPlan(allPlans, planId, viewer) : null;
  const openedInSurvey = opened?.status === 'ok' && opened.plan.surveyId === surveyId ? opened : null;

  const updateFilters = (patch: Partial<ActionPlanListFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };
  const clearFilters = () => {
    setFilters(EMPTY_ACTION_PLAN_FILTERS);
    setPage(1);
  };
  const openFilters = () => {
    setFiltersKey((key) => key + 1);
    setFiltersOpen(true);
  };
  const applyFilters = (next: ActionPlanSheetFilters) => {
    updateFilters(next);
    setFiltersOpen(false);
  };
  const changeSort = (change: SortChange) => {
    const key = parseSortKey(change.key);
    setSort(key && change.direction ? { key, direction: change.direction } : null);
  };
  const openPlan = (plan: ActionPlan, mode: 'view' | 'edit') => {
    setOpenMode(mode);
    navigate(surveyActionPlanPath(surveyId, plan.id));
  };
  const closePlan = () => navigate(surveyActionPlanPath(surveyId));
  const duplicate = (plan: ActionPlan) =>
    setCreating({ draft: duplicateActionPlanDraft(plan), duplicatedFrom: plan.name });
  const confirmDelete = () => {
    if (!deleting) return;
    const result = deleteActionPlan(deleting.id, viewer);
    setDeleting(null);
    if (result.ok) notify('Plano de ação excluído', 'Os administradores ainda conseguem consultá-lo com o histórico.');
  };
  const confirmTransfer = (choice: TransferChoice) => {
    if (!transferring) return;
    const result = transferActionPlan(transferring.id, choice, viewer);
    setTransferring(null);
    if (!result.ok) return;
    notify('Plano transferido', `${planPersonName(choice.responsibleId)} agora é responsável e recebe o aviso por e-mail.`);
  };
  const exportReport = () => {
    downloadXlsx(actionPlanExportFileName(surveyName), [
      { name: ACTION_PLAN_EXPORT_SHEET_NAME, rows: buildActionPlanExportRows(visible, { today, nameOf: planPersonName }) },
    ]);
  };

  const columns: TableColumn<ActionPlan>[] = [
    {
      key: 'name',
      header: 'Plano',
      sortable: true,
      wrap: true,
      /* O criador vai na 2ª linha (como o "Tipo:" da lista de pesquisas) · uma coluna
         a mais estourava a largura do card a 1440px. */
      render: (plan) => {
        const creator = findPlanPerson(plan.creatorId);
        return (
          <div className={styles.nameCell}>
            <span className={styles.planName} data-deleted={plan.deletedAt !== null || undefined}>
              {plan.name}
            </span>
            <span className={styles.creator}>
              <strong className={styles.creatorLabel}>Criado por:</strong> {creator?.name ?? 'Pessoa removida'}
              {creator && !creator.active && ' (desligado(a))'}
            </span>
          </div>
        );
      },
    },
    /*
     * Larguras (revisão do Bruno no #102, 21/10/2026): tem que caber a 1200px sem
     * rolar. Só o Plano cresce e quebra linha; as outras ficam no tamanho do conteúdo,
     * com o respiro compacto do DS (`dense`) nas curtas.
     */
    {
      key: 'responsible',
      header: 'Responsável',
      sortable: true,
      /* Responsável desligado em plano aberto: selo laranja e, pra quem pode, o link
         "Transferir" ali mesmo (Victor, 13/10/2026), na 2ª linha pra coluna não
         alargar. O clique no link não abre a linha. */
      render: (plan) => {
        const person = findPlanPerson(plan.responsibleId);
        const flagged = needsNewResponsible(plan, isPersonActive);
        const canTransfer = flagged && resolveActionPlanPermissions(plan, viewer).canChangeResponsible;
        return (
          <div className={styles.responsibleCell}>
            <span className={styles.responsiblePerson}>
              <PersonAvatar personId={plan.responsibleId} />
              <span className={styles.responsibleName}>{person?.name ?? 'Pessoa removida'}</span>
            </span>
            {person && !person.active && (
              <span className={styles.responsibleMeta}>
                <InactiveBadge tone={flagged ? 'warning' : 'gray'} />
                {canTransfer && (
                  <span onClick={(event) => event.stopPropagation()}>
                    <Button variant="link-color" size="sm" onClick={() => setTransferring(plan)}>
                      Transferir
                    </Button>
                  </span>
                )}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'activities',
      header: 'Atividades',
      sortable: true,
      align: 'center',
      dense: true,
      render: (plan) => formatActivityCount(plan.activities.length),
    },
    {
      /* Início e entrega numa coluna só · ordena pela entrega. */
      key: 'endsAt',
      header: 'Prazo',
      sortable: true,
      dense: true,
      render: (plan) => formatActionPlanPeriod(plan.startsAt, plan.endsAt),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      dense: true,
      render: (plan) => <ActionPlanStatusBadge plan={plan} today={today} />,
    },
    {
      key: 'actions',
      header: 'Ações',
      align: 'center',
      dense: true,
      /* Kebab vertical, como a lista de pesquisas. O clique no menu não pode abrir a
         linha (o portal do menu borbulha pela árvore do React). */
      render: (plan) => {
        const items = rowActionItems(plan, viewer, {
          onView: () => openPlan(plan, 'view'),
          onEdit: () => openPlan(plan, 'edit'),
          onTransfer: () => setTransferring(plan),
          onDuplicate: () => duplicate(plan),
          onDelete: () => setDeleting(plan),
        });
        return (
          <span className={styles.actionsCell} onClick={(event) => event.stopPropagation()}>
            <DropdownMenu
              items={items}
              trigger={
                <Button variant="tertiary" size="sm" iconOnly aria-label={`Ações do plano ${plan.name}`}>
                  <Icon name="dots-vertical" size={20} />
                </Button>
              }
            />
          </span>
        );
      },
    },
  ];

  const filtered = hasActionPlanFilters(filters) || filters.showDeleted;
  const scopeHint = isAdmin
    ? 'Todos os planos desta pesquisa. Você edita os que criou e transfere ou exclui qualquer um.'
    : 'Os planos que você criou, de que é responsável ou da sua equipe nesta pesquisa.';

  return (
    <section aria-labelledby="survey-action-plan-title" className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.featuredIcon} aria-hidden="true">
          <Icon name="presentation-chart-01" variant="duo" size={20} />
        </span>
        <h2 id="survey-action-plan-title" className={styles.title}>
          Plano de ação
        </h2>
        <div className={styles.headerActions}>
          <Button
            variant="secondary"
            size="sm"
            iconLeading={<Icon name="download-01" size={20} />}
            onClick={exportReport}
            disabled={visible.length === 0}
          >
            Exportar relatório
          </Button>
          {canCreate && (
            <Button
              variant="primary"
              size="sm"
              iconLeading={<Icon name="plus" size={20} />}
              onClick={() => setCreating({ draft: emptyActionPlanDraft() })}
            >
              Criar novo plano de ação
            </Button>
          )}
        </div>
      </div>

      {planId && !openedInSurvey && (
        <Alert
          color="warning"
          title="Você não tem acesso a este plano de ação"
          description="O plano foi excluído ou não está com você. Os planos que você pode ver estão na tabela abaixo."
          actions={
            <Button variant="link-color" size="sm" onClick={closePlan}>
              Ver a lista
            </Button>
          }
        />
      )}

      <Table<ActionPlan>
        header={
          <div className={styles.tableHeader}>
            <div className={styles.tableTitleGroup}>
              <span className={styles.tableIcon} aria-hidden="true">
                <Icon name="layout-alt-01" variant="duo" size={20} />
              </span>
              <div className={styles.tableTitles}>
                <h3 className={styles.tableTitle}>Tabela de planos de ação</h3>
                <p className={styles.tableHint}>{scopeHint}</p>
              </div>
            </div>
            {/* Busca à esquerda e o botão Filtros ao lado, que abre o painel (Victor, 19/10/2026). */}
            <div className={styles.toolbar}>
              <div className={styles.search}>
                <Input
                  id="action-plan-search"
                  size="sm"
                  aria-label="Buscar plano de ação"
                  placeholder="Buscar plano de ação"
                  value={filters.query}
                  onChange={(event) => updateFilters({ query: event.target.value })}
                  iconLeading={<Icon name="search-md" size={20} />}
                />
              </div>
              <Button
                variant="secondary"
                size="sm"
                iconLeading={<Icon name="filter-lines" size={20} />}
                iconTrailing={
                  activeFilterCount > 0 ? (
                    <Badge type="pill-color" size="sm" color="brand">
                      {activeFilterCount}
                    </Badge>
                  ) : undefined
                }
                aria-label={
                  activeFilterCount > 0
                    ? `Filtros, ${activeFilterCount} ${activeFilterCount === 1 ? 'ativo' : 'ativos'}`
                    : 'Filtros'
                }
                aria-haspopup="dialog"
                onClick={openFilters}
              >
                Filtros
              </Button>
            </div>
          </div>
        }
        columns={columns}
        data={pageRows}
        rowKey="id"
        size="sm"
        sortKey={sort?.key}
        sortDirection={sort?.direction}
        onSortChange={changeSort}
        onRowClick={(plan) => openPlan(plan, 'view')}
        /* O destaque chama pra transferir · só pra quem pode (o Líder que só acompanha a equipe não). */
        rowClassName={(plan) =>
          needsNewResponsible(plan, isPersonActive) && resolveActionPlanPermissions(plan, viewer).canChangeResponsible
            ? styles.rowNeedsTransfer
            : undefined
        }
        empty={
          filtered ? (
            <EmptyState
              icon={<Icon name="file-search-02" size={24} />}
              title="Nenhum plano encontrado"
              subtitle="Ajuste a busca ou os filtros para ver mais planos."
              action={{ label: 'Limpar filtros', onClick: clearFilters }}
            />
          ) : (
            <EmptyState
              icon={<Icon name="presentation-chart-01" size={24} />}
              title={isAdmin ? 'Nenhum plano de ação nesta pesquisa' : 'Nenhum plano de ação com você nesta pesquisa'}
              subtitle={
                isAdmin
                  ? 'Crie um plano a partir dos resultados para acompanhar as ações com o time.'
                  : 'Aqui aparecem os planos que você criou ou de que é responsável.'
              }
              action={
                canCreate
                  ? { label: 'Criar plano de ação', onClick: () => setCreating({ draft: emptyActionPlanDraft() }) }
                  : undefined
              }
            />
          )
        }
        pagination={
          visible.length > 0 ? (
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              variant="aligned-right"
              resultsLabel={`${firstIndex + 1}-${firstIndex + pageRows.length} de ${visible.length}`}
            />
          ) : undefined
        }
      />

      {openedInSurvey && (
        <ActionPlanModal
          key={`${openedInSurvey.plan.id}:${openMode}`}
          plan={openedInSurvey.plan}
          permissions={openedInSurvey.permissions}
          viewer={viewer}
          initialMode={openMode}
          onClose={closePlan}
          onNotify={notify}
        />
      )}
      {creating && (
        <NewActionPlanModal
          surveyId={surveyId}
          viewer={viewer}
          initialDraft={creating.draft}
          duplicatedFrom={creating.duplicatedFrom}
          onClose={() => setCreating(null)}
          onNotify={notify}
        />
      )}
      {deleting && (
        <DeletePlanModal open planName={deleting.name} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />
      )}
      {transferring && (
        <TransferPlanModal
          open
          plan={transferring}
          viewer={viewer}
          onCancel={() => setTransferring(null)}
          onConfirm={confirmTransfer}
        />
      )}
      <ActionPlanFiltersSheet
        key={filtersKey}
        open={filtersOpen}
        applied={{
          responsibleIds: filters.responsibleIds,
          creatorIds: filters.creatorIds,
          statuses: filters.statuses,
          showDeleted: filters.showDeleted,
        }}
        plans={surveyPlans}
        viewer={viewer}
        today={today}
        canSeeDeleted={isAdmin}
        onApply={applyFilters}
        onClose={() => setFiltersOpen(false)}
      />
      <ActionPlanToast message={toast} onDismiss={dismiss} />
    </section>
  );
}
