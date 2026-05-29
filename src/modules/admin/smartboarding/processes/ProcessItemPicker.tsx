import { useState, useMemo } from 'react';
import { Modal, Button, Icon } from '@smartleader/ui';
import { Search } from 'lucide-react';
import type {
  ItemGroup,
  OnboardingItem,
} from '../../../shared/onboarding/types';
import { useSmartboarding } from '../useSmartboarding';
import { GROUP_LABELS, iconOf, kindLabelOf } from '../data';
import styles from './ProcessItemPicker.module.css';
import editorStyles from '../items/ItemEditorModal.module.css';

interface ProcessItemPickerProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (ids: string[]) => void;
  /* Items já selecionados no processo · aparecem com badge "já no fluxo"
     e ficam pré-marcados como adicionados (admin pode des-selecionar). */
  excludedIds: string[];
}

const GROUP_ORDER: ItemGroup[] = ['admissao-digital', 'onboarding'];

/* Wrapper · key={open} faz o picker remontar com state fresh cada vez que
   abre · evita setState em useEffect. */
export function ProcessItemPicker(props: ProcessItemPickerProps) {
  if (!props.open) return null;
  return <ProcessItemPickerBody {...props} />;
}

function ProcessItemPickerBody({
  onClose,
  onConfirm,
  excludedIds,
}: ProcessItemPickerProps) {
  const { draft } = useSmartboarding();
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = q
      ? draft.items.filter((i) => {
          return (
            i.name.toLowerCase().includes(q) ||
            (i.title ?? '').toLowerCase().includes(q) ||
            kindLabelOf(i.kind).toLowerCase().includes(q)
          );
        })
      : draft.items;

    const grouped: Record<ItemGroup, OnboardingItem[]> = {
      'admissao-digital': [],
      onboarding: [],
    };
    items.forEach((item) => {
      grouped[item.group].push(item);
    });
    return grouped;
  }, [draft.items, query]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleConfirm() {
    if (selected.size === 0) {
      onClose();
      return;
    }
    onConfirm(Array.from(selected));
  }

  const selectedCount = selected.size;

  return (
    <Modal
      open
      onClose={onClose}
      title="Adicionar itens ao processo"
      subtitle="Selecione um ou mais itens do catálogo · ordem pode ser ajustada depois"
      size="xl"
      maxHeight="85vh"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            disabled={selectedCount === 0}
            onClick={handleConfirm}
          >
            Adicionar {selectedCount > 0 ? `(${selectedCount})` : ''}
          </Button>
        </>
      }
    >
      <div className={styles.search}>
        <Search size={14} strokeWidth={2.2} />
        <input
          type="text"
          className={editorStyles.input}
          placeholder="Buscar item por nome, título ou tipo"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className={styles.results}>
        {GROUP_ORDER.map((group) => {
          const list = filtered[group];
          if (list.length === 0) return null;
          return (
            <section key={group} className={styles.groupSection}>
              <h4 className={styles.groupHeading}>{GROUP_LABELS[group]}</h4>
              <ul className={styles.list}>
                {list.map((item) => {
                  const isInProcess = excludedIds.includes(item.id);
                  const isSelected = selected.has(item.id);
                  return (
                    <li key={item.id}>
                      <label
                        className={styles.row}
                        data-selected={isSelected}
                        data-in-process={isInProcess}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggle(item.id)}
                        />
                        <span className={styles.icon} aria-hidden="true">
                          <Icon
                            name={iconOf(item.kind)}
                            variant="duo"
                            size={16}
                          />
                        </span>
                        <span className={styles.rowBody}>
                          <span className={styles.rowName}>{item.name}</span>
                          <span className={styles.rowMeta}>
                            {kindLabelOf(item.kind)}
                          </span>
                        </span>
                        {isInProcess && (
                          <span className={styles.inFlowBadge}>
                            já no fluxo
                          </span>
                        )}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        {filtered['admissao-digital'].length === 0 &&
          filtered['onboarding'].length === 0 && (
            <p className={styles.empty}>
              Nenhum item bate com &quot;{query}&quot;.
            </p>
          )}
      </div>
    </Modal>
  );
}
