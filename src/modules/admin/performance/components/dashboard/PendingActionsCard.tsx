import { useState, type ReactNode } from 'react';
import {
  Avatar,
  Button,
  EmptyState,
  Icon,
  Input,
  SegmentedControl,
  Select,
  Tag,
  Tooltip,
} from '@smartleader/ui';
import type { PendingActionRow, TeamPendingRow } from '../../data/dashboard';
import { photoOf } from '../../data/avatars';
import { BlockCard } from './BlockCard';
import { initialsOf, matchesQuery, usePagedRows } from './table-helpers';
import styles from './Dashboard.module.css';

type Scope = 'mine' | 'team';
type TeamStatus = 'all' | 'pending' | 'ok';

const ALL = 'all';

/* Uma ação por linha, como na produção · o botão primário diz o próximo passo. */
const ACTION_LABEL: Record<PendingActionRow['action'], string> = {
  start: 'Iniciar',
  continue: 'Continuar',
  register: 'Registrar',
  sign: 'Assinar',
  done: 'Visualizar',
};

function ActionButton({ row }: { row: PendingActionRow }) {
  const button = (
    <Button size="sm" variant={row.action === 'done' ? 'secondary' : 'primary'} disabled={!!row.blockedReason}>
      {ACTION_LABEL[row.action]}
    </Button>
  );
  return row.blockedReason ? <Tooltip text={row.blockedReason}>{button}</Tooltip> : button;
}

interface PendingActionsCardProps {
  /** Gestor alterna entre as dele e as da equipe; colaborador só tem as dele. */
  showTeam: boolean;
  /** Recorte já decidido no seletor do topo (Minhas ou Minha equipe) · some o pill local. */
  forcedScope?: Scope;
  mine: readonly PendingActionRow[];
  team: readonly TeamPendingRow[];
  className?: string;
}

