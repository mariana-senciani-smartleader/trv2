import type { ReactNode } from 'react';
import { Truck, Package, AlertCircle } from 'lucide-react';
import { Checkbox, Badge } from '@smartleader/ui';
import type { DeliveryMode } from '../../data/types';
import styles from './DeliveryGroup.module.css';

interface DeliveryGroupProps {
  modality: DeliveryMode;
  /** When true, this is the "to be assigned" bucket (no address/unit yet). */
  unassigned?: boolean;
  title: ReactNode;
  subtitle?: ReactNode;
  allSelected: boolean;
  someSelected: boolean;
  onToggleAll: (selected: boolean) => void;
  children: ReactNode;
}

export default function DeliveryGroup({
  modality,
  unassigned = false,
  title,
  subtitle,
  allSelected,
  someSelected,
  onToggleAll,
  children,
}: DeliveryGroupProps) {
  const isFrete = modality === 'frete';

  return (
    <section className={styles.group}>
      <header className={styles.header}>
        <Checkbox
          checked={allSelected}
          indeterminate={!allSelected && someSelected}
          onChange={onToggleAll}
          aria-label="Selecionar todos os itens do grupo"
        />
        <div className={styles.heading}>
          <div className={styles.titleRow}>
            <Badge
              type="badge-modern"
              color={isFrete ? 'blue' : 'purple'}
              icon="icon-leading"
              iconLeading={isFrete ? <Truck size={12} /> : <Package size={12} />}
            >
              {isFrete ? 'Frete' : 'Retirada'}
            </Badge>
            <span className={styles.title}>{title}</span>
          </div>
          {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
        </div>
        {unassigned && (
          <span className={styles.warning}>
            <AlertCircle size={14} />
            {isFrete ? 'Defina o endereço' : 'Defina a unidade'}
          </span>
        )}
      </header>

      <div className={styles.items}>{children}</div>
    </section>
  );
}
