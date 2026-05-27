import { ChevronRight, Target } from 'lucide-react';
import { REPORT_TYPES } from '../logic/reports';
import styles from '../styles/reports.module.css';

interface ReportTypesListProps {
  onSelect: (typeId: string) => void;
}

export default function ReportTypesList({ onSelect }: ReportTypesListProps) {
  return (
    <div className={styles.shell}>
      <div className={styles.typesHeader}>
        <h2 className={styles.typesTitle}>Relatórios</h2>
      </div>
      <div className={styles.typesList}>
        {REPORT_TYPES.map(type => (
          <button
            key={type.id}
            type="button"
            className={styles.typeButton}
            onClick={() => onSelect(type.id)}
          >
            <span className={styles.typeButtonLeft}>
              <Target
                size={16}
                strokeWidth={2}
                className={styles.typeButtonIcon}
                aria-hidden="true"
              />
              {type.label}
            </span>
            <ChevronRight
              size={16}
              strokeWidth={2}
              className={styles.typeButtonArrow}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
