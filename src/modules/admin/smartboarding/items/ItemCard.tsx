import { Icon } from '@smartleader/ui';
import { Pencil, Trash2, RotateCcw } from 'lucide-react';
import type { OnboardingItem } from '../../../shared/onboarding/types';
import { useSmartboarding } from '../useSmartboarding';
import { iconOf, kindLabelOf } from '../data';
import styles from './ItemCard.module.css';

interface ItemCardProps {
  item: OnboardingItem;
  onEdit: () => void;
}

export function ItemCard({ item, onEdit }: ItemCardProps) {
  const { deleteItem, resetOfficialItem } = useSmartboarding();
  const iconName = iconOf(item.kind);

  function handleDelete() {
    if (item.isOfficial) return;
    const ok = window.confirm(
      `Remover "${item.name}"? Processos que referenciam este item perdem a referência.`,
    );
    if (ok) deleteItem(item.id);
  }

  function handleReset() {
    if (!item.isOfficial) return;
    resetOfficialItem(item.id);
  }

  return (
    <li className={styles.card} data-official={item.isOfficial}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name={iconName} variant="duo" size={20} />
      </span>

      <div className={styles.body}>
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
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={onEdit}
          aria-label={`Editar ${item.name}`}
          title="Editar"
        >
          <Pencil size={14} strokeWidth={2.2} />
        </button>
        {item.isOfficial ? (
          <button
            type="button"
            className={styles.iconBtn}
            onClick={handleReset}
            aria-label={`Restaurar ${item.name} ao padrão`}
            title="Restaurar default"
          >
            <RotateCcw size={14} strokeWidth={2.2} />
          </button>
        ) : (
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
            onClick={handleDelete}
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
