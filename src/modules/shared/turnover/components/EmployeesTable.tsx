import { useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  DropdownMenu,
  EmptyState,
  Icon,
  Input,
  Pagination,
  Select,
  Table,
  Tooltip,
  type DropdownMenuItem,
  type SelectOption,
  type SortChange,
  type TableColumn,
} from '@smartleader/ui';
import {
  EMPLOYEES_PAGE_SIZE,
  allocationLines,
  canImportTurnoverReport,
  formatIsoDate,
  initialsOf,
  matchesEmployeeSearch,
  reasonShortLabel,
  rowActionFor,
  sortEmployees,
} from '../rules';
import type {
  EmployeeListType,
  EmployeeSort,
  EmployeeSortKey,
  TurnoverEmployee,
  TurnoverViewerProfile,
} from '../types';
import styles from './EmployeesTable.module.css';

const LIST_OPTIONS: Array<SelectOption & { value: EmployeeListType }> = [
  { value: 'inactive', label: 'Inativos' },
  { value: 'active', label: 'Ativos' },
];

const SORT_KEYS: readonly EmployeeSortKey[] = ['name', 'reason', 'exitDate', 'entryDate', 'allocation'];

function isListType(value: string): value is EmployeeListType {
  return value === 'inactive' || value === 'active';
}

function isSortKey(value: string): value is EmployeeSortKey {
  return SORT_KEYS.some((key) => key === value);
}

const ROW_ACTION_LABEL = {
  reactivate: 'Reativar colaborador',
  inactivate: 'Inativar colaborador',
} as const;

interface EmployeesTableProps {
  listType: EmployeeListType;
  employees: readonly TurnoverEmployee[];
  profile: TurnoverViewerProfile;
  onListTypeChange: (type: EmployeeListType) => void;
}

/**
 * "Tabela de usuários" · inativos ou ativos do período, com busca por nome,
 * documento ou e-mail, ordenação por coluna e 10 linhas por página.
 */
