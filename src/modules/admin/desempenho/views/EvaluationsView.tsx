import { useMemo, useState } from 'react';
import {
  Button,
  EmptyState,
  Icon,
  Input,
  Select,
  SubHeader,
  Table,
  Toggle,
  type SortDirection,
  type TableColumn,
} from '@smartleader/ui';
import EvaluationSettingsModal from '../components/EvaluationSettingsModal';
import {
  EVALUATION_ROWS,
  formatEvaluationDate,
  formatGoalsWeight,
} from '../data/evaluations';
import { useEvaluationSettings } from '../hooks/useEvaluationSettings';
import type { EvaluationRow, EvaluationStatusFilter } from '../types';
import styles from './EvaluationsView.module.css';

/* Abas do painel · não estão no menu lateral, então estado local aqui não é
   roteamento soft. O SubHeader identifica a aba pelo label. */
const CYCLE_TAB = 'Ciclo avaliativo';
const REPORTS_TAB = 'Relatórios';
const PANEL_TABS = [CYCLE_TAB, REPORTS_TAB];

const STATUS_OPTIONS: { value: EvaluationStatusFilter; label: string }[] = [
  { value: 'active', label: 'Ativas' },
  { value: 'inactive', label: 'Inativas' },
  { value: 'all', label: 'Todas' },
];

type SortableKey = 'name' | 'createdAt' | 'releasedEvaluation' | 'releasedScores' | 'nominations' | 'goalsWeight';

function isStatusFilter(value: string): value is EvaluationStatusFilter {
  return STATUS_OPTIONS.some((option) => option.value === value);
}

function compare(a: EvaluationRow, b: EvaluationRow, key: SortableKey): number {
  const left = a[key];
  const right = b[key];
  if (typeof left === 'string' && typeof right === 'string') {
    return left.localeCompare(right, 'pt-BR');
  }
  return Number(left) - Number(right);
}

