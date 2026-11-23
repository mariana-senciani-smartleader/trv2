import { useState } from 'react';
import {
  Button,
  EmptyState,
  Icon,
  Input,
  SegmentedControl,
  Table,
  Tooltip,
  type TableColumn,
} from '@smartleader/ui';
import type { TerminatedRow } from '../../data/dashboard';
import { formatDate } from '../../rules/dashboard';
import { BlockCard } from './BlockCard';
import { matchesQuery, usePagedRows } from './table-helpers';
import styles from './Dashboard.module.css';

type Audience = 'evaluators' | 'evaluated';

const SUBTITLES: Record<Audience, { open: string; closed: string }> = {
  evaluators: {
    open: 'Avaliadores desligados com avaliações pendentes de conclusão neste ciclo. Avalie se é necessário transferir as pendentes para outro avaliador ativo. O que já foi concluído permanece.',
    closed: 'Registro do ciclo: avaliadores que estavam desligados no encerramento e terminaram com avaliações pendentes.',
  },
  evaluated: {
    open: 'Colaboradores desligados que ainda constam como avaliados neste ciclo. Avaliações concluídas, assinadas ou com resultado liberado são preservadas.',
    closed: 'Registro do ciclo: colaboradores que estavam desligados no encerramento e constavam como avaliados.',
  },
};

interface TerminatedCardProps {
  evaluators: readonly TerminatedRow[];
  evaluated: readonly TerminatedRow[];
  cycleClosed: boolean;
}

/** "Desligados no ciclo" (só admin) · quem saiu da empresa com o ciclo aberto. */
export function TerminatedCard({ evaluators, evaluated, cycleClosed }: TerminatedCardProps) {
  const [audience, setAudience] = useState<Audience>('evaluators');
  const [query, setQuery] = useState('');
  const source = audience === 'evaluators' ? evaluators : evaluated;
  const pager = usePagedRows(source.filter((row) => matchesQuery(row.name, query)));

  const columns: TableColumn<TerminatedRow>[] = [
    {
      key: 'person',
      header: audience === 'evaluators' ? 'Avaliador' : 'Colaborador',
      render: (row) => (
        <div className={styles.stack}>
          <span className={styles.primaryText}>{row.name}</span>
          <span className={styles.secondaryText}>
            {row.jobRole}, {row.area}
          </span>
        </div>
      ),
    },
    {
      key: 'terminatedAt',
      header: 'Desligamento',
      render: (row) =>
        row.terminatedAt ? (
          <div className={styles.stack}>
            <span>{formatDate(row.terminatedAt)}</span>
            {row.reason && <span className={styles.secondaryText}>{row.reason}</span>}
          </div>
        ) : (
          <span className={styles.muted}>Data não registrada</span>
        ),
    },
    { key: 'evaluations', header: 'Avaliações', render: (row) => `${row.finished} de ${row.total} avaliações` },
    ...(cycleClosed
      ? []
      : [
          {
            key: 'action',
            header: 'Ação',
            render: (row: TerminatedRow) => {
              if (audience === 'evaluators') {
                return (
                  <Button size="sm" variant="secondary">
                    Transferir
                  </Button>
                );
              }
              return row.finished >= row.total ? (
                <Tooltip text="Avaliação concluída é preservada">
                  <span className={styles.muted}>Preservada</span>
                </Tooltip>
              ) : (
                <Button size="sm" variant="destructive-secondary">
                  Excluir
                </Button>
              );
            },
          },
        ]),
  ];

  return (
    <BlockCard
      id="dashboard-terminated"
      title="Desligados no ciclo"
      subtitle={cycleClosed ? SUBTITLES[audience].closed : SUBTITLES[audience].open}
    >
      <div className={styles.toolbar}>
        <div className={styles.toolbarSearch}>
          <Input
            type="search"
            size="sm"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              pager.resetPage();
            }}
            placeholder="Buscar por nome..."
            aria-label="Buscar por nome"
            iconLeading={<Icon name="search-lg" size={16} />}
          />
        </div>
        {/* Na linha da busca, colado à direita dela. */}
        <div>
          <SegmentedControl<Audience>
            ariaLabel="Desligados de qual lado"
            value={audience}
            onChange={(next) => {
              setAudience(next);
              pager.resetPage();
            }}
            options={[
              { value: 'evaluators', label: 'Avaliadores' },
              { value: 'evaluated', label: 'Avaliados' },
            ]}
          />
        </div>
      </div>
      <Table
        size="sm"
        columns={columns}
        data={pager.pageRows}
        rowKey="id"
        pagination={pager.pagination}
        empty={
          <EmptyState
            icon={<Icon name="users-01" size={24} />}
            title={
              source.length === 0
                ? audience === 'evaluators'
                  ? 'Nenhum avaliador desligado com pendência neste ciclo.'
                  : 'Nenhum avaliado desligado neste ciclo.'
                : 'Nenhum resultado para a busca.'
            }
          />
        }
      />
    </BlockCard>
  );
}
