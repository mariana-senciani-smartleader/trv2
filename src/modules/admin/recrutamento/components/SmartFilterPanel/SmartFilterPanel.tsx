import { useRef, type RefObject } from 'react';
import { Checkbox } from '@smartleader/ui';
import {
  JOB_TYPE_LABEL,
  JOB_CONTRACT_LABEL,
  JOB_STATUS_LABEL,
  type JobContract,
  type JobStatus,
  type JobType,
} from '../../data/types';
import {
  type JobFilters,
  EMPTY_FILTERS,
  countActiveFilters,
} from '../../hooks/useJobsFilter';
import { useAnchoredPosition } from '../../hooks/useAnchoredPosition';
import { useDismissable } from '../../hooks/useDismissable';
import styles from './SmartFilterPanel.module.css';

const TYPE_OPTIONS = Object.keys(JOB_TYPE_LABEL) as JobType[];
const CONTRACT_OPTIONS = Object.keys(JOB_CONTRACT_LABEL) as JobContract[];
const STATUS_OPTIONS = Object.keys(JOB_STATUS_LABEL) as JobStatus[];

export interface SmartFilterPanelProps {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  filters: JobFilters;
  onChange: (next: JobFilters) => void;
  onClose: () => void;
}

export function SmartFilterPanel({
  open,
  anchorRef,
  filters,
  onChange,
  onClose,
}: SmartFilterPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const pos = useAnchoredPosition(anchorRef, open);
  useDismissable(panelRef, anchorRef, open, onClose);

  if (!open || !pos) return null;

  function toggleType(value: JobType) {
    const next = filters.type.includes(value)
      ? filters.type.filter((v) => v !== value)
      : [...filters.type, value];
    onChange({ ...filters, type: next });
  }

  function toggleContract(value: JobContract) {
    const next = filters.contract.includes(value)
      ? filters.contract.filter((v) => v !== value)
      : [...filters.contract, value];
    onChange({ ...filters, contract: next });
  }

  function toggleStatus(value: JobStatus) {
    const next = filters.status.includes(value)
      ? filters.status.filter((v) => v !== value)
      : [...filters.status, value];
    onChange({ ...filters, status: next });
  }

  function setDate(key: keyof JobFilters, value: string) {
    onChange({ ...filters, [key]: value });
  }

  function clearAll() {
    onChange(EMPTY_FILTERS);
  }

  const activeCount = countActiveFilters(filters);

  return (
    <div
      ref={panelRef}
      className={styles.panel}
      style={{ top: pos.top, left: pos.left }}
      role="dialog"
      aria-label="Filtros de vagas"
    >
      <header className={styles.header}>
        <h2 className={styles.title}>Filtros</h2>
        {activeCount > 0 && (
          <span className={styles.activeCount}>{activeCount} ativo{activeCount > 1 ? 's' : ''}</span>
        )}
      </header>

      <div className={styles.body}>
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Tipo</h3>
          <div className={styles.options}>
            {TYPE_OPTIONS.map((opt) => (
              <label key={opt} className={styles.option}>
                <Checkbox
                  checked={filters.type.includes(opt)}
                  onChange={() => toggleType(opt)}
                  aria-label={JOB_TYPE_LABEL[opt]}
                />
                {JOB_TYPE_LABEL[opt]}
              </label>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Contrato</h3>
          <div className={styles.options}>
            {CONTRACT_OPTIONS.map((opt) => (
              <label key={opt} className={styles.option}>
                <Checkbox
                  checked={filters.contract.includes(opt)}
                  onChange={() => toggleContract(opt)}
                  aria-label={JOB_CONTRACT_LABEL[opt]}
                />
                {JOB_CONTRACT_LABEL[opt]}
              </label>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Status</h3>
          <div className={styles.options}>
            {STATUS_OPTIONS.map((opt) => (
              <label key={opt} className={styles.option}>
                <Checkbox
                  checked={filters.status.includes(opt)}
                  onChange={() => toggleStatus(opt)}
                  aria-label={JOB_STATUS_LABEL[opt]}
                />
                {JOB_STATUS_LABEL[opt]}
              </label>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Data de abertura</h3>
          <div className={styles.dateRow}>
            <div className={styles.dateField}>
              <span className={styles.dateLabel}>De</span>
              <input
                type="date"
                className={styles.dateInput}
                value={filters.openedFrom}
                onChange={(e) => setDate('openedFrom', e.target.value)}
              />
            </div>
            <div className={styles.dateField}>
              <span className={styles.dateLabel}>Até</span>
              <input
                type="date"
                className={styles.dateInput}
                value={filters.openedTo}
                onChange={(e) => setDate('openedTo', e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Data de fechamento</h3>
          <div className={styles.dateRow}>
            <div className={styles.dateField}>
              <span className={styles.dateLabel}>De</span>
              <input
                type="date"
                className={styles.dateInput}
                value={filters.closedFrom}
                onChange={(e) => setDate('closedFrom', e.target.value)}
              />
            </div>
            <div className={styles.dateField}>
              <span className={styles.dateLabel}>Até</span>
              <input
                type="date"
                className={styles.dateInput}
                value={filters.closedTo}
                onChange={(e) => setDate('closedTo', e.target.value)}
              />
            </div>
          </div>
        </section>
      </div>

      <footer className={styles.footer}>
        <button
          type="button"
          className={styles.clearBtn}
          onClick={clearAll}
          disabled={activeCount === 0}
        >
          Limpar filtros
        </button>
      </footer>
    </div>
  );
}
