import { useState } from 'react';
import {
  Avatar,
  Button,
  EmptyState,
  Icon,
  Input,
  ProgressBar,
  SegmentedControl,
  Select,
  Table,
  type TableColumn,
} from '@smartleader/ui';
import type { EvaluatorProgress } from '../../data/dashboard';
import {
  PROGRESS_GROUPING_LABELS,
  groupProgress,
  honestPercent,
  parseProgressGrouping,
  progressStatus,
  type GroupProgress,
  type LocalScope,
  type ProgressGrouping,
  type ProgressStatus,
} from '../../rules/dashboard';
import { DETAILED_PROGRESS_ID } from './anchors';
import { photoOf } from '../../data/avatars';
import { BlockCard } from './BlockCard';
import { initialsOf, matchesQuery, usePagedRows } from './table-helpers';
import styles from './Dashboard.module.css';

export type StatusFilter = 'all' | ProgressStatus;

const GROUPING_OPTIONS = (Object.keys(PROGRESS_GROUPING_LABELS) as ProgressGrouping[]).map((value) => ({
  value,
  label: PROGRESS_GROUPING_LABELS[value],
}));

function Engagement({ finished, assigned, label }: { finished: number; assigned: number; label: string }) {
  const percent = honestPercent(finished, assigned);
  return (
    <div className={styles.progressCell}>
      <ProgressBar value={percent} label={`Engajamento de ${label}`} />
      <span>{percent}%</span>
    </div>
  );
}

const EVALUATOR_COLUMNS: TableColumn<EvaluatorProgress>[] = [
  {
    key: 'evaluator',
    header: 'Avaliador',
    render: (row) => (
      <div className={styles.person}>
        <Avatar size="sm" src={photoOf(row.name)} initials={initialsOf(row.name)} alt="" />
        <div className={styles.stack}>
          <span className={styles.primaryText}>{row.name}</span>
          <span className={styles.secondaryText}>
            {row.jobRole} · {row.area}
          </span>
        </div>
      </div>
    ),
  },
  /* Finalizadas e Engajamento logo depois do nome: são as colunas que respondem ao bloco e
     não podem ficar atrás da rolagem horizontal a 1200px. */
  { key: 'finished', header: 'Finalizadas', render: (row) => `${row.finished} de ${row.assigned} ${row.assigned === 1 ? 'avaliação' : 'avaliações'}` },
  {
    key: 'engagement',
    header: 'Engajamento',
    render: (row) => <Engagement finished={row.finished} assigned={row.assigned} label={row.name} />,
  },
  { key: 'unit', header: 'Unidade', render: (row) => row.unit },
  { key: 'board', header: 'Diretoria', render: (row) => row.board },
  { key: 'region', header: 'Regional', render: (row) => row.region },
  { key: 'leader', header: 'Líder', render: (row) => (row.isLeader ? 'Sim' : 'Não') },
];

const GROUP_COLUMNS: TableColumn<GroupProgress>[] = [
  {
    key: 'group',
    header: 'Grupo',
    render: (row) => (
      <div className={styles.stack}>
        <span className={styles.primaryText}>{row.name}</span>
        <span className={styles.secondaryText}>Total de colaboradores: {row.people}</span>
      </div>
    ),
  },
  { key: 'finished', header: 'Finalizadas', render: (row) => `${row.finished} de ${row.assigned} ${row.assigned === 1 ? 'avaliação' : 'avaliações'}` },
  {
    key: 'engagement',
    header: 'Engajamento',
    render: (row) => <Engagement finished={row.finished} assigned={row.assigned} label={row.name} />,
  },
];

interface DetailedProgressCardProps {
  rows: readonly EvaluatorProgress[];
  title: string;
  /** Agrupar por e Lembrar pendentes são do admin · os outros perfis ficam em Avaliador. */
  isAdmin: boolean;
  grouping: ProgressGrouping;
  onGroupingChange: (grouping: ProgressGrouping) => void;
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
  /** Pill Minhas / Minha equipe do gestor · só quando o seletor do topo está em "Todos". */
  localScope?: { value: LocalScope; onChange: (scope: LocalScope) => void };
  /** Skeleton da Table enquanto o recorte carrega. */
  loading?: boolean;
  /** Presente quando a carga falhou · troca a tabela pelo erro com "Tentar novamente". */
  onRetry?: () => void;
}

