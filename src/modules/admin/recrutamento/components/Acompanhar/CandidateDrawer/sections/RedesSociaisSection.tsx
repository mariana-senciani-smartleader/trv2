import { useState } from 'react';
import { Icon, Input, Select } from '@smartleader/ui';
import { SOCIAL_PLATFORMS, type SocialPlatform } from '../../../../data/aplicacao-extras';
import { type CandidateSocial, makeDetailId } from '../../../../data/candidate-detail';
import { SocialPlatformIcon } from '../../../common/SocialPlatformIcon';
import { DrawerSection } from '../DrawerSection';
import styles from './sections.module.css';

export interface RedesSociaisSectionProps {
  value: CandidateSocial[];
  onChange: (next: CandidateSocial[]) => void;
  variant?: 'drawer' | 'card';
  divider?: boolean;
  title?: string;
}

export function RedesSociaisSection({ value, onChange, variant, divider, title }: RedesSociaisSectionProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<CandidateSocial[]>(value);

  function startEdit() {
    setDraft(value);
    setEditing(true);
  }
  function update(i: number, patch: Partial<CandidateSocial>) {
    setDraft((d) => d.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  }
  function remove(i: number) {
    setDraft((d) => d.filter((_, idx) => idx !== i));
  }
  function add() {
    setDraft((d) => [...d, { id: makeDetailId('soc'), platform: 'linkedin', handle: '' }]);
  }
  function save() {
    onChange(draft.filter((s) => s.platform && s.handle.trim()));
    setEditing(false);
  }

  return (
    <DrawerSection
      icon="share-01"
      title={title ?? 'Redes sociais'}
      editing={editing}
      variant={variant}
      divider={divider}
      onEdit={startEdit}
      onSave={save}
      onCancel={() => setEditing(false)}
    >
      {editing ? (
        <div className={styles.rowEditList}>
          {draft.map((social, i) => (
            <div key={social.id} className={styles.rowEdit}>
              <div className={styles.rowEditField}>
                <Select
                  id={`soc-${social.id}`}
                  value={social.platform}
                  options={SOCIAL_PLATFORMS}
                  onChange={(v) => update(i, { platform: v })}
                  placeholder="Plataforma"
                />
              </div>
              <div className={styles.rowEditField}>
                <Input
                  value={social.handle}
                  onChange={(e) => update(i, { handle: e.target.value })}
                  placeholder="@usuário ou link"
                  aria-label="Usuário ou link"
                />
              </div>
              <button
                type="button"
                className={styles.removeBtn}
                onClick={() => remove(i)}
                aria-label="Remover rede social"
              >
                <Icon name="trash-01" size={18} />
              </button>
            </div>
          ))}
          <button type="button" className={styles.addBtn} onClick={add}>
            <Icon name="plus" size={16} />
            Adicionar rede social
          </button>
        </div>
      ) : value.length === 0 ? (
        <span className={styles.emptyHint}>Nenhuma rede social cadastrada.</span>
      ) : (
        <div className={styles.socialTags}>
          {value.map((social) => (
            <span key={social.id} className={styles.socialTag}>
              <SocialPlatformIcon platform={social.platform as SocialPlatform} size={16} />
              {social.handle}
            </span>
          ))}
        </div>
      )}
    </DrawerSection>
  );
}
