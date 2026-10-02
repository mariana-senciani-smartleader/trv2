import { useState } from 'react';
import { Icon, Select } from '@smartleader/ui';
import { getLanguageOptionsWithFlags } from '../../../../data/language-options-with-flags';
import { NIVEL_IDIOMA_OPTIONS } from '../../../../data/aplicacao-extras';
import { type CandidateLanguage, makeDetailId } from '../../../../data/candidate-detail';
import { DrawerSection } from '../DrawerSection';
import styles from './sections.module.css';

/* Options do Select com bandeira SVG no leading (mesmo do form de aplicação). */
const LANGUAGE_FLAG_OPTIONS = getLanguageOptionsWithFlags();

export interface IdiomasSectionProps {
  value: CandidateLanguage[];
  onChange: (next: CandidateLanguage[]) => void;
  variant?: 'drawer' | 'card';
  divider?: boolean;
  title?: string;
}

export function IdiomasSection({ value, onChange, variant, divider, title }: IdiomasSectionProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<CandidateLanguage[]>(value);

  function startEdit() {
    setDraft(value);
    setEditing(true);
  }
  function update(i: number, patch: Partial<CandidateLanguage>) {
    setDraft((d) => d.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }
  function remove(i: number) {
    setDraft((d) => d.filter((_, idx) => idx !== i));
  }
  function add() {
    setDraft((d) => [...d, { id: makeDetailId('lang'), code: '', level: '' }]);
  }
  function save() {
    onChange(draft.filter((l) => l.code && l.level));
    setEditing(false);
  }

  return (
    <DrawerSection
      icon="translate-01"
      title={title ?? 'Idiomas'}
      editing={editing}
      variant={variant}
      divider={divider}
      onEdit={startEdit}
      onSave={save}
      onCancel={() => setEditing(false)}
    >
      {editing ? (
        <div className={styles.rowEditList}>
          {draft.map((lang, i) => (
            <div key={lang.id} className={styles.rowEdit}>
              <div className={styles.rowEditField}>
                <Select
                  id={`lang-${lang.id}`}
                  value={lang.code}
                  options={LANGUAGE_FLAG_OPTIONS}
                  onChange={(v) => update(i, { code: v })}
                  placeholder="Idioma"
                />
              </div>
              <div className={styles.rowEditField}>
                <Select
                  id={`lvl-${lang.id}`}
                  value={lang.level}
                  options={NIVEL_IDIOMA_OPTIONS}
                  onChange={(v) => update(i, { level: v })}
                  placeholder="Nível"
                />
              </div>
              <button
                type="button"
                className={styles.removeBtn}
                onClick={() => remove(i)}
                aria-label="Remover idioma"
              >
                <Icon name="trash-01" size={18} />
              </button>
            </div>
          ))}
          <button type="button" className={styles.addBtn} onClick={add}>
            <Icon name="plus" size={16} />
            Adicionar idioma
          </button>
        </div>
      ) : value.length === 0 ? (
        <span className={styles.emptyHint}>Nenhum idioma cadastrado.</span>
      ) : (
        <div className={styles.langGrid}>
          {value.map((lang) => {
            const opt = LANGUAGE_FLAG_OPTIONS.find((o) => o.value === lang.code);
            const lvl = NIVEL_IDIOMA_OPTIONS.find((o) => o.value === lang.level)?.label ?? lang.level;
            return (
              <div key={lang.id} className={styles.langItem}>
                <span className={styles.flag} aria-hidden="true">
                  {opt?.leading}
                </span>
                <span className={styles.langText}>
                  <span className={styles.fieldText}>{opt?.label ?? lang.code}</span>
                  <span className={styles.langLevel}>{lvl}</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </DrawerSection>
  );
}
