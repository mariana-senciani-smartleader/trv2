import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Button, Input, Pagination, Table, Tag, type TableColumn } from '@smartleader/ui';

import { GoalsShell } from '../components/GoalsShell';
import { deleteConfig, listConfigs } from '../data/plan-configs';
import { goalsRoleOf, mayEditPlanRules } from '../rules';
import { useProfile } from '../../../../hooks/useProfile';
import type { PlanConfig } from '../types';
import styles from '../styles/settings.module.css';

const PAGE_SIZE = 10;

export function PlanConfigListView() {
  const navigate = useNavigate();
  const { currentProfile } = useProfile();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);

  const configs = listConfigs();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    /* `revision` entra na dep só pra reexecutar depois de uma exclusão · o
       store é mock e não notifica. */
    void revision;
    if (!q) return configs;
    return configs.filter((c) => c.name.toLowerCase().includes(q));
  }, [configs, query, revision]);

  /* Guarda depois dos hooks · a aba já não aparece para quem não pode, mas a
     rota é URL, então deep link e digitar na barra têm que bater na mesma regra. */
  if (!mayEditPlanRules(goalsRoleOf(currentProfile))) {
    return <Navigate to="/goals/plan" replace />;
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const columns: TableColumn<PlanConfig>[] = [
    { key: 'name', header: 'Plano de metas', sortable: true, render: (row) => row.name },
    { key: 'year', header: 'Ano', sortable: true, width: 120, render: (row) => row.year },
    {
      key: 'people',
      header: 'Quantidade de pessoas',
      sortable: true,
      align: 'right',
      render: (row) => row.peopleCount,
    },
    {
      key: 'cycles',
      header: 'Quantidade de ciclos',
      sortable: true,
      align: 'right',
      render: (row) => row.cycleCount,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      width: 140,
      render: (row) => (
        <Tag size="sm" color={row.status === 'active' ? 'success' : 'gray'}>
          {row.status === 'active' ? 'Ativo' : 'Em rascunho'}
        </Tag>
      ),
    },
    {
      key: 'actions',
      header: 'Ações',
      width: 120,
      render: (row) => (
        <div className={styles.rowActions}>
          <Button
            size="sm"
            variant="tertiary"
            iconOnly
            aria-label={`Editar ${row.name}`}
            onClick={() => navigate(`/goals/plan/settings/${row.id}`)}
          >
            <Pencil size={16} />
          </Button>
          <Button
            size="sm"
            variant="destructive-tertiary"
            iconOnly
            aria-label={`Excluir ${row.name}`}
            onClick={() => {
              deleteConfig(row.id);
              setRevision((r) => r + 1);
            }}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <GoalsShell planTabs>
      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Input
            placeholder="Buscar configuração de plano"
            iconLeading={<Search size={18} />}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <span className={styles.spacer} />
        <Button
          iconLeading={<Plus size={16} />}
          onClick={() => navigate('/goals/plan/settings/new')}
        >
          Nova configuração de plano
        </Button>
      </div>

      <Table
        columns={columns}
        data={visible}
        rowKey="id"
        size="sm"
        pagination={
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        }
      />
    </GoalsShell>
  );
}
