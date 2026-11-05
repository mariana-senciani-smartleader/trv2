import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Badge,
  Button,
  ContentContainer,
  DatePicker,
  DropdownMenu,
  EmptyState,
  Icon,
  Input,
  ModuleHeader,
  Pagination,
  Popover,
  Select,
  Table,
  Tooltip,
  type SortChange,
  type TableColumn,
} from '@smartleader/ui';
import { useDevMode } from '../../../../hooks/useDevMode';
import { useProfile } from '../../../../hooks/useProfile';
import { SurveyUnavailable } from '../components/SurveyUnavailable';
import { STATUS_BADGES } from '../components/statusTags';
import { getSurveyList, prototypeSurveyListOrder } from '../data/drafts';
import { surveyActionPlanPath, surveySectionPath } from '../paths';
import {
  DEFAULT_SURVEY_LIST_SORT,
  EMPTY_SURVEY_LIST_FILTERS,
  SURVEY_STATUSES,
  SURVEY_STATUS_LABELS,
  SURVEY_TYPES,
  SURVEY_TYPE_LABELS,
  filterSurveyList,
  formatIsoDate,
  formatSurveyOrder,
  formatSurveyPeriod,
  fromIsoDate,
  hasSurveyListFilters,
  sortSurveyList,
  toIsoDate,
  type SurveyListFilters,
  type SurveyListSort,
  type SurveyListSortKey,
} from '../rules';
import type { SurveyListItem, SurveyStatus, SurveyType } from '../types';
import styles from './SurveyListView.module.css';

const PAGE_SIZE = 10;
const SORT_KEYS: readonly SurveyListSortKey[] = ['name', 'createdAt', 'period', 'order', 'status'];

const TYPE_OPTIONS = [
  { value: 'all', label: 'Todos os tipos' },
  ...SURVEY_TYPES.map((type) => ({ value: type, label: SURVEY_TYPE_LABELS[type] })),
];
const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos os status' },
  ...SURVEY_STATUSES.map((status) => ({ value: status, label: SURVEY_STATUS_LABELS[status] })),
];

function parseType(value: string): SurveyType | null {
  return SURVEY_TYPES.find((type) => type === value) ?? null;
}

function parseStatus(value: string): SurveyStatus | null {
  return SURVEY_STATUSES.find((status) => status === value) ?? null;
}

function parseSortKey(value: string): SurveyListSortKey | undefined {
  return SORT_KEYS.find((key) => key === value);
}

/** Texto do botão "Período" · mostra o intervalo escolhido. */
function periodTriggerLabel(from: string | null, to: string | null): string {
  if (from && to) return `${formatIsoDate(from)} a ${formatIsoDate(to)}`;
  if (from) return `A partir de ${formatIsoDate(from)}`;
  if (to) return `Até ${formatIsoDate(to)}`;
  return 'Período';
}

/**
 * Lista de pesquisas · "Módulo Pesquisa" do Smartleader atual com os componentes
 * do DS: `ModuleHeader`, `Input`/`Select`/`Popover` na barra de filtros e a
 * `Table` com seleção, ordenação e `Pagination`. A linha abre o construtor.
 */
