import { Select } from '@smartleader/ui';
import { MONTH_OPTIONS, YEAR_OPTIONS, splitYM, joinYM } from '../../../../data/candidate-detail';
import styles from './sections.module.css';

export interface MonthYearRowProps {
  value?: string;
  onChange: (ym: string) => void;
  idBase: string;
}

/* Par de selects mês + ano · edita uma data 'YYYY-MM'. */
export function MonthYearRow({ value, onChange, idBase }: MonthYearRowProps) {
  const { year, month } = splitYM(value);
  return (
    <div className={styles.editRow2}>
      <Select
        id={`${idBase}-m`}
        value={month}
        options={MONTH_OPTIONS}
        onChange={(m) => onChange(joinYM(year, m))}
        placeholder="Mês"
      />
      <Select
        id={`${idBase}-y`}
        value={year}
        options={YEAR_OPTIONS}
        onChange={(y) => onChange(joinYM(y, month))}
        placeholder="Ano"
      />
    </div>
  );
}
