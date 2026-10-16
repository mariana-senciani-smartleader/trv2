import { Icon } from '@smartleader/ui';
import type { EducationEntry } from '../data/mockProfile';
import styles from './EducationList.module.css';

export interface EducationListProps {
  items: EducationEntry[];
}

/** Lista de formações · ícone, curso, instituição e período, com editar por item. */
export function EducationList({ items }: EducationListProps) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id} className={styles.item}>
          <span className={styles.iconBox} aria-hidden="true">
            <Icon name="graduation-hat-02" variant="single" size={20} strokeWidth={1.75} />
          </span>

          <div className={styles.content}>
            <p className={styles.title}>{item.degree}</p>
            <p className={styles.subtitle}>
              {item.institution} · {item.field}
            </p>
            <p className={styles.period}>{item.period}</p>
          </div>

          <button type="button" className={styles.edit} aria-label={`Editar ${item.degree}`}>
            <Icon name="edit-02" variant="single" size={16} strokeWidth={1.75} />
          </button>
        </li>
      ))}
    </ul>
  );
}

export default EducationList;
