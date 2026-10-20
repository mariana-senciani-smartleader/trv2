import { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Icon,
  ModuleHeader,
  Table,
  type SortDirection,
  type TableColumn,
} from '@smartleader/ui';
import { ADMIN_ROWS } from '../data/admins';
import { usePermissionSettings } from '../hooks/usePermissionSettings';
import PermissionsModal from '../components/PermissionsModal';
import PermissionsPanel from '../components/PermissionsPanel';
import type { AdminRow } from '../types';
import styles from './AdminsView.module.css';

/* Sem `username`: o usuário virou a segunda linha da célula de Nome (revisão de
   DS, 2ª rodada · 7 colunas não cabiam nem a 1440px), e coluna que não existe
   não tem header pra ordenar por ela. A busca segue casando com o usuário. */
type SortableKey = 'name' | 'email';

const EMPTY_CELL = '—';

/* Abas da tela · não estão no menu do módulo, então estado local aqui não é
   roteamento soft (mesma leitura das abas do painel em EvaluationsView). O
   ModuleHeader identifica a aba pelo label. */
const ADMINS_TAB = 'Administradores';
const PERMISSIONS_TAB = 'Permissões';
const VIEW_TABS = [ADMINS_TAB, PERMISSIONS_TAB];

export default function AdminsView() {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortableKey | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  /* Sequência de abertura · reseta o draft do modal a cada abertura via key. */
  const [modalRun, setModalRun] = useState(0);
  const [viewTab, setViewTab] = useState(ADMINS_TAB);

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
      wrap: true,
      /* Nome, o selo de principal ao lado e o usuário embaixo · três dados numa
         célula só. Eram três colunas, e as sete não cabiam nem a 1440px. */
      render: (row) => (
        <span className={styles.identity}>
          <span className={styles.identityTop}>
            <span className={styles.strong}>{row.name}</span>
            {row.isPrimary && (
              <Badge type="badge-color" color="brand" className={styles.primaryBadge}>
                Adm principal
              </Badge>
            )}
          </span>
          <span className={styles.muted}>{row.username}</span>
        </span>
      ),
    },
    /* `wrap` nas três colunas de texto · a Table é `nowrap` por padrão, e era a
       coluna de e-mail (um endereço de 39 caracteres, sem ponto de quebra
       natural) que mais esticava a tabela. Quebrar é melhor que rolar de lado,
       e melhor que truncar: o endereço inteiro continua legível. */
    {
      key: 'email',
      header: 'E-mail',
      sortable: true,
      wrap: true,
      render: (row) => <span className={styles.breakAnywhere}>{row.email}</span>,
    },
    {
      key: 'blockedModules',
      header: 'Módulos bloqueados',
      wrap: true,
      dense: true,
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
      wrap: true,
      dense: true,
      render: (row) => row.linkedTo || <span className={styles.muted}>{EMPTY_CELL}</span>,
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

  const isAdminsTab = viewTab === ADMINS_TAB;

  function openModal() {
    setModalRun((run) => run + 1);
    setModalOpen(true);
  }

  return (
    <div className={styles.root}>
      {/* Busca e ações só existem na aba da tabela · o `actions` do ModuleHeader
          é descartado em silêncio sem `onSearchChange`, então os dois andam
          juntos. Na aba Permissões não há o que buscar. */}
      <ModuleHeader
        title="Administradores"
        tabs={VIEW_TABS.map((label) => ({ label, active: label === viewTab }))}
        onTabChange={setViewTab}
        searchPlaceholder={isAdminsTab ? 'Buscar Administrador' : undefined}
        searchValue={isAdminsTab ? query : undefined}
        onSearchChange={isAdminsTab ? setQuery : undefined}
        actions={
          isAdminsTab ? (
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
          ) : undefined
        }
      />

      <div className={styles.body}>
        {isAdminsTab ? (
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
        ) : (
          <PermissionsPanel settings={settings} onChange={save} />
        )}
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