export default function EvaluationsView() {
  const [panelTab, setPanelTab] = useState(CYCLE_TAB);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<EvaluationStatusFilter>('active');
  const [sortKey, setSortKey] = useState<SortableKey | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  /* Sequência de abertura · reseta o draft do modal a cada abertura via key. */
  const [settingsRun, setSettingsRun] = useState(0);
  /* Os toggles da tabela são mock · o override por linha vive aqui. */
  const [releaseOverrides, setReleaseOverrides] = useState<
    Record<string, { evaluation?: boolean; scores?: boolean }>
  >({});

  const { settings, save } = useEvaluationSettings();

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    let list = EVALUATION_ROWS.filter((row) => {
      if (status === 'active' && !row.active) return false;
      if (status === 'inactive' && row.active) return false;
      return true;
    });

    if (term) list = list.filter((row) => row.name.toLowerCase().includes(term));

    list = list.map((row) => {
      const override = releaseOverrides[row.id];
      if (!override) return row;
      return {
        ...row,
        releasedEvaluation: override.evaluation ?? row.releasedEvaluation,
        releasedScores: override.scores ?? row.releasedScores,
      };
    });

    if (!sortKey || !sortDirection) return list;
    const factor = sortDirection === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => compare(a, b, sortKey) * factor);
  }, [query, status, sortKey, sortDirection, releaseOverrides]);

  function toggleRelease(id: string, field: 'evaluation' | 'scores', value: boolean) {
    setReleaseOverrides((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  }

  const columns: TableColumn<EvaluationRow>[] = [
    {
      key: 'name',
      header: 'Avaliação',
      sortable: true,
      render: (row) => <span className={styles.strong}>{row.name}</span>,
    },
    {
      key: 'createdAt',
      header: 'Data',
      sortable: true,
      render: (row) => {
        const { date, time } = formatEvaluationDate(row.createdAt);
        return (
          <span className={styles.stacked}>
            <span>{date}</span>
            <span>{time}</span>
          </span>
        );
      },
    },
    {
      key: 'releasedEvaluation',
      header: 'Liberar aval',
      sortable: true,
      render: (row) => (
        <span className={styles.toggleCell}>
          <Toggle
            checked={row.releasedEvaluation}
            onChange={(checked) => toggleRelease(row.id, 'evaluation', checked)}
            aria-label={`Liberar avaliação de ${row.name}`}
          />
          <span className={styles.toggleLabel}>{row.releasedEvaluation ? 'Sim' : 'Não'}</span>
        </span>
      ),
    },
    {
      key: 'releasedScores',
      header: 'Liberar notas',
      sortable: true,
      render: (row) => (
        <Toggle
          checked={row.releasedScores}
          onChange={(checked) => toggleRelease(row.id, 'scores', checked)}
          aria-label={`Liberar notas de ${row.name}`}
        />
      ),
    },
    {
      key: 'nominations',
      header: 'Indicações',
      sortable: true,
      render: (row) =>
        row.nominations > 0 ? (
          <span
            className={styles.nominations}
            title={`${row.nominations} indicação(ões) pendente(s)`}
          >
            <Icon name="corner-up-right" variant="single" size={18} strokeWidth={1.75} />
            <span className={styles.nominationsCount}>
              {String(row.nominations).padStart(2, '0')}
            </span>
          </span>
        ) : (
          <span className={styles.muted}>—</span>
        ),
    },
    {
      key: 'goalsWeight',
      header: 'Metas',
      sortable: true,
      render: (row) => formatGoalsWeight(row.goalsWeight),
    },
    {
      key: 'report',
      header: '',
      align: 'right',
      width: 72,
      render: (row) => (
        /* Sem ação por enquanto · a tela é a primeira fatia do Desempenho. */
        <Button variant="tertiary" size="sm" iconOnly aria-label={`Relatório de ${row.name}`}>
          <Icon name="file-02" variant="single" size={18} strokeWidth={1.75} />
        </Button>
      ),
    },
  ];

  function openSettings() {
    setSettingsRun((run) => run + 1);
    setSettingsOpen(true);
  }

  return (
    <div className={styles.root}>
      <SubHeader
        variant="tabs"
        tabs={PANEL_TABS.map((label) => ({ label, active: label === panelTab }))}
        onTabClick={setPanelTab}
      >
        {panelTab === CYCLE_TAB ? (
          <div className={styles.panel}>
            <h2 className={styles.title}>Avaliações</h2>

            <div className={styles.toolbar}>
              <div className={styles.search}>
                <Input
                  aria-label="Pesquisar pelo nome da avaliação"
                  placeholder="Pesquisar pelo nome da avaliação"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  iconLeading={
                    <Icon name="search-md" variant="single" size={20} strokeWidth={1.75} />
                  }
                />
              </div>

              <div className={styles.status}>
                <Select
                  id="evaluation-status"
                  options={STATUS_OPTIONS}
                  value={status}
                  onChange={(value) => {
                    if (isStatusFilter(value)) setStatus(value);
                  }}
                />
              </div>

              <div className={styles.actions}>
                <Button
                  variant="secondary"
                  iconLeading={
                    <Icon name="settings-01" variant="single" size={20} strokeWidth={1.75} />
                  }
                  onClick={openSettings}
                >
                  Configurações
                </Button>
                <Button
                  variant="primary"
                  iconLeading={<Icon name="plus" variant="single" size={20} strokeWidth={2} />}
                >
                  Nova Avaliação
                </Button>
              </div>
            </div>

            <Table
              columns={columns}
              data={rows}
              rowKey="id"
              size="sm"
              sortKey={sortKey ?? undefined}
              sortDirection={sortDirection ?? undefined}
              onSortChange={({ key, direction }) => {
                setSortKey(direction ? (key as SortableKey) : null);
                setSortDirection(direction);
              }}
              empty={
                <EmptyState
                  icon={<Icon name="search-md" variant="single" size={24} strokeWidth={1.75} />}
                  title="Nenhuma avaliação encontrada"
                  subtitle="Ajuste a busca ou o filtro de status."
                />
              }
            />
          </div>
        ) : (
          <EmptyState
            icon={<Icon name="bar-chart-04" variant="single" size={24} strokeWidth={1.75} />}
            title="Relatórios em construção"
            subtitle="Os relatórios do ciclo avaliativo ainda não foram migrados pro Nutshell."
          />
        )}
      </SubHeader>

      <EvaluationSettingsModal
        key={settingsRun}
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSave={(next) => {
          save(next);
          setSettingsOpen(false);
        }}
      />
    </div>
  );
}
