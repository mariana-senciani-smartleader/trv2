import { useState, useMemo } from 'react';
import { Button } from '@smartleader/ui';
import { Plus, Calendar } from 'lucide-react';
import type { ItemGroup, OnboardingItem } from '../../../shared/onboarding/types';
import { useSmartboarding } from '../useSmartboarding';
import { GROUP_LABELS } from '../data';
import { PanelHeader } from '../shared/PanelHeader';
import { ItemCard } from './ItemCard';
import { ItemEditorModal } from './ItemEditorModal';
import { ResetConfirmModal } from '../shared/ResetConfirmModal';
import { DeleteConfirmModal } from '../shared/DeleteConfirmModal';
import styles from '../styles/smartboarding.module.css';

const GROUP_ORDER: ItemGroup[] = ['admissao-digital', 'onboarding'];

export function ItemsPanel() {
  const { draft } = useSmartboarding();
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  /* itemId selecionado pra reset · null = modal fechado. */
  const [resetItemId, setResetItemId] = useState<string | null>(null);
  /* itemId selecionado pra delete · null = modal fechado. */
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const grouped = useMemo(() => {
    const term = search.trim().toLowerCase();
    const byGroup: Record<ItemGroup, OnboardingItem[]> = {
      'admissao-digital': [],
      onboarding: [],
    };
    draft.items
      .filter((item) =>
        !term ||
        item.name.toLowerCase().includes(term) ||
        item.title.toLowerCase().includes(term),
      )
      .forEach((item) => {
        byGroup[item.group].push(item);
      });
    return byGroup;
  }, [draft.items, search]);

  return (
    <div>
      <PanelHeader
        variant="filter"
        searchPlaceholder="Buscar por item..."
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          { label: 'Grupo' },
          { label: 'Tipo' },
          {
            label: 'Grupo',
            iconLeading: <Calendar size={14} strokeWidth={2} />,
          },
        ]}
        actions={
          <Button
            variant="primary"
            size="sm"
            iconLeading={<Plus size={14} strokeWidth={2.4} />}
            onClick={() => setEditingId('new')}
          >
            Novo item
          </Button>
        }
      />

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
                    onReset={() => setResetItemId(item.id)}
                    onDelete={() => setDeleteItemId(item.id)}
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
      <ResetConfirmModal
        itemId={resetItemId}
        onClose={() => setResetItemId(null)}
      />
      <DeleteConfirmModal
        itemId={deleteItemId}
        onClose={() => setDeleteItemId(null)}
      />
    </div>
  );
}
