import { Icon } from '@smartleader/ui';
import type { AttachmentEntry } from '../data/mockProfile';
import styles from './AttachmentList.module.css';

export interface AttachmentListProps {
  items: AttachmentEntry[];
}

/** Anexos do colaborador · thumbnail, nome, tamanho e remover. */
export function AttachmentList({ items }: AttachmentListProps) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id} className={styles.item}>
          {item.thumbnailUrl ? (
            <span
              className={styles.thumb}
              style={{ backgroundImage: `url(${item.thumbnailUrl})` }}
              aria-hidden="true"
            />
          ) : (
            <span className={`${styles.thumb} ${styles.thumbIcon}`} aria-hidden="true">
              <Icon name="file-05" variant="single" size={20} strokeWidth={1.75} />
            </span>
          )}

          <div className={styles.content}>
            <p className={styles.name}>{item.name}</p>
            <p className={styles.size}>{item.size}</p>
          </div>

          <button type="button" className={styles.remove} aria-label={`Remover ${item.name}`}>
            <Icon name="trash-01" variant="single" size={16} strokeWidth={1.75} />
          </button>
        </li>
      ))}
    </ul>
  );
}

export default AttachmentList;
