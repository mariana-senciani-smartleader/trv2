import { useMemo, useState } from 'react';
import {
  Button,
  Icon,
  ModuleHeader,
  Table,
  Tooltip,
  type SortDirection,
  type TableColumn,
} from '@smartleader/ui';
import { ADMIN_ROWS } from '../data/admins';
import { usePermissionSettings } from '../hooks/usePermissionSettings';
import PermissionsModal from '../components/PermissionsModal';
import type { AdminRow } from '../types';
import styles from './AdminsView.module.css';

type SortableKey = 'name' | 'username' | 'email';

const EMPTY_CELL = '—';

export default function AdminsView() {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortableKey | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  /* Sequência de abertura · reseta o draft do modal a cada abertura via key. */
  const [modalRun, setModalRun] = useState(0);

  const { settings, save } = usePermissionSettings();

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = term
      ? ADMIN_ROWS.filter((row) =>
          [row.name, row.username, row.email].some((field) =>
            field.toLowerCase().includes(term),
          ),
        )
      : ADMIN_ROWS;

    if (!sortKey || !sortDirection) return filtered;

    const factor = sortDirection === 'asc' ? 1 : -1;
    return [...filtered].sort(
      (a, b) => a[sortKey].localeCompare(b[sortKey], 'pt-BR') * factor,
    );
  }, [query, sortKey, sortDirection]);

  const columns: TableColumn<AdminRow>[] = [
    {
      key: 'name',
      header: 'Nome',
      sortable: true,
      render: (row) => <span className={styles.strong}>{row.name}</span>,
    },
    { key: 'username', header: 'Usuário', sortable: true, render: (row) => row.username },
    { key: 'email', header: 'E-mail', sortable: true, render: (row) => row.email },
    {
      key: 'blockedModules',
      header: 'Módulos bloqueados',
      render: (row) =>
        row.blockedModules.length > 0 ? (
          row.blockedModules.join(', ')
        ) : (
          <span className={styles.muted}>{EMPTY_CELL}</span>
        ),
    },
    {
      key: 'linkedTo',
      header: 'Vinculado a',
      render: (row) => row.linkedTo || <span className={styles.muted}>{EMPTY_CELL}</span>,
    },
    {
      key: 'isPrimary',
      header: 'Adm principal',
      align: 'center',
      render: (row) =>
        row.isPrimary ? (
          <Tooltip text="Administrador principal" side="top">
            <span className={styles.primaryFlag}>
              <Icon
                name="user-check-01"
                variant="single"
                size={18}
                strokeWidth={1.75}
                title="Administrador principal"
              />
            </span>
          </Tooltip>
        ) : (
          <span className={styles.muted}>{EMPTY_CELL}</span>
        ),
    },
    {
      key: 'actions',
      header: 'Ações',
      align: 'right',
      render: (row) => (
        <div className={styles.rowActions}>
          {/* Sem ação por enquanto · a tela é a primeira fatia do Setup. */}
          <Button variant="tertiary" size="sm" iconOnly aria-label={`Editar ${row.name}`}>
            <Icon name="edit-02" variant="single" size={18} strokeWidth={1.75} />
          </Button>
          <Button
            variant="tertiary"
            size="sm"
            iconOnly
            aria-label={`Enviar e-mail para ${row.name}`}
          >
            <Icon name="mail-01" variant="single" size={18} strokeWidth={1.75} />
          </Button>
        </div>
      ),
    },
  ];

  function openModal() {
    setModalRun((run) => run + 1);
    setModalOpen(true);
  }

  return (
    <div className={styles.root}>
      <ModuleHeader
        title="Administradores"
        searchPlaceholder="Buscar Administrador"
        searchValue={query}
        onSearchChange={setQuery}
        actions={
          <>
            <Button
              variant="secondary"
              iconLeading={
                <Icon name="shield-tick" variant="single" size={20} strokeWidth={1.75} />
              }
              onClick={openModal}
            >
              Configurar Permissões
            </Button>
            <Button
              variant="primary"
              iconLeading={<Icon name="plus" variant="single" size={20} strokeWidth={2} />}
            >
              Novo Administrador
            </Button>
          </>
        }
      />

      <div className={styles.tableCard}>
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
        />
      </div>

      <PermissionsModal
        key={modalRun}
        open={modalOpen}
        settings={settings}
        onClose={() => setModalOpen(false)}
        onSave={(next) => {
          save(next);
          setModalOpen(false);
        }}
      />
    </div>
  );
}
