import { useState } from 'react';
import { Icon, Input, Select } from '@smartleader/ui';
import { TIPO_CURSO_OPTIONS } from '../../../../data/aplicacao-extras';
import {
  type CandidateEducation,
  EDUCATION_STATUS_OPTIONS,
  durationLabel,
  formatMonthYear,
  makeDetailId,
} from '../../../../data/candidate-detail';
import { Favicon } from '../../../common/Favicon/Favicon';
import { DrawerSection } from '../DrawerSection';
import { ExpandableText } from './ExpandableText';
import { MonthYearRow } from './MonthYearRow';
import styles from './sections.module.css';

export interface EducacaoSectionProps {
  value: CandidateEducation[];
  onChange: (next: CandidateEducation[]) => void;
  variant?: 'drawer' | 'card';
  divider?: boolean;
  title?: string;
  subtitle?: string;
  /** Inicia em modo formulário já aberto · onboarding (form-first, sem itens
     pré-preenchidos). Default false → começa em view (perfil/drawer). */
  defaultEditing?: boolean;
}

function EntryLogo({ domain, name }: { domain?: string; name: string }) {
  return (
    <span className={styles.logo} aria-hidden="true">
      {domain ? <Favicon domain={domain} name={name} size={20} /> : name.charAt(0).toUpperCase()}
    </span>
  );
}

function datesLine(e: CandidateEducation): string {
  const end = e.current ? 'atual' : formatMonthYear(e.endDate);
  return `${formatMonthYear(e.startDate)} - ${end} • ${durationLabel(e.startDate, e.endDate, e.current)}`;
}

export function EducacaoSection({ value, onChange, variant, divider, title, subtitle, defaultEditing }: EducacaoSectionProps) {
  const [editing, setEditing] = useState(defaultEditing ?? false);
  const [draft, setDraft] = useState<CandidateEducation[]>(() =>
    defaultEditing && value.length === 0
      ? [{ id: makeDetailId('edu'), institution: '', course: '', degreeLevel: 'graduacao', status: 'concluido', startDate: '' }]
      : value,
  );

  function startEdit() {
    setDraft(value);
    setEditing(true);
  }
  function update(i: number, patch: Partial<CandidateEducation>) {
    setDraft((d) => d.map((e, idx) => (idx === i ? { ...e, ...patch } : e)));
  }
  function remove(i: number) {
    setDraft((d) => d.filter((_, idx) => idx !== i));
  }
  function add() {
    setDraft((d) => [
      ...d,
      {
        id: makeDetailId('edu'),
        institution: '',
        course: '',
        degreeLevel: 'graduacao',
        status: 'concluido',
        startDate: '',
      },
    ]);
  }
  function save() {
    onChange(draft.filter((e) => e.institution.trim() && e.course.trim()));
    setEditing(false);
  }

  return (
    <DrawerSection
      icon="graduation-hat-02"
      title={title ?? 'Educação'}
      subtitle={subtitle}
      editing={editing}
      variant={variant}
      divider={divider}
      onEdit={startEdit}
      onSave={save}
      onCancel={() => setEditing(false)}
    >
      {editing ? (
        <div className={styles.entryCards}>
          {draft.map((edu, i) => (
            <div key={edu.id} className={styles.entryCard}>
              <div className={styles.entryCardHead}>
                <span className={styles.entryCardTitle}>Formação {i + 1}</span>
                <button
                  type="button"
                  className={styles.removeBtn}
                  onClick={() => remove(i)}
                  aria-label="Remover formação"
                >
                  <Icon name="trash-01" size={18} />
                </button>
              </div>
              <Input
                label="Instituição"
                value={edu.institution}
                onChange={(e) => update(i, { institution: e.target.value })}
                placeholder="Nome da instituição"
              />
              <Input
                label="Curso"
                value={edu.course}
                onChange={(e) => update(i, { course: e.target.value })}
                placeholder="Ex: Ciência da Computação"
              />
              <div className={styles.editRow2}>
                <Select
                  id={`edu-level-${edu.id}`}
                  label="Nível"
                  value={edu.degreeLevel}
                  options={TIPO_CURSO_OPTIONS}
                  onChange={(v) => update(i, { degreeLevel: v })}
                  placeholder="Nível"
                />
                <Select
                  id={`edu-status-${edu.id}`}
                  label="Status"
                  value={edu.status}
                  options={EDUCATION_STATUS_OPTIONS}
                  onChange={(v) => update(i, { status: v as CandidateEducation['status'] })}
                  placeholder="Status"
                />
              </div>
              <div>
                <span className={styles.fieldLabel}>Início</span>
                <MonthYearRow
                  value={edu.startDate}
                  onChange={(ym) => update(i, { startDate: ym })}
                  idBase={`edu-start-${edu.id}`}
                />
              </div>
              {!edu.current && (
                <div>
                  <span className={styles.fieldLabel}>Fim</span>
                  <MonthYearRow
                    value={edu.endDate}
                    onChange={(ym) => update(i, { endDate: ym })}
                    idBase={`edu-end-${edu.id}`}
                  />
                </div>
              )}
              <label className={styles.currentRow}>
                <input
                  type="checkbox"
                  checked={!!edu.current}
                  onChange={(e) =>
                    update(i, { current: e.target.checked, endDate: e.target.checked ? undefined : edu.endDate })
                  }
                />
                Cursando atualmente
              </label>
              <Input
                label="Localidade"
                value={edu.location ?? ''}
                onChange={(e) => update(i, { location: e.target.value })}
                placeholder="Cidade, país"
              />
              <div className={styles.editFull}>
                <span className={styles.fieldLabel}>Descrição</span>
                <textarea
                  className={styles.textarea}
                  value={edu.description ?? ''}
                  onChange={(e) => update(i, { description: e.target.value })}
                  placeholder="Sobre a formação..."
                />
              </div>
            </div>
          ))}
          <button type="button" className={styles.addBtn} onClick={add}>
            <Icon name="plus" size={16} />
            Adicionar formação
          </button>
        </div>
      ) : value.length === 0 ? (
        <span className={styles.emptyHint}>Nenhuma formação cadastrada.</span>
      ) : (
        <div className={styles.entries}>
          {value.map((edu) => {
            const degree = TIPO_CURSO_OPTIONS.find((o) => o.value === edu.degreeLevel)?.label ?? edu.degreeLevel;
            const status = EDUCATION_STATUS_OPTIONS.find((o) => o.value === edu.status)?.label ?? edu.status;
            return (
              <div key={edu.id} className={styles.eduItem}>
                <EntryLogo domain={edu.institutionDomain} name={edu.institution} />
                <div className={styles.eduBody}>
                  <span className={styles.entryStrong}>{edu.institution}</span>
                  <span className={styles.entryStrong}>{edu.course}</span>
                  <span className={styles.entryMuted}>{`${degree} • ${status}`}</span>
                  <span className={styles.entryMuted}>{datesLine(edu)}</span>
                  {edu.location && <span className={styles.entryMuted}>{edu.location}</span>}
                  {edu.description && (
                    <div className={styles.roleDesc}>
                      <ExpandableText text={edu.description} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DrawerSection>
  );
}