export function EmployeesTable({ listType, employees, profile, onListTypeChange }: EmployeesTableProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<EmployeeSort | null>(null);
  const [page, setPage] = useState(1);

  const filtered = sortEmployees(
    employees.filter((e) => matchesEmployeeSearch(e, query)),
    sort,
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / EMPLOYEES_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * EMPLOYEES_PAGE_SIZE;
  const pageRows = filtered.slice(firstIndex, firstIndex + EMPLOYEES_PAGE_SIZE);
  const resultsLabel = `${firstIndex + 1}-${firstIndex + pageRows.length} de ${filtered.length}`;

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const changeSort = ({ key, direction }: SortChange) => {
    setSort(direction && isSortKey(key) ? { key, direction } : null);
    setPage(1);
  };

  const action = rowActionFor(listType);
  const isInactive = listType === 'inactive';

  const columns: TableColumn<TurnoverEmployee>[] = [
    {
      key: 'name',
      header: 'Colaborador',
      width: 220,
      sortable: true,
      render: (row) => (
        <div className={styles.person} title={`${row.name} · ${row.jobRole}`}>
          <Avatar size="md" src={row.avatarUrl} initials={initialsOf(row.name)} alt={row.name} />
          <div className={styles.personText}>
            <span className={styles.personName}>{row.name}</span>
            <span className={styles.personRole}>{row.jobRole}</span>
          </div>
        </div>
      ),
    },
    ...(isInactive
      ? [
          {
            key: 'reason',
            header: 'Motivo',
            sortable: true,
            render: (row: TurnoverEmployee) => (
              <Badge size="sm" color="gray">
                {reasonShortLabel(row.reasonId)}
              </Badge>
            ),
          },
          {
            /* Saída em cima e entrada embaixo · as duas datas numa coluna só
               para a lista de inativos caber a 1200px sem rolagem lateral. */
            key: 'exitDate',
            header: 'Saída',
            sortable: true,
            render: (row: TurnoverEmployee) => (
              <div className={styles.stack}>
                <span className={styles.stackPrimary}>{formatIsoDate(row.exitDate)}</span>
                <span className={styles.stackSecondary}>entrou {formatIsoDate(row.entryDate)}</span>
              </div>
            ),
          },
        ]
      : [
          {
            key: 'entryDate',
            header: 'Data de entrada',
            sortable: true,
            render: (row: TurnoverEmployee) => formatIsoDate(row.entryDate),
          },
        ]),
    {
      /* Área em cima; Unidade, Diretoria, Regional e Célula embaixo, como o
         cargo embaixo do nome · cinco colunas viram uma e a tabela cabe sem
         rolagem lateral. O hover traz tudo com rótulo. */
      key: 'allocation',
      header: 'Lotação',
      width: 140,
      sortable: true,
      render: (row) => {
        const allocation = allocationLines(row);
        return (
          <div className={`${styles.stack} ${styles.allocation}`} title={allocation.detail || undefined}>
            <span className={styles.stackPrimary}>{allocation.primary}</span>
            {allocation.secondary && <span className={styles.stackSecondary}>{allocation.secondary}</span>}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Ações',
      width: 64,
      align: 'center',
      render: (row) => (
        <Tooltip text={ROW_ACTION_LABEL[action]}>
          <Button
            variant="tertiary"
            size="sm"
            iconOnly
            aria-label={`${ROW_ACTION_LABEL[action]}: ${row.name}`}
            iconLeading={<Icon name="arrow-right" size={20} />}
          />
        </Tooltip>
      ),
    },
  ];

  const actionItems: DropdownMenuItem[] = [
    {
      id: 'export',
      label: 'Exportar relatório de Turnover',
      icon: <Icon name="download-01" size={16} />,
    },
    ...(canImportTurnoverReport(profile)
      ? [
          { type: 'separator' as const },
          {
            id: 'import',
            label: 'Importar relatório de Turnover',
            icon: <Icon name="upload-01" size={16} />,
          },
        ]
      : []),
  ];

  return (
    <Table<TurnoverEmployee>
      header={
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <span className={styles.headerIcon} aria-hidden="true">
              <Icon name="table" size={20} />
            </span>
            <h2 className={styles.title}>Tabela de usuários</h2>
          </div>
          <div className={styles.toolbar}>
            <div className={styles.search}>
              <Input
                id="turnover-employees-search"
                aria-label="Buscar por nome, documento ou email"
                placeholder="Buscar por nome, documento ou email"
                value={query}
                onChange={(event) => changeQuery(event.target.value)}
                iconLeading={<Icon name="search-md" size={20} />}
              />
            </div>
            <div className={styles.listSelect}>
              <Select
                id="turnover-employees-list"
                ariaLabel="Lista de colaboradores"
                searchable={false}
                options={LIST_OPTIONS}
                value={listType}
                onChange={(value) => {
                  if (!isListType(value)) return;
                  setPage(1);
                  setSort(null);
                  onListTypeChange(value);
                }}
              />
            </div>
            {/* Wrapper próprio · ao abrir, o DropdownMenu insere as guardas de
                foco do floating-ui ao lado do gatilho. Sem o wrapper elas viram
                filhas do toolbar, roubam o `:last-child` e o botão pula pra
                junto da busca. */}
            <div className={styles.actions}>
              <DropdownMenu
                placement="bottom-end"
                items={actionItems}
                trigger={
                  <Button variant="secondary" size="md" iconLeading={<Icon name="settings-01" size={20} />}>
                    Ações
                  </Button>
                }
              />
            </div>
          </div>
        </div>
      }
      columns={columns}
      data={pageRows}
      rowKey="id"
      size="sm"
      sortKey={sort?.key}
      sortDirection={sort?.direction}
      onSortChange={changeSort}
      pagination={
        filtered.length > 0 ? (
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            variant="aligned-right"
            resultsLabel={resultsLabel}
          />
        ) : undefined
      }
      empty={
        <EmptyState
          icon={<Icon name="users-x" size={24} />}
          title={query ? 'Nenhum colaborador encontrado' : 'Nenhum colaborador nesta lista'}
          subtitle={
            query
              ? 'Confira o nome, o documento ou o email digitado.'
              : 'Ajuste o período no Filtro Smart para ver outras datas.'
          }
          action={query ? { label: 'Limpar busca', onClick: () => changeQuery('') } : undefined}
        />
      }
    />
  );
}