export default function SurveyListView() {
  const { currentProfile } = useProfile();
  const navigate = useNavigate();
  const result = useMemo(() => getSurveyList(currentProfile), [currentProfile]);
  const [filters, setFilters] = useState<SurveyListFilters>(EMPTY_SURVEY_LIST_FILTERS);
  /* `null` = sem ordenação escolhida · a lista usa a padrão e nenhum cabeçalho fica ativo. */
  const [sort, setSort] = useState<SurveyListSort | null>(null);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [periodOpen, setPeriodOpen] = useState(false);

  /*
   * Atalhos do protótipo pra validar o card 86ajjn4zq ficam SÓ no modo dev
   * (`npm run dev`), pra não mudar o fluxo da lista (#94/#96) no build publicado
   * (revisão do Bruno no #102, 19/10/2026): e-NPS ativas no topo e a linha que não
   * está em construção abrindo Resultados > Plano de ação.
   */
  const { isDevMode } = useDevMode();
  const items = useMemo(() => (result.status === 'ok' ? result.items : []), [result]);
  const visible = useMemo(() => {
    const filtered = filterSurveyList(items, filters);
    if (sort) return sortSurveyList(filtered, sort);
    return isDevMode ? prototypeSurveyListOrder(filtered) : sortSurveyList(filtered, DEFAULT_SURVEY_LIST_SORT);
  }, [items, filters, sort, isDevMode]);

  const header = (
    <ModuleHeader title="Módulo Pesquisa" subtitle="Gerencie todas as suas pesquisas de maneira rápida." />
  );

  if (result.status !== 'ok') {
    return (
      <>
        {header}
        <div className={styles.section}>
          <SurveyUnavailable reason="denied" scope="list" />
        </div>
      </>
    );
  }

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageRows = visible.slice(firstIndex, firstIndex + PAGE_SIZE);

  const updateFilters = (patch: Partial<SurveyListFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };
  const clearFilters = () => {
    setFilters(EMPTY_SURVEY_LIST_FILTERS);
    setPage(1);
  };
  const changeSort = (change: SortChange) => {
    const key = parseSortKey(change.key);
    setSort(key && change.direction ? { key, direction: change.direction } : null);
  };
  /* A linha abre a pesquisa, como no #94/#96 · no modo dev, a que não está em
     construção abre Resultados > Plano de ação (atalho de validação do 86ajjn4zq). */
  const opensActionPlan = (item: SurveyListItem) => isDevMode && item.status !== 'draft';
  const openSurvey = (item: SurveyListItem) =>
    navigate(opensActionPlan(item) ? surveyActionPlanPath(item.id) : surveySectionPath(item.id, 'settings'));

  const columns: TableColumn<SurveyListItem>[] = [
    {
      key: 'name',
      header: 'Pesquisas',
      sortable: true,
      render: (item) => (
        <div className={styles.nameCell}>
          <span className={styles.name}>{item.name}</span>
          <span className={styles.type}>
            <strong className={styles.typeLabel}>Tipo:</strong> {SURVEY_TYPE_LABELS[item.type]}
          </span>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Data de criação',
      sortable: true,
      width: 210,
      render: (item) => formatIsoDate(item.createdAt),
    },
    {
      key: 'period',
      header: 'Período',
      sortable: true,
      width: 290,
      render: (item) => formatSurveyPeriod(item.period),
    },
    {
      key: 'order',
      header: 'Ordenação',
      sortable: true,
      width: 150,
      render: (item) => formatSurveyOrder(item.order),
    },
    /* Status e Ações calibradas pra que, com a tabela dentro do ContentContainer,
       data, período, ordenação, status e o menu caiam nas posições do print. */
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      width: 168,
      render: (item) => (
        <Badge type="pill-color" size="sm" color={STATUS_BADGES[item.status]}>
          {SURVEY_STATUS_LABELS[item.status]}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Ações',
      align: 'center',
      width: 148,
      /* O clique no menu não pode abrir a linha (o portal do menu borbulha pela árvore do React). */
      render: (item) => (
        <span className={styles.actionsCell} onClick={(event) => event.stopPropagation()}>
          <DropdownMenu
            trigger={
              <Button variant="tertiary" size="sm" iconOnly aria-label={`Ações da ${item.name}`}>
                <Icon name="dots-vertical" size={20} />
              </Button>
            }
            items={[
              opensActionPlan(item)
                ? {
                    id: 'action-plan',
                    label: 'Ver planos de ação',
                    icon: <Icon name="presentation-chart-01" size={16} />,
                    onSelect: () => openSurvey(item),
                  }
                : {
                    id: 'edit',
                    label: 'Editar pesquisa',
                    icon: <Icon name="edit-01" size={16} />,
                    onSelect: () => openSurvey(item),
                  },
            ]}
          />
        </span>
      ),
    },
  ];

  const filtered = hasSurveyListFilters(filters);

  return (
    <>
      {header}

      {/* Cartão de filtros sobre a borda do hero, como o cartão de abas do ModuleHeader. */}
      <div className={styles.toolbarCard}>
        <div className={styles.toolbarCardInner}>
          <div className={styles.toolbar}>
            <div className={styles.search}>
              <Input
                id="survey-list-search"
                size="sm"
                aria-label="Buscar uma pesquisa"
                placeholder="Buscar uma pesquisa"
                value={filters.query}
                onChange={(event) => updateFilters({ query: event.target.value })}
                iconLeading={<Icon name="search-md" size={20} />}
              />
            </div>
            <div className={styles.typeFilter}>
              <Select
                id="survey-list-type"
                size="sm"
                ariaLabel="Tipo de pesquisa"
                placeholder="Tipo de pesquisa"
                searchable={false}
                options={TYPE_OPTIONS}
                value={filters.type ?? ''}
                onChange={(value) => updateFilters({ type: parseType(value) })}
              />
            </div>
            <div className={styles.statusFilter}>
              <Select
                id="survey-list-status"
                size="sm"
                ariaLabel="Status"
                placeholder="Status"
                searchable={false}
                options={STATUS_OPTIONS}
                value={filters.status ?? ''}
                onChange={(value) => updateFilters({ status: parseStatus(value) })}
              />
            </div>
            <div className={styles.periodTrigger}>
              <Popover
                open={periodOpen}
                onOpenChange={setPeriodOpen}
                placement="bottom-start"
                trigger={
                  <Button variant="secondary" size="sm" iconTrailing={<Icon name="chevron-down" size={20} />}>
                    {periodTriggerLabel(filters.periodFrom, filters.periodTo)}
                  </Button>
                }
              >
                <div className={styles.periodPanel}>
                  <DatePicker
                    id="survey-list-period-from"
                    label="De"
                    value={filters.periodFrom ? fromIsoDate(filters.periodFrom) : null}
                    onChange={(date) => updateFilters({ periodFrom: date ? toIsoDate(date) : null })}
                  />
                  <DatePicker
                    id="survey-list-period-to"
                    label="Até"
                    value={filters.periodTo ? fromIsoDate(filters.periodTo) : null}
                    onChange={(date) => updateFilters({ periodTo: date ? toIsoDate(date) : null })}
                  />
                  <div className={styles.periodActions}>
                    <Button
                      variant="link-gray"
                      size="sm"
                      disabled={!filters.periodFrom && !filters.periodTo}
                      onClick={() => updateFilters({ periodFrom: null, periodTo: null })}
                    >
                      Limpar período
                    </Button>
                  </div>
                </div>
              </Popover>
            </div>

            <div className={styles.toolbarTrailing}>
              {/* `duo` = desenho Untitled (setas ⇅) · o `single` vira o StretchVertical do Lucide. */}
              {/* Em barra estreita o rótulo some (container query) e fica só o ícone ·
                  o nome continua no aria-label e no tooltip. */}
              <Tooltip text="Ordenação de pesquisas">
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label="Ordenação de pesquisas"
                  iconLeading={<Icon name="switch-vertical-01" variant="duo" size={20} />}
                >
                  <span className={styles.sortLabel}>Ordenação de pesquisas</span>
                </Button>
              </Tooltip>
              <Button variant="primary" size="sm" iconLeading={<Icon name="plus" size={20} />}>
                Nova pesquisa
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <ContentContainer>
          <Table<SurveyListItem>
            columns={columns}
            data={pageRows}
            rowKey="id"
            selectable
            selectedRowIds={selectedIds}
            onSelectionChange={setSelectedIds}
            sortKey={sort?.key}
            sortDirection={sort?.direction}
            onSortChange={changeSort}
            onRowClick={openSurvey}
            empty={
              <EmptyState
                icon={<Icon name="clipboard-check" size={24} />}
                title={filtered ? 'Nenhuma pesquisa encontrada' : 'Nenhuma pesquisa criada'}
                subtitle={
                  filtered
                    ? 'Ajuste a busca ou os filtros para ver mais pesquisas.'
                    : 'Crie a primeira pesquisa para começar a ouvir a equipe.'
                }
                action={filtered ? { label: 'Limpar filtros', onClick: clearFilters } : undefined}
              />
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
        </ContentContainer>
      </div>
    </>
  );
}
