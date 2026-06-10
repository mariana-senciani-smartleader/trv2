import type { ReactNode } from 'react';
import {
  Icon,
  Checkbox,
  Badge,
  type BadgeColor,
  type BadgeIcon,
  type IconName,
} from '@smartleader/ui';
import {
  type Job,
  type JobStatus,
  type JobType,
  JOB_STATUS_LABEL,
  JOB_TYPE_LABEL,
  JOB_CONTRACT_LABEL,
} from '../../data/types';
import type { SortColumn, SortDir } from '../../hooks/useJobsFilter';
import styles from './JobsTable.module.css';

const TYPE_BADGE: Record<JobType, BadgeColor> = {
  interno: 'orange',
  externo: 'brand',
  'interno-externo': 'purple',
  'nao-publicada': 'gray',
};

interface StatusBadgeConfig {
  color: BadgeColor;
  icon: BadgeIcon;
  iconNode?: ReactNode;
}

const STATUS_BADGE: Record<JobStatus, StatusBadgeConfig> = {
  ativa:     { color: 'success', icon: 'dot' },
  encerrada: { color: 'gray',    icon: 'dot' },
  rascunho:  { color: 'warning', icon: 'dot' },
  congelada: {
    color: 'brand',
    icon: 'icon-leading',
    iconNode: <Icon name="snowflake-01" size={12} />,
  },
};

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export interface JobsTableProps {
  jobs: Job[];
  selectedIds: Set<string>;
  allOnPageSelected: boolean;
  someOnPageSelected: boolean;
  sortBy: SortColumn;
  sortDir: SortDir;
  onSortChange: (column: SortColumn) => void;
  onToggleRow: (jobId: string) => void;
  onToggleAllOnPage: () => void;
  onOpenRowMenu: (jobId: string, anchor: HTMLElement) => void;
  openedRowMenuId: string | null;
}

interface SortableHeaderProps {
  label: string;
  column: SortColumn;
  activeColumn: SortColumn;
  activeDir: SortDir;
  onSort: (column: SortColumn) => void;
  align?: 'left' | 'right';
}

function SortableHeader({
  label,
  column,
  activeColumn,
  activeDir,
  onSort,
  align = 'left',
}: SortableHeaderProps) {
  const isActive = activeColumn === column;
  /* Coluna ativa mostra arrow-up ou arrow-down conforme direção. Inativa
     mostra arrow-down fade · sinaliza sortabilidade sem confundir com estado. */
  const iconName: IconName = isActive && activeDir === 'asc' ? 'arrow-up' : 'arrow-down';
  const ariaSort = isActive ? (activeDir === 'asc' ? 'ascending' : 'descending') : 'none';

  return (
    <button
      type="button"
      className={styles.sortBtn}
      data-active={isActive}
      data-align={align}
      onClick={() => onSort(column)}
      aria-sort={ariaSort}
    >
      <span>{label}</span>
      <span className={styles.sortIcon} data-active={isActive} aria-hidden="true">
        <Icon name={iconName} size={12} />
      </span>
    </button>
  );
}

