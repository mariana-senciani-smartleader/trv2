import { useMemo, useState, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { EmptyState, Icon, Input, Pagination, Table, type TableColumn } from '@smartleader/ui';
import { StatusTag } from '../../mass-evaluation/components/StatusTag';
import { useMassEvaluations } from '../../mass-evaluation/hooks/useMassEvaluations';
import { BASE_PATH as MASS_BASE_PATH } from '../../mass-evaluation/paths';
import { MASS_CAPABILITIES, MASS_DASHBOARD_PROFILES } from '../../mass-evaluation/rules/dashboard-data';
import { formatDate } from '../../mass-evaluation/rules/format';
import type { MassEvaluation } from '../../mass-evaluation/types';
import styles from './EvaluationCyclesPanel.module.css';
import { GlobalVisibilitySettings } from './GlobalVisibilitySettings';

const PAGE_SIZE = 10;

function dashboardPath(id: string): string {
  return `${MASS_BASE_PATH}/${id}/dashboard`;
}

function stopRowClick(event: MouseEvent<HTMLElement>) {
  event.stopPropagation();
}

/**
 * Painel da aba Avaliação em Massa · só a entrada para o acompanhamento de cada
 * avaliação (o dashboard da réplica). Criar, editar e avaliar ficam na branch da
 * réplica da Massa; aqui a lista existe para o dashboard único de Desempenho ter
 * o segundo módulo ao lado da Avaliação Formal.
 */
export function MassEvaluationsPanel() {
  const navigate = useNavigate();
  const evaluations = useMassEvaluations();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('pt-BR');
    /* Rascunho ainda não tem acompanhamento na produção. */
    return evaluations.filter(
      (evaluation) => evaluation.status !== 'draft' && evaluation.name.toLocaleLowerCase('pt-BR').includes(term),
    );
  }, [evaluations, query]);
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const from = visible.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const to = Math.min(currentPage * PAGE_SIZE, visible.length);

  const columns: TableColumn<MassEvaluation>[] = [
    {
      key: 'name',
      header: 'Avaliação',
      render: (row) => (
        <Link to={dashboardPath(row.id)} className={styles.nameLink} onClick={stopRowClick}>
          {row.name}
        </Link>
      ),
    },
    {
      key: 'period',
      header: 'Período',
      width: 220,
      render: (row) => `${formatDate(row.startDate)} a ${formatDate(row.endDate)}`,
    },
    { key: 'goal', header: 'Meta', width: 104, render: (row) => `${row.goal}%` },
    { key: 'status', header: 'Status', width: 140, render: (row) => <StatusTag status={row.status} /> },
  ];

  return (
    <section aria-labelledby="mass-evaluations-title">
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id="mass-evaluations-title" className={styles.title}>
            Avaliação em Massa
          </h2>
          <p className={styles.subtitle}>Acompanhe o andamento e os resultados das avaliações em massa.</p>
        </div>
        <div className={styles.actions}>
          <GlobalVisibilitySettings
            module="mass"
            profiles={MASS_DASHBOARD_PROFILES}
            capabilities={MASS_CAPABILITIES}
          />
        </div>
      </header>

      <div className={styles.filters}>
        <div className={styles.search}>
          <Input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Pesquisar pelo nome da avaliação"
            aria-label="Pesquisar pelo nome da avaliação"
            iconTrailing={<Icon name="search-lg" size={20} />}
          />
        </div>
      </div>

      <Table
        size="sm"
        columns={columns}
        data={pageRows}
        rowKey="id"
        onRowClick={(row) => navigate(dashboardPath(row.id))}
        empty={
          <EmptyState
            icon={<Icon name="search-lg" size={24} />}
            title="Nenhuma avaliação encontrada"
            subtitle="Ajuste a busca para ver outras avaliações."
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
    </section>
  );
}
