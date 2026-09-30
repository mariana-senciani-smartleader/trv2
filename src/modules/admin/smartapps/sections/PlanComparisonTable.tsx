import { Check, Minus } from 'lucide-react';
import styles from './planComparisonTable.module.css';

export interface ComparisonColumn {
  id: string;
  label: string;
  /** Coluna em destaque (plano recomendado). */
  highlighted?: boolean;
}

export interface ComparisonRow {
  label: string;
  /** Um valor por coluna · boolean vira ✓ ou traço. */
  values: (string | boolean)[];
}

interface PlanComparisonTableProps {
  columns: ComparisonColumn[];
  rows: ComparisonRow[];
  /** Rótulo acessível da tabela. */
  caption: string;
}

/* Tabela comparativa de planos · primeira coluna sticky e scroll
   horizontal no mobile. Genérica: colunas = planos, linhas = atributos. */
export default function PlanComparisonTable({ columns, rows, caption }: PlanComparisonTableProps) {
  return (
    <div className={styles.scroller} role="region" aria-label={caption} tabIndex={0}>
      <table className={styles.table}>
        <caption className={styles.srOnly}>{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.labelHead}>Recurso</th>
            {columns.map((col) => (
              <th
                key={col.id}
                scope="col"
                className={`${styles.planHead} ${col.highlighted ? styles.highlighted : ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className={styles.labelCell}>{row.label}</th>
              {row.values.map((value, i) => (
                <td
                  key={columns[i]?.id ?? i}
                  className={`${styles.valueCell} ${columns[i]?.highlighted ? styles.highlighted : ''}`}
                >
                  {value === true ? (
                    <span className={styles.yes} aria-label="Incluído">
                      <Check size={14} strokeWidth={2.75} />
                    </span>
                  ) : value === false ? (
                    <span className={styles.no} aria-label="Não incluído">
                      <Minus size={14} strokeWidth={2.25} />
                    </span>
                  ) : (
                    value
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
