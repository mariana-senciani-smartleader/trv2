import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Icon, Select } from '@smartleader/ui';
import { FieldLabel } from '../../NovaVaga/fields/FieldLabel';
import { ItemAccordion } from '../ItemAccordion';
import type {
  AplicacaoConfig,
  FieldRequirement,
} from '../../../data/aplicacao-fields';
import { getLanguageOptionsWithFlags } from '../../../data/language-options-with-flags';
import { NIVEL_IDIOMA_OPTIONS } from '../../../data/aplicacao-extras';
import styles from './preview-sections.module.css';

export interface IdiomasPreviewProps {
  config: AplicacaoConfig;
}

interface IdiomaItem {
  id: string;
  lang: string;
  nivel: string;
}

function emptyItem(): IdiomaItem {
  return {
    id: `idi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    lang: '',
    nivel: '',
  };
}

const isReq = (r: FieldRequirement) => r === 'required';

/* Pristine · sem idioma nem nível selecionados. */
function isPristineItem(it: IdiomaItem): boolean {
  return !it.lang && !it.nivel;
}

export function IdiomasPreview({ config }: IdiomasPreviewProps) {
  const [items, setItems] = useState<IdiomaItem[]>([]);
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const languageOptions = useMemo(() => getLanguageOptionsWithFlags(), []);
  const requiredForcedIdRef = useRef<string | null>(null);

  /* required → auto-add empty form · optional → auto-remove se forçado e pristine. */
  useEffect(() => {
    if (config.idiomas === 'required' && items.length === 0) {
      const newItem = emptyItem();
      requiredForcedIdRef.current = newItem.id;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza items ao mudar config.idiomas (required/optional) · depende de estado anterior + ref + pristine check, não derivável em render
      setItems([newItem]);
      setOpenItemId(newItem.id);
    } else if (config.idiomas === 'optional' && requiredForcedIdRef.current) {
      const forcedId = requiredForcedIdRef.current;
      if (items.length === 1 && items[0].id === forcedId && isPristineItem(items[0])) {
        setItems([]);
        setOpenItemId(null);
        requiredForcedIdRef.current = null;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reage só ao toggle required/optional do config; items/openItemId/ref são lidos mas não devem re-disparar o effect
  }, [config.idiomas]);

  function addItem() {
    const newItem = emptyItem();
    setItems((prev) => [...prev, newItem]);
    setOpenItemId(newItem.id);
  }

  function updateItem<K extends keyof IdiomaItem>(
    id: string,
    key: K,
    value: IdiomaItem[K],
  ) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [key]: value } : it)),
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  function getLabel(item: IdiomaItem, index: number): string {
    if (!item.lang) return `Idioma ${index + 1}`;
    const opt = languageOptions.find((o) => o.value === item.lang);
    return opt?.label ?? `Idioma ${index + 1}`;
  }

  return (
    <div className={styles.dynamicSection}>
      <FieldLabel required={isReq(config.idiomas)}>Idiomas</FieldLabel>

      {items.length === 0 && (
        <div className={styles.emptyState}>
          <span className={styles.emptyStateIcon} aria-hidden="true">
            <Icon name="globe-04" size={20} />
          </span>
          <p className={styles.emptyStateText}>Nenhum idioma adicionado</p>
        </div>
      )}

      {items.length > 0 && (
        <div className={styles.itemList} role="list">
          {items.map((item, index) => {
            /* Quando o user selecionou idioma · usa a bandeira como ícone do
               header · senão usa o ícone genérico do globe-04. */
            const langLeading = item.lang
              ? languageOptions.find((o) => o.value === item.lang)?.leading
              : null;
            return (
              <ItemAccordion
                key={item.id}
                icon={langLeading ?? <Icon name="globe-04" size={16} />}
                label={getLabel(item, index)}
                onRemove={() => removeItem(item.id)}
                removeLabel={`Remover idioma ${index + 1}`}
                open={openItemId === item.id}
                onToggle={(next) => setOpenItemId(next ? item.id : null)}
              >
                <div className={styles.formRow2}>
                  <Select
                    id={`idi-lang-${item.id}`}
                    label="Idioma"
                    required
                    value={item.lang}
                    options={languageOptions}
                    onChange={(v) => updateItem(item.id, 'lang', v)}
                    placeholder="Selecione um idioma"
                  />
                  <Select
                    id={`idi-nivel-${item.id}`}
                    label="Nível"
                    required
                    value={item.nivel}
                    options={NIVEL_IDIOMA_OPTIONS}
                    onChange={(v) => updateItem(item.id, 'nivel', v)}
                    placeholder="Selecione"
                  />
                </div>
              </ItemAccordion>
            );
          })}
        </div>
      )}

      <Button
        variant="secondary"
        iconLeading={<Icon name="plus" size={16} />}
        onClick={addItem}
        className={styles.addCta}
      >
        Adicionar idioma
      </Button>
    </div>
  );
}
