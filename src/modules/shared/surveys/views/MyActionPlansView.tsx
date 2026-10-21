import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
  Alert,
  Button,
  ContentContainer,
  EmptyState,
  Icon,
  Input,
  ModuleHeader,
  Pagination,
  ProgressBar,
  Table,
  type SortChange,
  type TableColumn,
} from '@smartleader/ui';
import { useProfile } from '../../../../hooks/useProfile';
import { ActionPlanModal } from '../components/action-plan/ActionPlanModal';
import { ActionPlanStatusBadge } from '../components/action-plan/ActionPlanStatusBadge';
import { ActionPlanToast } from '../components/action-plan/ActionPlanToast';
import { PersonLabel } from '../components/action-plan/PersonLabel';
import { useActionPlanToast } from '../components/action-plan/useActionPlanToast';
import { QuestionFilter, type QuestionFilterOption } from '../components/QuestionFilter';
import { actionPlanViewerFor, lookupActionPlan, planPersonName, todayIso, useActionPlans } from '../data/action-plans';
import { getSurveyName } from '../data/surveys';
import { myActionPlansPath } from '../paths';
import {
  ACTION_PLAN_STATUSES,
  ACTION_PLAN_STATUS_LABELS,
  EMPTY_MY_ACTION_PLANS_FILTERS,
  filterMyActionPlans,
  formatIsoDate,
  hasMyActionPlansFilters,
  isActionPlanStatus,
  sortActionPlans,
  sortMyActionPlansDefault,
  type ActionPlanSort,
  type ActionPlanSortKey,
  type MyActionPlansFilters,
} from '../rules';
import type { ActionPlan, ActionPlanViewer } from '../types';
import styles from './MyActionPlansView.module.css';

const PAGE_SIZE = 10;

/** Colunas que ordenam · a chave da coluna é a chave de ordenação. */
const SORT_KEYS: readonly ActionPlanSortKey[] = ['name', 'creator', 'completion', 'endsAt', 'status'];

function parseSortKey(value: string): ActionPlanSortKey | undefined {
  return SORT_KEYS.find((key) => key === value);
}

const STATUS_OPTIONS: QuestionFilterOption[] = ACTION_PLAN_STATUSES.map((status) => ({
  value: status,
  label: ACTION_PLAN_STATUS_LABELS[status],
}));

function surveyLabel(surveyId: string): string {
  return getSurveyName(surveyId) ?? 'Pesquisa removida';
}

