import { useMemo, useState, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  Button,
  DropdownMenu,
  EmptyState,
  Icon,
  Input,
  Pagination,
  Select,
  Table,
  Toggle,
  type DropdownMenuItem,
  type SortChange,
  type TableColumn,
} from '@smartleader/ui';
import { useProfile } from '../../../../hooks/useProfile';
import {
  loadDashboardVisibility,
  recordDashboardVisibilityEvent,
  saveDashboardVisibility,
} from '../data/dashboard-visibility';
import { EVALUATIONS, type Evaluation } from '../data/evaluations';
import { evaluationResultsPath } from '../paths';
import {
  buildSavedEvent,
  canConfigureDashboard,
  type DashboardVisibilityConfig,
} from '../rules/dashboard-visibility';
import {
  STATUS_FILTER_LABELS,
  filterEvaluations,
  formatDate,
  formatGoal,
  parseSortKey,
  parseStatusFilter,
  sortEvaluations,
  type EvaluationSortKey,
  type EvaluationStatusFilter,
} from '../rules/evaluation-list';
import { DashboardVisibilitySheet } from './DashboardVisibilitySheet';
import styles from './EvaluationCyclesPanel.module.css';

const PAGE_SIZE = 10;

const STATUS_OPTIONS = (Object.keys(STATUS_FILTER_LABELS) as EvaluationStatusFilter[]).map((value) => ({
  value,
  label: STATUS_FILTER_LABELS[value],
}));

type ReleaseField = 'evaluationReleased' | 'scoresReleased';

/**
 * A linha inteira abre a dashboard (`onRowClick`), então os controles dentro dela
 * seguram o clique · senão ligar uma chave ou usar o menu de ações também navega.
 * O menu é portado, mas o evento sintético sobe pela árvore do React até aqui.
 */
function stopRowClick(event: MouseEvent<HTMLElement>) {
  event.stopPropagation();
}

/**
 * Painel da aba Ciclo avaliativo · cabeçalho com as ações, busca + filtro de status
 * e a tabela dos ciclos. Configurações > Controle de visualização da dashboard
 * abre o painel de blocos por perfil; a linha (e Ver dashboard) abre a dashboard. Geral, Nova Avaliação e os outros itens do menu ainda são só visuais. Os toggles de liberação mudam o estado local do mock.
 */