/** "Pendências no ciclo" (quem não é admin) · a próxima ação em cada pessoa. */
export function PendingActionsCard({ showTeam, forcedScope, mine, team, className }: PendingActionsCardProps) {
  const [scope, setScope] = useState<Scope>('mine');
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState<string>(ALL);
  const [teamStatus, setTeamStatus] = useState<TeamStatus>('all');
  const onTeam = showTeam && (forcedScope ?? scope) === 'team';

  const mineRows = mine.filter((row) => matchesQuery(row.name, query) && (stage === ALL || row.stage === stage));
  const teamRows = team.filter((row) => {
    const pending = row.total - row.done;
    if (teamStatus === 'pending' && pending === 0) return false;
    if (teamStatus === 'ok' && pending > 0) return false;
    return matchesQuery(row.name, query);
  });
  const minePager = usePagedRows(mineRows);
  const teamPager = usePagedRows(teamRows);

  const stageOptions = [
    { value: ALL, label: 'Todos os status' },
    ...[...new Set(mine.map((row) => row.stage))].map((label) => ({ value: label, label })),
  ];

  const empty = (title: string) => <EmptyState icon={<Icon name="users-01" size={24} />} title={title} />;

  return (
    <BlockCard
      id="dashboard-pending-actions"
      title="Pendências no ciclo"
      className={className}
      subtitle={
        onTeam
          ? 'Pessoas da sua equipe que ainda têm avaliações a fazer.'
          : 'Pessoas que você avalia neste ciclo, com a sua próxima ação em cada uma.'
      }
      actions={
        showTeam &&
        !forcedScope && (
          <SegmentedControl<Scope>
            ariaLabel="Pendências de quem"
            value={scope}
            onChange={(next) => {
              setScope(next);
              minePager.resetPage();
              teamPager.resetPage();
            }}
            options={[
              { value: 'mine', label: 'Minhas' },
              { value: 'team', label: 'Minha equipe' },
            ]}
          />
        )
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
              minePager.resetPage();
              teamPager.resetPage();
            }}
            placeholder="Buscar por nome..."
            aria-label="Buscar por nome"
            iconLeading={<Icon name="search-lg" size={16} />}
          />
        </div>
        {/* Status na ponta direita da linha da busca, como na produção. */}
        <div className={[styles.toolbarSelect, styles.toolbarPush].join(' ')}>
          {onTeam ? (
            <Select
              id="pending-team-status"
              size="sm"
              ariaLabel="Filtrar por situação"
              searchable={false}
              value={teamStatus}
              onChange={(value) => {
                setTeamStatus(value === 'pending' || value === 'ok' ? value : 'all');
                teamPager.resetPage();
              }}
              options={[
                { value: 'all', label: 'Todos os status' },
                { value: 'pending', label: 'Com pendência' },
                { value: 'ok', label: 'Em dia' },
              ]}
            />
          ) : (
            <Select
              id="pending-mine-stage"
              size="sm"
              ariaLabel="Filtrar por etapa"
              searchable={false}
              value={stage}
              onChange={(value) => {
                setStage(value);
                minePager.resetPage();
              }}
              options={stageOptions}
            />
          )}
        </div>
      </div>

      {/* Lista, não tabela · sem cabeçalho de colunas, uma linha por pessoa com a próxima ação. */}
      {onTeam ? (
        <PendingList
          pagination={teamPager.pagination}
          empty={empty(
            team.length === 0
              ? 'Nenhum liderado seu participa como avaliador neste ciclo.'
              : 'Nenhum resultado para a busca ou o status selecionado.',
          )}
        >
          {teamPager.pageRows.map((row) => {
            const pending = row.total - row.done;
            return (
              <li key={row.id} className={styles.pendingRow}>
                <div className={styles.person}>
                  <Avatar size="sm" src={photoOf(row.name)} initials={initialsOf(row.name)} alt="" />
                  <div className={styles.stack}>
                    <span className={styles.primaryText}>{row.name}</span>
                    <span className={styles.secondaryText}>{row.jobRole}</span>
                  </div>
                  {row.inactive && <Tag size="sm">Inativo</Tag>}
                </div>
                {pending > 0 ? (
                  <Tag size="sm" icon="dot" color="warning">{`${pending} ${pending === 1 ? 'pendente' : 'pendentes'}`}</Tag>
                ) : (
                  <Tag size="sm" icon="dot" color="success">
                    Em dia
                  </Tag>
                )}
                <span className={[styles.pendingMeta, styles.pendingCount].join(' ')}>
                  {`${row.done}/${row.total} concluídas`}
                </span>
              </li>
            );
          })}
        </PendingList>
      ) : (
        <PendingList
          pagination={minePager.pagination}
          empty={empty(
            mine.length === 0
              ? 'Você não participa como avaliador neste ciclo.'
              : 'Nenhum resultado para a busca ou o status selecionado.',
          )}
        >
          {minePager.pageRows.map((row) => (
            <li key={row.id} className={styles.pendingRow}>
              <div className={styles.person}>
                <Avatar size="sm" src={photoOf(row.name)} initials={initialsOf(row.name)} alt="" />
                <div className={styles.stack}>
                  <span className={styles.primaryText}>{row.name}</span>
                  <span className={styles.secondaryText}>
                    {row.jobRole} · {row.relation}
                  </span>
                </div>
              </div>
              <Tag size="sm" icon="dot" color={row.stageTone}>
                {row.stage}
              </Tag>
              <div className={styles.pendingAction}>
                <ActionButton row={row} />
              </div>
            </li>
          ))}
        </PendingList>
      )}
    </BlockCard>
  );
}

function PendingList({
  children,
  pagination,
  empty,
}: {
  children: ReactNode[];
  pagination: ReactNode;
  empty: ReactNode;
}) {
  if (children.length === 0) return <div className={styles.pendingEmpty}>{empty}</div>;
  return (
    <div>
      <ul className={styles.pendingList}>{children}</ul>
      {pagination && <div className={styles.pendingPagination}>{pagination}</div>}
    </div>
  );
}