export function JobsTable({
  jobs,
  selectedIds,
  allOnPageSelected,
  someOnPageSelected,
  sortBy,
  sortDir,
  onSortChange,
  onToggleRow,
  onToggleAllOnPage,
  onOpenRowMenu,
  openedRowMenuId,
}: JobsTableProps) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <colgroup>
          <col style={{ width: '30%' }} />
          <col style={{ width: '11%' }} />
          <col style={{ width: '12%' }} />
          <col style={{ width: '10%' }} />
          <col style={{ width: '11%' }} />
          <col style={{ width: '11%' }} />
          <col style={{ width: '10%' }} />
          <col style={{ width: '5%' }} />
        </colgroup>
        <thead>
          <tr className={styles.headerRow}>
            <th className={styles.th} scope="col">
              <div className={styles['th--leadCell']}>
                <span className={styles.checkboxCell}>
                  <Checkbox
                    checked={allOnPageSelected}
                    indeterminate={!allOnPageSelected && someOnPageSelected}
                    onChange={onToggleAllOnPage}
                    aria-label={allOnPageSelected ? 'Desmarcar todas as vagas desta página' : 'Selecionar todas as vagas desta página'}
                  />
                </span>
                <SortableHeader
                  label="Vaga"
                  column="title"
                  activeColumn={sortBy}
                  activeDir={sortDir}
                  onSort={onSortChange}
                />
              </div>
            </th>
            <th className={styles.th} scope="col">
              <SortableHeader label="Tipo" column="type" activeColumn={sortBy} activeDir={sortDir} onSort={onSortChange} />
            </th>
            <th className={styles.th} scope="col">
              <SortableHeader label="Contrato" column="contract" activeColumn={sortBy} activeDir={sortDir} onSort={onSortChange} />
            </th>
            <th className={styles.th} scope="col">
              <SortableHeader label="Data de abertura" column="openedAt" activeColumn={sortBy} activeDir={sortDir} onSort={onSortChange} />
            </th>
            <th className={styles.th} scope="col">
              <SortableHeader label="Data de fechamento" column="closedAt" activeColumn={sortBy} activeDir={sortDir} onSort={onSortChange} />
            </th>
            <th className={`${styles.th} ${styles['th--numeric']}`} scope="col">
              <SortableHeader label="Qtd. Candidatos" column="applicants" activeColumn={sortBy} activeDir={sortDir} onSort={onSortChange} align="right" />
            </th>
            <th className={styles.th} scope="col">
              <SortableHeader label="Status" column="status" activeColumn={sortBy} activeDir={sortDir} onSort={onSortChange} />
            </th>
            <th className={`${styles.th} ${styles['th--actions']}`} scope="col">
              <span className={styles.srOnly}>Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => {
            const isSelected = selectedIds.has(job.id);
            const statusCfg = STATUS_BADGE[job.status];
            return (
              <tr
                key={job.id}
                className={styles.row}
                data-selected={isSelected}
              >
                <td className={styles.td}>
                  <div className={styles.leadCell}>
                    <span className={styles.checkboxCell}>
                      <Checkbox
                        checked={isSelected}
                        onChange={() => onToggleRow(job.id)}
                        aria-label={`Selecionar vaga ${job.title}`}
                      />
                    </span>
                    <div className={styles.jobIdentity}>
                      <span className={styles.avatar} aria-hidden="true">
                        <Icon name="briefcase-01" size={16} />
                      </span>
                      <div className={styles.jobText}>
                        <span className={styles.jobTitle}>{job.title}</span>
                        <span className={styles.jobDept}>{job.department}</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className={styles.td}>
                  <Badge color={TYPE_BADGE[job.type]} type="pill-color">
                    {JOB_TYPE_LABEL[job.type]}
                  </Badge>
                </td>
                <td className={styles.td}>
                  <Badge color="gray" type="pill-color">
                    {JOB_CONTRACT_LABEL[job.contract]}
                  </Badge>
                </td>
                <td className={styles.td}>{formatDate(job.openedAt)}</td>
                <td className={styles.td}>{formatDate(job.closedAt)}</td>
                <td className={`${styles.td} ${styles['td--numeric']}`}>
                  {job.applicants}
                </td>
                <td className={styles.td}>
                  <Badge
                    type="badge-modern"
                    color={statusCfg.color}
                    icon={statusCfg.icon}
                    iconLeading={statusCfg.iconNode}
                  >
                    {JOB_STATUS_LABEL[job.status]}
                  </Badge>
                </td>
                <td className={`${styles.td} ${styles['td--actions']}`}>
                  <button
                    type="button"
                    className={styles.kebabBtn}
                    data-active={openedRowMenuId === job.id}
                    onClick={(e) => onOpenRowMenu(job.id, e.currentTarget)}
                    aria-label={`Ações para ${job.title}`}
                    aria-haspopup="menu"
                    aria-expanded={openedRowMenuId === job.id}
                  >
                    <Icon name="dots-vertical" size={20} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
