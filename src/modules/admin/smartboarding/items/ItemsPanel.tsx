import { useState, useMemo } from 'react';
import { Button } from '@smartleader/ui';
import { Plus } from 'lucide-react';
import type { ItemGroup, OnboardingItem } from '../../../shared/onboarding/types';
import { useSmartboarding } from '../useSmartboarding';
import { GROUP_LABELS } from '../data';
import { ItemCard } from './ItemCard';
import { ItemEditorModal } from './ItemEditorModal';
import { ResetConfirmModal } from '../shared/ResetConfirmModal';
import { RotateCcw } from 'lucide-react';
import styles from '../styles/smartboarding.module.css';

const GROUP_ORDER: ItemGroup[] = ['admissao-digital', 'onboarding'];

export function ItemsPanel() {
  const { draft } = useSmartboarding();
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const grouped = useMemo(() => {
    const byGroup: Record<ItemGroup, OnboardingItem[]> = {
      'admissao-digital': [],
      onboarding: [],
    };
    draft.items.forEach((item) => {
      byGroup[item.group].push(item);
    });
    return byGroup;
  }, [draft.items]);

  return (
    <div>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <h2 className={styles.toolbarTitle}>Catálogo de itens</h2>
          <p className={styles.toolbarHint}>
            Cada item é um tipo de passo que admin combina nos processos · oficiais não podem ser removidos.
          </p>
        </div>
        <div className={styles.toolbarActions}>
          <Button
            variant="destructive-tertiary"
            size="sm"
            iconLeading={<RotateCcw size={14} strokeWidth={2.2} />}
            onClick={() => setResetOpen(true)}
          >
            Resetar tudo
          </Button>
          <Button
            variant="primary"
            size="sm"
            iconLeading={<Plus size={14} strokeWidth={2.4} />}
            onClick={() => setEditingId('new')}
          >
            Novo item
          </Button>
        </div>
      </div>

      {GROUP_ORDER.map((group) => {
        const list = grouped[group];
        return (
          <section key={group} className={styles.groupSection}>
            <h3 className={styles.groupHeading}>
              {GROUP_LABELS[group]}
              <span className={styles.groupBadge}>{list.length}</span>
            </h3>
            {list.length === 0 ? (
              <div className={styles.emptyState}>
                <strong>Sem itens neste grupo ainda</strong>
                <p>Crie itens custom pra estender o catálogo · oficiais vêm pré-cadastrados.</p>
              </div>
            ) : (
              <ul className={styles.list}>
                {list.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onEdit={() => setEditingId(item.id)}
                  />
                ))}
              </ul>
            )}
          </section>
        );
      })}

      <ItemEditorModal
        itemId={editingId}
        onClose={() => setEditingId(null)}
      />
      <ResetConfirmModal open={resetOpen} onClose={() => setResetOpen(false)} />
    </div>
  );
}