/** Opções de um filtro · os valores dos planos dados, sem repetir, em ordem alfabética. */
function facetOptions(
  plans: readonly ActionPlan[],
  pick: (plan: ActionPlan) => string,
  labelOf: (value: string) => string,
): QuestionFilterOption[] {
  return [...new Set(plans.map(pick))]
    .map((value) => ({ value, label: labelOf(value) }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
}

/**
 * "Meus planos de ação" (card 86ajjn4zq) · a porta de entrada de quem é responsável
 * por plano e não gerencia a pesquisa (o colaborador cai aqui pelo menu Pesquisas
 * e pelo link do e-mail e da pendência). Lista os planos de que a pessoa é
 * responsável, de qualquer pesquisa; a linha abre o mesmo modal do plano.
 */
export default function MyActionPlansView() {
  const { currentProfile } = useProfile();
  const viewer = actionPlanViewerFor(currentProfile);
  return (
    <>
      <ModuleHeader title="Meus planos de ação" subtitle="Os planos de ação das pesquisas em que você é responsável." />
      <div className={styles.section}>
        {viewer ? (
          <MyActionPlansContent key={currentProfile} viewer={viewer} />
        ) : (
          <ContentContainer>
            <EmptyState
              icon={<Icon name="lock-01" size={24} />}
              title="Sem planos de ação neste perfil"
              subtitle="Planos de ação ficam com as pessoas da empresa que são responsáveis por eles."
            />
          </ContentContainer>
        )}
      </div>
    </>
  );
}

function MyActionPlansContent({ viewer }: { viewer: ActionPlanViewer }) {
  const { planId } = useParams();
  const navigate = useNavigate();
  const allPlans = useActionPlans();
  const [filters, setFilters] = useState<MyActionPlansFilters>(EMPTY_MY_ACTION_PLANS_FILTERS);
  const [sort, setSort] = useState<ActionPlanSort | null>(null);
  const [page, setPage] = useState(1);
  const { toast, notify, dismiss } = useActionPlanToast();
  const today = todayIso();

  /* Sem cabeçalho escolhido, o que pede ação vem antes (sortMyActionPlansDefault). */
  const mine = useMemo(() => {
    const filtered = filterMyActionPlans(allPlans, viewer, filters, { today, surveyNameOf: surveyLabel });
    return sort
      ? sortActionPlans(filtered, sort, { today, nameOf: planPersonName })
      : sortMyActionPlansDefault(filtered, today);
  }, [allPlans, viewer, filters, sort, today]);
  /* Opções de cada filtro = valores dos meus planos, sem o próprio filtro aplicado. */
  const surveyOptions = useMemo(
    () =>
      facetOptions(
        filterMyActionPlans(allPlans, viewer, { ...filters, surveyIds: [], query: '' }, { today, surveyNameOf: surveyLabel }),
        (plan) => plan.surveyId,
        surveyLabel,
      ),
    [allPlans, viewer, filters, today],
  );
  const creatorOptions = useMemo(
    () =>
      facetOptions(
        filterMyActionPlans(allPlans, viewer, { ...filters, creatorIds: [], query: '' }, { today, surveyNameOf: surveyLabel }),
        (plan) => plan.creatorId,
        planPersonName,
      ),
    [allPlans, viewer, filters, today],
  );

  const updateFilters = (patch: Partial<MyActionPlansFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };
  const clearFilters = () => {
    setFilters(EMPTY_MY_ACTION_PLANS_FILTERS);
    setPage(1);
  };
  const changeSort = (change: SortChange) => {
    const key = parseSortKey(change.key);
    setSort(key && change.direction ? { key, direction: change.direction } : null);
  };

  const totalPages = Math.max(1, Math.ceil(mine.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageRows = mine.slice(firstIndex, firstIndex + PAGE_SIZE);

  const opened = planId ? lookupActionPlan(allPlans, planId, viewer) : null;
  const closePlan = () => navigate(myActionPlansPath());

  const columns: TableColumn<ActionPlan>[] = [
    {
      key: 'name',
      header: 'Plano',
      sortable: true,
      /* Só o Plano cresce e quebra linha · as outras no tamanho do conteúdo, pra caber
         a 1200px sem rolar (revisão do Bruno no #102, 21/10/2026). */
      wrap: true,
      render: (plan) => (
        <div className={styles.nameCell}>
          <span className={styles.name}>{plan.name}</span>
          <span className={styles.survey}>
            <strong className={styles.surveyLabel}>Pesquisa:</strong> {surveyLabel(plan.surveyId)}
          </span>
        </div>
      ),
    },
    {
      key: 'creator',
      header: 'Criado por',
      sortable: true,
      render: (plan) => <PersonLabel personId={plan.creatorId} />,
    },
    {
      /* Ordena pela fração concluída, que é o que a barra mostra. */
      key: 'completion',
      header: 'Atividades',
      sortable: true,
      dense: true,
      /* Barra do DS com as atividades concluídas sobre o total (Victor, 14/10/2026) ·
         a contagem ao lado diz quantas são, coisa que só a barra não diz. */
      render: (plan) => {
        const done = plan.activities.filter((activity) => activity.progress >= 100).length;
        const total = plan.activities.length;
        return (
          <div className={styles.progressCell}>
            <div className={styles.progressBar}>
              <ProgressBar
                value={done}
                max={total}
                label={`${done} de ${total} ${total === 1 ? 'atividade concluída' : 'atividades concluídas'}`}
              />
            </div>
            <span className={styles.progressValue} aria-hidden="true">
              {done} de {total}
            </span>
          </div>
        );
      },
    },
    {
      key: 'endsAt',
      header: 'Data de entrega',
      sortable: true,
      dense: true,
      render: (plan) => formatIsoDate(plan.endsAt),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      dense: true,
      render: (plan) => <ActionPlanStatusBadge plan={plan} today={today} />,
    },
  ];

  return (
    <>
      {planId && opened?.status !== 'ok' && (
        <div className={styles.notice}>
          <Alert
            color="warning"
            title="Este plano de ação não está mais com você"
            description="Ele pode ter sido transferido para outra pessoa ou excluído."
            actions={
              <Button variant="link-color" size="sm" onClick={closePlan}>
                Ver meus planos
              </Button>
            }
          />
        </div>
      )}

      <ContentContainer>
        <Table<ActionPlan>
          header={
            <div className={styles.tableHeader}>
              <h2 className={styles.tableTitle}>
                {mine.length === 1 ? '1 plano com você' : `${mine.length} planos com você`}
              </h2>
              {/* Um filtro por coluna, como na tabela da pesquisa (Victor, 14/10/2026). */}
              <div className={styles.tableControls}>
                <div className={styles.columnFilter}>
                  <QuestionFilter
                    id="my-action-plans-surveys"
                    options={surveyOptions}
                    value={filters.surveyIds}
                    onChange={(surveyIds) => updateFilters({ surveyIds })}
                    placeholder="Todas as pesquisas"
                    filterLabel="Filtrar por pesquisa"
                    groupLabel="Pesquisas"
                    selectAllLabel="Selecionar todas"
                  />
                </div>
                <div className={styles.columnFilter}>
                  <QuestionFilter
                    id="my-action-plans-creators"
                    options={creatorOptions}
                    value={filters.creatorIds}
                    onChange={(creatorIds) => updateFilters({ creatorIds })}
                    placeholder="Todos os criadores"
                    filterLabel="Filtrar por quem criou"
                    groupLabel="Criado por"
                    selectAllLabel="Selecionar todos"
                  />
                </div>
                <div className={styles.columnFilter}>
                  <QuestionFilter
                    id="my-action-plans-statuses"
                    options={STATUS_OPTIONS}
                    value={filters.statuses}
                    onChange={(values) => updateFilters({ statuses: values.filter(isActionPlanStatus) })}
                    placeholder="Todos os status"
                    filterLabel="Filtrar por status"
                    groupLabel="Status"
                    selectAllLabel="Selecionar todos"
                  />
                </div>
                <div className={styles.search}>
                  <Input
                    id="my-action-plans-search"
                    size="sm"
                    aria-label="Buscar plano ou pesquisa"
                    placeholder="Buscar plano ou pesquisa"
                    value={filters.query}
                    onChange={(event) => updateFilters({ query: event.target.value })}
                    iconLeading={<Icon name="search-md" size={20} />}
                  />
                </div>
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
          onRowClick={(plan) => navigate(myActionPlansPath(plan.id))}
          empty={
            hasMyActionPlansFilters(filters) ? (
              <EmptyState
                icon={<Icon name="file-search-02" size={24} />}
                title="Nenhum plano encontrado"
                subtitle="Ajuste a busca ou os filtros para ver seus planos."
                action={{ label: 'Limpar filtros', onClick: clearFilters }}
              />
            ) : (
              <EmptyState
                icon={<Icon name="presentation-chart-01" size={24} />}
                title="Nenhum plano de ação com você"
                subtitle="Quando alguém escolher você como responsável por um plano de ação, ele aparece aqui."
              />
            )
          }
          pagination={
            mine.length > 0 ? (
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
                variant="aligned-right"
                resultsLabel={`${firstIndex + 1}-${firstIndex + pageRows.length} de ${mine.length}`}
              />
            ) : undefined
          }
        />
      </ContentContainer>

      {opened?.status === 'ok' && (
        <ActionPlanModal
          key={opened.plan.id}
          plan={opened.plan}
          permissions={opened.permissions}
          viewer={viewer}
          initialMode="view"
          surveyName={surveyLabel(opened.plan.surveyId)}
          onClose={closePlan}
          onNotify={notify}
        />
      )}
      <ActionPlanToast message={toast} onDismiss={dismiss} />
    </>
  );
}
