import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Icon, Input, Select } from '@smartleader/ui';
import { FieldLabel } from '../../NovaVaga/fields/FieldLabel';
import { SocialPlatformIcon } from '../../common/SocialPlatformIcon';
import { ItemAccordion } from '../ItemAccordion';
import type {
  AplicacaoConfig,
  FieldRequirement,
} from '../../../data/aplicacao-fields';
import {
  SOCIAL_PLATFORMS,
  type SocialPlatform,
  getSocialPlatform,
} from '../../../data/aplicacao-extras';
import styles from './preview-sections.module.css';

export interface RedesSociaisPreviewProps {
  config: AplicacaoConfig;
}

interface RedeSocialItem {
  id: string;
  platform: SocialPlatform | '';
  url: string;
}

function emptyItem(): RedeSocialItem {
  return {
    id: `soc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    platform: '',
    url: '',
  };
}

const isReq = (r: FieldRequirement) => r === 'required';

/* Pristine · sem plataforma nem URL preenchidas. */
function isPristineItem(it: RedeSocialItem): boolean {
  return !it.platform && !it.url;
}

export function RedesSociaisPreview({ config }: RedesSociaisPreviewProps) {
  const [items, setItems] = useState<RedeSocialItem[]>([]);
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const requiredForcedIdRef = useRef<string | null>(null);

  const platformOptions = useMemo(
    () =>
      SOCIAL_PLATFORMS.map((p) => ({
        value: p.value,
        label: p.label,
        leading: <SocialPlatformIcon platform={p.value} size={20} />,
      })),
    [],
  );

  /* required → auto-add empty form · optional → auto-remove se forçado e pristine. */
  useEffect(() => {
    if (config.redesSociais === 'required' && items.length === 0) {
      const newItem = emptyItem();
      requiredForcedIdRef.current = newItem.id;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza items ao mudar config.redesSociais (required/optional) · depende de estado anterior + ref + pristine check, não derivável em render
      setItems([newItem]);
      setOpenItemId(newItem.id);
    } else if (config.redesSociais === 'optional' && requiredForcedIdRef.current) {
      const forcedId = requiredForcedIdRef.current;
      if (items.length === 1 && items[0].id === forcedId && isPristineItem(items[0])) {
        setItems([]);
        setOpenItemId(null);
        requiredForcedIdRef.current = null;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reage só ao toggle required/optional do config; items/openItemId/ref são lidos mas não devem re-disparar o effect
  }, [config.redesSociais]);

  function addItem() {
    const newItem = emptyItem();
    setItems((prev) => [...prev, newItem]);
    setOpenItemId(newItem.id);
  }

  function updateItem<K extends keyof RedeSocialItem>(
    id: string,
    key: K,
    value: RedeSocialItem[K],
  ) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [key]: value } : it)),
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  function getLabel(item: RedeSocialItem, index: number): string {
    if (!item.platform) return `Rede social ${index + 1}`;
    return getSocialPlatform(item.platform)?.label ?? `Rede social ${index + 1}`;
  }

  return (
    <div className={styles.dynamicSection}>
      <FieldLabel required={isReq(config.redesSociais)}>Redes sociais</FieldLabel>

      {items.length === 0 && (
        <div className={styles.emptyState}>
          <span className={styles.emptyStateIcon} aria-hidden="true">
            <Icon name="share-04" size={20} />
          </span>
          <p className={styles.emptyStateText}>
            Nenhuma rede social adicionada
          </p>
        </div>
      )}

      {items.length > 0 && (
        <div className={styles.itemList} role="list">
          {items.map((item, index) => {
            const socialLeading = item.platform ? (
              <SocialPlatformIcon platform={item.platform} size={16} />
            ) : null;
            const urlPlaceholder = item.platform
              ? getSocialPlatform(item.platform)?.urlPlaceholder ?? 'https://'
              : 'https://';

            return (
              <ItemAccordion
                key={item.id}
                icon={socialLeading ?? <Icon name="share-04" size={16} />}
                label={getLabel(item, index)}
                onRemove={() => removeItem(item.id)}
                removeLabel={`Remover rede social ${index + 1}`}
                open={openItemId === item.id}
                onToggle={(next) => setOpenItemId(next ? item.id : null)}
              >
                <div className={styles.formRow2}>
                  <Select
                    id={`soc-platform-${item.id}`}
                    label="Plataforma"
                    required
                    value={item.platform}
                    options={platformOptions}
                    onChange={(v) => updateItem(item.id, 'platform', v as SocialPlatform)}
                    placeholder="Selecione"
                  />
                  <Input
                    label="URL"
                    required
                    type="url"
                    value={item.url}
                    onChange={(e) => updateItem(item.id, 'url', e.target.value)}
                    placeholder={urlPlaceholder}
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
        Adicionar rede social
      </Button>
    </div>
  );
}
