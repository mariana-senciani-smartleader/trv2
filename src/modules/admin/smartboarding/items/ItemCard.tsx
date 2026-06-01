import { Trash2, RotateCcw } from 'lucide-react';
import type { OnboardingItem } from '../../../shared/onboarding/types';
import { kindLabelOf } from '../data';
import styles from './ItemCard.module.css';

interface ItemCardProps {
  item: OnboardingItem;
  onEdit: () => void;
  /** Solicita abertura do modal de reset · só usado pra item.isOfficial. */
  onReset?: () => void;
  /** Solicita abertura do modal de delete · só usado pra item custom. */
  onDelete?: () => void;
}

export function ItemCard({ item, onEdit, onReset, onDelete }: ItemCardProps) {

  return (
    <li className={styles.card} data-official={item.isOfficial}>
      <button
        type="button"
        className={styles.body}
        onClick={onEdit}
        aria-label={`Editar ${item.name}`}
      >
        <div className={styles.header}>
          <h4 className={styles.name}>{item.name}</h4>
          <span
            className={styles.badge}
            data-variant={item.isOfficial ? 'official' : 'custom'}
          >
            {item.isOfficial ? 'oficial' : 'custom'}
          </span>
        </div>
        <div className={styles.metaRow}>
          <span className={styles.metaPill}>{kindLabelOf(item.kind)}</span>
          {item.title && (
            <span className={styles.metaTitle} title={item.title}>
              {item.title.replace(/\*/g, '')}
            </span>
          )}
        </div>
      </button>

      <div className={styles.actions}>
        {item.isOfficial ? (
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => onReset?.()}
            aria-label={`Restaurar ${item.name} ao padrão`}
            title="Restaurar default"
          >
            <RotateCcw size={14} strokeWidth={2.2} />
          </button>
        ) : (
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
            onClick={() => onDelete?.()}
            aria-label={`Excluir ${item.name}`}
            title="Excluir"
          >
            <Trash2 size={14} strokeWidth={2.2} />
          </button>
        )}
      </div>
    </li>
  );
}
