import { useState } from 'react';
import { Icon, Input, Select, type IconName } from '@smartleader/ui';
import { COMO_ENCONTROU_OPTIONS } from '../../../../data/como-encontrou-options';
import { DrawerSection } from '../DrawerSection';
import { ExpandableText } from './ExpandableText';
import styles from './sections.module.css';

export interface PersonalInfoValue {
  email: string;
  phone?: string;
  location?: string;
  howFound?: string;
  salaryExpectation?: number;
  resumeFileName?: string;
  about?: string;
}

export interface InformacoesPessoaisSectionProps {
  value: PersonalInfoValue;
  onChange: (next: PersonalInfoValue) => void;
}

function formatBRL(n?: number): string {
  if (n == null) return '—';
  return `R$ ${n.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

function Field({ label, icon, children }: { label: string; icon: IconName; children: React.ReactNode }) {
  return (
    <div className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      <div className={styles.fieldValue}>
        <span className={styles.fieldIcon} aria-hidden="true">
          <Icon name={icon} size={16} />
        </span>
        {children}
      </div>
    </div>
  );
}

export function InformacoesPessoaisSection({ value, onChange }: InformacoesPessoaisSectionProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<PersonalInfoValue>(value);

  function startEdit() {
    setDraft(value);
    setEditing(true);
  }
  function save() {
    onChange(draft);
    setEditing(false);
  }
  function cancel() {
    setEditing(false);
  }

  const howFoundLabel =
    COMO_ENCONTROU_OPTIONS.find((o) => o.value === value.howFound)?.label ?? value.howFound ?? '—';

  return (
    <DrawerSection
      icon="user-01"
      title="Informações pessoais"
      editing={editing}
      onEdit={startEdit}
      onSave={save}
      onCancel={cancel}
    >
      {editing ? (
        <div className={styles.editGrid}>
          <Input
            label="Email"
            value={draft.email}
            onChange={(e) => setDraft({ ...draft, email: e.target.value })}
          />
          <Input
            label="Contato"
            value={draft.phone ?? ''}
            onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            placeholder="(00) 00000-0000"
          />
          <Input
            label="Localidade"
            value={draft.location ?? ''}
            onChange={(e) => setDraft({ ...draft, location: e.target.value })}
            placeholder="Cidade"
          />
          <Input
            label="Expectativa salarial"
            prefix="R$"
            value={draft.salaryExpectation != null ? String(draft.salaryExpectation) : ''}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '');
              setDraft({ ...draft, salaryExpectation: digits ? Number(digits) : undefined });
            }}
            placeholder="0,00"
          />
          <Select
            id="info-howfound"
            label="Como soube da vaga"
            value={draft.howFound ?? ''}
            options={COMO_ENCONTROU_OPTIONS}
            onChange={(v) => setDraft({ ...draft, howFound: v })}
            placeholder="Selecione"
          />
          <Input
            label="Currículo"
            value={draft.resumeFileName ?? ''}
            onChange={(e) => setDraft({ ...draft, resumeFileName: e.target.value })}
            placeholder="arquivo.pdf"
          />
          <div className={styles.editFull}>
            <span className={styles.fieldLabel}>Sobre mim</span>
            <textarea
              className={styles.textarea}
              value={draft.about ?? ''}
              onChange={(e) => setDraft({ ...draft, about: e.target.value })}
              placeholder="Um resumo sobre o candidato..."
            />
          </div>
        </div>
      ) : (
        <>
          <div className={styles.fieldGrid}>
            <div className={styles.fieldCol}>
              <Field label="Email" icon="mail-01">
                <span className={styles.fieldText}>{value.email}</span>
              </Field>
              <Field label="Localidade" icon="marker-pin-01">
                <span className={styles.fieldText}>{value.location ?? '—'}</span>
              </Field>
              <Field label="Como soube da vaga" icon="monitor-03">
                <span className={styles.fieldText}>{howFoundLabel}</span>
              </Field>
            </div>
            <div className={styles.fieldCol}>
              <Field label="Contato" icon="phone-01">
                <span className={styles.fieldText}>{value.phone ?? '—'}</span>
              </Field>
              <Field label="Expectativa salarial" icon="bank-note-01">
                <span className={styles.fieldText}>{formatBRL(value.salaryExpectation)}</span>
              </Field>
              <Field label="Currículo" icon="file-download-03">
                {value.resumeFileName ? (
                  <button type="button" className={styles.linkText}>
                    {value.resumeFileName}
                  </button>
                ) : (
                  <span className={styles.fieldText}>—</span>
                )}
              </Field>
            </div>
          </div>
          <div className={styles.about}>
            <span className={styles.fieldLabel}>Sobre mim</span>
            <div className={styles.aboutRow}>
              <span className={styles.fieldIcon} aria-hidden="true">
                <Icon name="annotation-info" size={16} />
              </span>
              <ExpandableText text={value.about ?? '—'} />
            </div>
          </div>
        </>
      )}
    </DrawerSection>
  );
}