/** "Progresso detalhado" / "Meu progresso" · tabela nominal por avaliador ou grupo. */
export function DetailedProgressCard({
  rows,
  title,
  isAdmin,
  grouping,
  onGroupingChange,
  status,
  onStatusChange,
  localScope,
  loading = false,
  onRetry,
}: DetailedProgressCardProps) {
  const [query, setQuery] = useState('');
  const byEvaluator = grouping === 'evaluator';

  const evaluatorRows = rows.filter(
    (row) =>
      matchesQuery(`${row.name} ${row.jobRole} ${row.area}`, query) &&
      (status === 'all' || progressStatus(row.finished, row.assigned) === status),
  );
  const groupRows = byEvaluator ? [] : groupProgress(rows, grouping).filter((row) => matchesQuery(row.name, query));
  const evaluatorPager = usePagedRows(evaluatorRows);
  const groupPager = usePagedRows(groupRows);

  function resetPages() {
    evaluatorPager.resetPage();
    groupPager.resetPage();
  }

  const empty = <EmptyState icon={<Icon name="search-lg" size={24} />} title="Nenhum resultado para a busca ou o filtro." />;

  return (
    <BlockCard
      id={DETAILED_PROGRESS_ID}
      title={title}
      subtitle={
        byEvaluator
          ? 'Os dados se referem às avaliações oferecidas por cada avaliador, não às recebidas.'
          : 'Os dados se referem às avaliações recebidas pelos avaliados de cada grupo.'
      }
      actions={
        <>
          {localScope && (
            <SegmentedControl<LocalScope>
              ariaLabel="Progresso de quem"
              value={localScope.value}
              onChange={(next) => {
                localScope.onChange(next);
                resetPages();
              }}
              options={[
                { value: 'mine', label: 'Minhas' },
                { value: 'team', label: 'Minha equipe' },
              ]}
            />
          )}
          {isAdmin && (
            <>
              {byEvaluator && (
                <Button size="sm" variant="secondary" iconLeading={<Icon name="bell-01" size={16} />}>
                  Lembrar pendentes
                </Button>
              )}
              <div className={styles.toolbarSelect}>
                <Select
                  id="detailed-progress-grouping"
                  size="sm"
                  ariaLabel="Agrupar por"
                  searchable={false}
                  options={GROUPING_OPTIONS}
                  value={grouping}
                  triggerText={`Agrupar por: ${PROGRESS_GROUPING_LABELS[grouping]}`}
                  onChange={(value) => {
                    const next = parseProgressGrouping(value);
                    if (next) onGroupingChange(next);
                    resetPages();
                  }}
                />
              </div>
            </>
          )}
        </>
      }
    >
      <div className={styles.toolbar}>
        <div className={styles.toolbarSearch}>
          <Input
            type="search"
            size="sm"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              resetPages();
            }}
            placeholder="Pesquisar na tabela..."
            aria-label="Pesquisar na tabela"
            iconLeading={<Icon name="search-lg" size={16} />}
          />
        </div>
        {byEvaluator && (
          <SegmentedControl<StatusFilter>
            ariaLabel="Filtrar por status"
            value={status}
            onChange={(next) => {
              onStatusChange(next);
              resetPages();
            }}
            options={[
              { value: 'all', label: 'Todos' },
              { value: 'not-started', label: 'Não iniciados' },
              { value: 'in-progress', label: 'Em andamento' },
              { value: 'done', label: 'Concluídos' },
            ]}
          />
        )}
      </div>

      {onRetry ? (
        <EmptyState
          icon={<Icon name="alert-circle" size={24} />}
          title="Não foi possível carregar o progresso."
          subtitle="Verifique a conexão e tente novamente."
          action={{ label: 'Tentar novamente', icon: <Icon name="refresh-cw-01" size={16} />, onClick: onRetry }}
        />
      ) : byEvaluator ? (
        <Table
          size="sm"
          columns={EVALUATOR_COLUMNS}
          data={evaluatorPager.pageRows}
          rowKey="id"
          loading={loading}
          pagination={evaluatorPager.pagination}
          empty={empty}
        />
      ) : (
        <Table
          size="sm"
          columns={GROUP_COLUMNS}
          data={groupPager.pageRows}
          rowKey="name"
          loading={loading}
          pagination={groupPager.pagination}
          empty={empty}
        />
      )}
    </BlockCard>
  );
}
