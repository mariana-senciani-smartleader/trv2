import { useState } from 'react';
import { Icon, Input } from '@smartleader/ui';
import {
  type CandidateCertification,
  formatMonthYear,
  makeDetailId,
} from '../../../../data/candidate-detail';
import { DrawerSection } from '../DrawerSection';
import { MonthYearRow } from './MonthYearRow';
import styles from './sections.module.css';

export interface CertificacoesSectionProps {
  value: CandidateCertification[];
  onChange: (next: CandidateCertification[]) => void;
  variant?: 'drawer' | 'card';
  divider?: boolean;
  title?: string;
  subtitle?: string;
  /** Inicia em modo formulário já aberto · onboarding (form-first, sem itens
     pré-preenchidos). Default false → começa em view (perfil/drawer). */
  defaultEditing?: boolean;
}

export function CertificacoesSection({ value, onChange, variant, divider, title, subtitle, defaultEditing }: CertificacoesSectionProps) {
  const [editing, setEditing] = useState(defaultEditing ?? false);
  const [draft, setDraft] = useState<CandidateCertification[]>(() =>
    defaultEditing && value.length === 0 ? [{ id: makeDetailId('cert'), name: '', issuer: '' }] : value,
  );

  function startEdit() {
    setDraft(value);
    setEditing(true);
  }
  function update(i: number, patch: Partial<CandidateCertification>) {
    setDraft((d) => d.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
  }
  function remove(i: number) {
    setDraft((d) => d.filter((_, idx) => idx !== i));
  }
  function add() {
    setDraft((d) => [...d, { id: makeDetailId('cert'), name: '', issuer: '' }]);
  }
  function save() {
    onChange(draft.filter((c) => c.name.trim() && c.issuer.trim()));
    setEditing(false);
  }

  return (
    <DrawerSection
      icon="certificate-01"
      title={title ?? 'Certificações'}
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
          {draft.map((cert, i) => (
            <div key={cert.id} className={styles.entryCard}>
              <div className={styles.entryCardHead}>
                <span className={styles.entryCardTitle}>Certificação {i + 1}</span>
                <button
                  type="button"
                  className={styles.removeBtn}
                  onClick={() => remove(i)}
                  aria-label="Remover certificação"
                >
                  <Icon name="trash-01" size={18} />
                </button>
              </div>
              <Input
                label="Nome"
                value={cert.name}
                onChange={(e) => update(i, { name: e.target.value })}
                placeholder="Ex: Master of UX Design"
              />
              <Input
                label="Emissor"
                value={cert.issuer}
                onChange={(e) => update(i, { issuer: e.target.value })}
                placeholder="Ex: Nielsen Norman Group"
              />
              <div>
                <span className={styles.fieldLabel}>Validade</span>
                <MonthYearRow
                  value={cert.expiresAt}
                  onChange={(ym) => update(i, { expiresAt: ym })}
                  idBase={`cert-exp-${cert.id}`}
                />
              </div>
              <Input
                label="Link da credencial"
                value={cert.credentialUrl ?? ''}
                onChange={(e) => update(i, { credentialUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>
          ))}
          <button type="button" className={styles.addBtn} onClick={add}>
            <Icon name="plus" size={16} />
            Adicionar certificação
          </button>
        </div>
      ) : value.length === 0 ? (
        <span className={styles.emptyHint}>Nenhuma certificação cadastrada.</span>
      ) : (
        <div className={styles.entries}>
          {value.map((cert) => (
            <div key={cert.id} className={styles.eduItem}>
              <span className={styles.logo} aria-hidden="true">
                <Icon name="certificate-01" size={18} />
              </span>
              <div className={styles.eduBody}>
                <span className={styles.entryStrong}>{cert.name}</span>
                <span className={styles.entryMuted}>{cert.issuer}</span>
                {cert.expiresAt && (
                  <span className={styles.entryMuted}>Expira em {formatMonthYear(cert.expiresAt)}</span>
                )}
                {cert.credentialUrl && (
                  <button type="button" className={styles.certCredential}>
                    <Icon name="share-04" size={16} />
                    {cert.name}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DrawerSection>
  );
}