export function EvaluationCyclesPanel() {
  const { currentProfile } = useProfile();
  const navigate = useNavigate();
  const [evaluations, setEvaluations] = useState<Evaluation[]>(EVALUATIONS);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<EvaluationStatusFilter>('active');
  const [sort, setSort] = useState<{ key: EvaluationSortKey; direction: 'asc' | 'desc' } | null>(null);
  const [page, setPage] = useState(1);
  const [visibility, setVisibility] = useState<DashboardVisibilityConfig>(loadDashboardVisibility);
  const [visibilityDraft, setVisibilityDraft] = useState<DashboardVisibilityConfig>(visibility);
  const [visibilityOpen, setVisibilityOpen] = useState(false);

  const visible = useMemo(
    () => sortEvaluations(filterEvaluations(evaluations, { query, status }), sort),
    [evaluations, query, status, sort],
  );
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  /* Página derivada · nunca passa da última quando o filtro encolhe a lista. */
  const currentPage = Math.min(page, totalPages);
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const from = visible.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const to = Math.min(currentPage * PAGE_SIZE, visible.length);

  function handleQueryChange(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleStatusChange(value: string) {
    const next = parseStatusFilter(value);
    if (!next) return;
    setStatus(next);
    setPage(1);
  }

  function handleSortChange({ key, direction }: SortChange) {
    const sortKey = parseSortKey(key);
    setSort(sortKey && direction ? { key: sortKey, direction } : null);
  }

  /* O rascunho nasce do salvo a cada abertura · fechar sem salvar descarta. */
  function openVisibilitySheet() {
    setVisibilityDraft(visibility);
    setVisibilityOpen(true);
  }

  function saveVisibility() {
    recordDashboardVisibilityEvent(buildSavedEvent(visibility, visibilityDraft));
    saveDashboardVisibility(visibilityDraft);
    setVisibility(visibilityDraft);
    setVisibilityOpen(false);
  }

  /* Cenário 3 do card: a opção de visibilidade só existe pra quem pode configurar. */
  const settingsItems: DropdownMenuItem[] = [
    { id: 'general', label: 'Geral', icon: <Icon name="settings-01" size={16} /> },
    ...(canConfigureDashboard(currentProfile)
      ? [
          {
            id: 'dashboard-visibility',
            label: 'Controle de visualização da dashboard',
            icon: <Icon name="eye" size={16} />,
            onSelect: openVisibilitySheet,
          },
        ]
      : []),
  ];

  function toggleRelease(id: string, field: ReleaseField, checked: boolean) {
    setEvaluations((current) =>
      current.map((evaluation) => (evaluation.id === id ? { ...evaluation, [field]: checked } : evaluation)),
    );
  }

  /* Com rótulo visível, o Toggle do DS usa o "Sim"/"Não" como nome acessível · o
     contexto vem do cabeçalho da coluna. */
  function releaseToggle(row: Evaluation, field: ReleaseField) {
    const checked = row[field];
    return (
      <span className={styles.cellControl} onClick={stopRowClick}>
        <Toggle
          size="sm"
          checked={checked}
          label={checked ? 'Sim' : 'Não'}
          onChange={(next) => toggleRelease(row.id, field, next)}
        />
      </span>
    );
  }

  const columns: TableColumn<Evaluation>[] = [
    {
      key: 'name',
      header: 'Avaliação',
      sortable: true,
      render: (row) => (
        /* O link fica pra teclado, botão do meio e "abrir em nova aba" · o clique
           comum para aqui pra linha não navegar de novo. */
        <Link to={evaluationResultsPath(row.id)} className={styles.nameLink} onClick={stopRowClick}>
          {row.name}
        </Link>
      ),
    },
    { key: 'createdAt', header: 'Criação', sortable: true, width: 130, render: (row) => formatDate(row.createdAt) },
    {
      key: 'updatedAt',
      header: 'Última atualização',
      sortable: true,
      width: 172,
      render: (row) => formatDate(row.updatedAt),
    },
    {
      key: 'evaluationReleased',
      header: 'Liberar avaliação',
      sortable: true,
      width: 164,
      render: (row) => releaseToggle(row, 'evaluationReleased'),
    },
    {
      key: 'scoresReleased',
      header: 'Liberar notas',
      sortable: true,
      width: 144,
      render: (row) => releaseToggle(row, 'scoresReleased'),
    },
    {
      key: 'nominations',
      header: 'Indicações',
      sortable: true,
      width: 142,
      render: (row) => (row.nominations === null ? '—' : row.nominations),
    },
    { key: 'goal', header: 'Meta', sortable: true, width: 104, render: (row) => formatGoal(row.goal) },
    {
      key: 'actions',
      header: 'Ações',
      align: 'center',
      width: 68,
      render: (row) => (
        <span className={styles.cellControl} onClick={stopRowClick}>
          <DropdownMenu
            triggerLabel={`Ações da avaliação ${row.name}`}
            items={[
              { id: 'edit', label: 'Editar', icon: <Icon name="edit-05" size={16} /> },
              {
                id: 'dashboard',
                label: 'Ver dashboard',
                icon: <Icon name="bar-chart-square-02" size={16} />,
                onSelect: () => navigate(evaluationResultsPath(row.id)),
              },
              { id: 'duplicate', label: 'Duplicar', icon: <Icon name="copy-06" size={16} /> },
              { type: 'separator' },
              { id: 'delete', label: 'Excluir', icon: <Icon name="trash-03" size={16} />, destructive: true },
            ]}
          />
        </span>
      ),
    },
  ];

  return (
    <section aria-labelledby="evaluation-cycles-title">
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id="evaluation-cycles-title" className={styles.title}>
            Avaliações
          </h2>
          <p className={styles.subtitle}>Crie, configure e acompanhe os ciclos avaliativos da empresa.</p>
        </div>
        <div className={styles.actions}>
          <DropdownMenu
            items={settingsItems}
            trigger={
              <Button variant="secondary" size="sm" iconLeading={<Icon name="settings-01" size={20} />}>
                Configurações
              </Button>
            }
          />
          <Button variant="primary" size="sm" iconLeading={<Icon name="plus" size={20} />}>
            Nova Avaliação
          </Button>
        </div>
      </header>

      <div className={styles.filters}>
        <div className={styles.search}>
          <Input
            type="search"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="Pesquisar pelo nome da avaliação"
            aria-label="Pesquisar pelo nome da avaliação"
            iconTrailing={<Icon name="search-lg" size={20} />}
          />
        </div>
        <div className={styles.status}>
          <Select
            id="evaluation-status-filter"
            ariaLabel="Filtrar por status"
            searchable={false}
            options={STATUS_OPTIONS}
            value={status}
            onChange={handleStatusChange}
          />
        </div>
      </div>

      <Table
        size="sm"
        columns={columns}
        data={pageRows}
        rowKey="id"
        sortKey={sort?.key}
        sortDirection={sort?.direction}
        onSortChange={handleSortChange}
        onRowClick={(row) => navigate(evaluationResultsPath(row.id))}
        empty={
          <EmptyState
            icon={<Icon name="search-lg" size={24} />}
            title="Nenhuma avaliação encontrada"
            subtitle="Ajuste a busca ou o filtro de status para ver outros ciclos."
          />
        }
        pagination={
          visible.length > 0 ? (
            <Pagination
              variant="aligned-right"
              page={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              resultsLabel={`${from}-${to} de ${visible.length}`}
            />
          ) : undefined
        }
      />

      <DashboardVisibilitySheet
        open={visibilityOpen}
        saved={visibility}
        draft={visibilityDraft}
        onDraftChange={setVisibilityDraft}
        onSave={saveVisibility}
        onClose={() => setVisibilityOpen(false)}
      />
    </section>
  );
}
