import { Icon } from '@smartleader/ui';
import type { ExperienceEntry } from '../data/mockProfile';
import styles from './ExperienceList.module.css';

export interface ExperienceListProps {
  items: ExperienceEntry[];
}

/** Experiências agrupadas por empresa · cada cargo vira um ponto na timeline. */
export function ExperienceList({ items }: ExperienceListProps) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id} className={styles.company}>
          <span className={styles.iconBox} aria-hidden="true">
            <Icon name="building-02" variant="single" size={20} strokeWidth={1.75} />
          </span>

          <div className={styles.content}>
            <p className={styles.companyName}>{item.company}</p>
            <p className={styles.tenure}>{item.tenure}</p>

            <ol className={styles.roles}>
              {item.roles.map((role) => (
                <li key={role.id} className={styles.role}>
                  <p className={styles.roleTitle}>{role.title}</p>
                  <p className={styles.rolePeriod}>{role.period}</p>
                </li>
              ))}
            </ol>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default ExperienceList;
