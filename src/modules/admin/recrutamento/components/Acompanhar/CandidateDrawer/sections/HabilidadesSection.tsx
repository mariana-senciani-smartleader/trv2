import { useState } from 'react';
import { Icon, Input, Select } from '@smartleader/ui';
import { NIVEL_HABILIDADE_OPTIONS } from '../../../../data/aplicacao-extras';
import { type CandidateSkill, makeDetailId } from '../../../../data/candidate-detail';
import { DrawerSection } from '../DrawerSection';
import styles from './sections.module.css';

/* Máximo de habilidades exibidas no estado colapsado · "Ver mais" revela o resto. */
const VISIBLE_LIMIT = 6;

export interface HabilidadesSectionProps {
  value: CandidateSkill[];
  onChange: (next: CandidateSkill[]) => void;
  variant?: 'drawer' | 'card';
  divider?: boolean;
  title?: string;
}

export function HabilidadesSection({ value, onChange, variant, divider, title }: HabilidadesSectionProps) {
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState<CandidateSkill[]>(value);

  function startEdit() {
    setDraft(value);
    setEditing(true);
  }
  function update(i: number, patch: Partial<CandidateSkill>) {
    setDraft((d) => d.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  }
  function remove(i: number) {
    setDraft((d) => d.filter((_, idx) => idx !== i));
  }
  function add() {
    setDraft((d) => [...d, { id: makeDetailId('skill'), name: '', level: '' }]);
  }
  function save() {
    onChange(draft.filter((s) => s.name.trim() && s.level));
    setEditing(false);
  }

  const canToggle = value.length > VISIBLE_LIMIT;
  const shown = expanded ? value : value.slice(0, VISIBLE_LIMIT);

  return (
    <DrawerSection
      icon="tool-02"
      title={title ?? 'Habilidades'}
      editing={editing}
      variant={variant}
      divider={divider}
      onEdit={startEdit}
      onSave={save}
      onCancel={() => setEditing(false)}
    >
      {editing ? (
        <div className={styles.rowEditList}>
          {draft.map((skill, i) => (
            <div key={skill.id} className={styles.rowEdit}>
              <div className={styles.rowEditField}>
                <Input
                  id={`skill-${skill.id}`}
                  value={skill.name}
                  onChange={(e) => update(i, { name: e.target.value })}
                  placeholder="Habilidade"
                />
              </div>
              <div className={styles.rowEditField}>
                <Select
                  id={`skill-lvl-${skill.id}`}
                  value={skill.level}
                  options={NIVEL_HABILIDADE_OPTIONS}
                  onChange={(v) => update(i, { level: v })}
                  placeholder="Nível"
                />
              </div>
              <button
                type="button"
                className={styles.removeBtn}
                onClick={() => remove(i)}
                aria-label="Remover habilidade"
              >
                <Icon name="trash-01" size={18} />
              </button>
            </div>
          ))}
          <button type="button" className={styles.addBtn} onClick={add}>
            <Icon name="plus" size={16} />
            Adicionar habilidade
          </button>
        </div>
      ) : value.length === 0 ? (
        <span className={styles.emptyHint}>Nenhuma habilidade cadastrada.</span>
      ) : (
        <div className={styles.skillsBlock}>
          <div className={styles.skillGrid}>
            {shown.map((skill) => {
              const lvl =
                NIVEL_HABILIDADE_OPTIONS.find((o) => o.value === skill.level)?.label ?? skill.level;
              return (
                <div key={skill.id} className={styles.skillCard}>
                  <span className={styles.fieldText}>{skill.name}</span>
                  <span className={styles.langLevel}>{lvl}</span>
                </div>
              );
            })}
          </div>
          {canToggle && (
            <button
              type="button"
              className={styles.seeMoreBtn}
              onClick={() => setExpanded((e) => !e)}
            >
              {expanded ? 'Ver menos' : 'Ver mais'}
            </button>
          )}
        </div>
      )}
    </DrawerSection>
  );
}
