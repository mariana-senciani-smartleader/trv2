import { useState } from 'react';
import { Icon, Input, Select } from '@smartleader/ui';
import { TIPO_VINCULO_OPTIONS } from '../../../../data/aplicacao-extras';
import {
  type CandidateExperience,
  MODALITY_OPTIONS,
  durationLabel,
  formatMonthYear,
  makeDetailId,
} from '../../../../data/candidate-detail';
import { Favicon } from '../../../common/Favicon/Favicon';
import { DrawerSection } from '../DrawerSection';
import { ExpandableText } from './ExpandableText';
import { MonthYearRow } from './MonthYearRow';
import styles from './sections.module.css';

export interface ExperienciaSectionProps {
  value: CandidateExperience[];
  onChange: (next: CandidateExperience[]) => void;
  variant?: 'drawer' | 'card';
  divider?: boolean;
  title?: string;
  subtitle?: string;
  /** Inicia em modo formulário já aberto · onboarding (form-first, sem itens
     pré-preenchidos). Default false → começa em view (perfil/drawer). */
  defaultEditing?: boolean;
}

function formatBRL(n?: number): string {
  return n == null ? '' : `R$ ${n.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
}

function metaLine(e: CandidateExperience): string {
  const contract = TIPO_VINCULO_OPTIONS.find((o) => o.value === e.contract)?.label;
  const modality = MODALITY_OPTIONS.find((o) => o.value === e.modality)?.label;
  return [contract, modality, formatBRL(e.salary)].filter(Boolean).join(' • ');
}

function datesLine(e: CandidateExperience): string {
  const end = e.current ? 'atual' : formatMonthYear(e.endDate);
  return `${formatMonthYear(e.startDate)} - ${end} • ${durationLabel(e.startDate, e.endDate, e.current)}`;
}

interface CompanyGroup {
  company: string;
  companyDomain?: string;
  roles: CandidateExperience[];
}

function groupByCompany(list: CandidateExperience[]): CompanyGroup[] {
  const groups: CompanyGroup[] = [];
  for (const exp of list) {
    const last = groups[groups.length - 1];
    if (last && last.company === exp.company) last.roles.push(exp);
    else groups.push({ company: exp.company, companyDomain: exp.companyDomain, roles: [exp] });
  }
  return groups;
}

function EntryLogo({ domain, name }: { domain?: string; name: string }) {
  return (
    <span className={styles.logo} aria-hidden="true">
      {domain ? <Favicon domain={domain} name={name} size={20} /> : name.charAt(0).toUpperCase()}
    </span>
  );
}

/* Bloco de um cargo (título + meta + datas + descrição) · reusado na timeline
   (multi-cargo) e no cargo único. */
function RoleBlock({ role: r }: { role: CandidateExperience }) {
  return (
    <div className={styles.role}>
      <span className={styles.entryStrong}>{r.role}</span>
      <span className={styles.entryMuted}>{metaLine(r)}</span>
      <span className={styles.entryMuted}>{datesLine(r)}</span>
      {r.description && (
        <div className={styles.roleDesc}>
          <ExpandableText text={r.description} />
        </div>
      )}
    </div>
  );
}

export function ExperienciaSection({ value, onChange, variant, divider, title, subtitle, defaultEditing }: ExperienciaSectionProps) {
  const [editing, setEditing] = useState(defaultEditing ?? false);
  const [draft, setDraft] = useState<CandidateExperience[]>(() =>
    defaultEditing && value.length === 0
      ? [{ id: makeDetailId('exp'), company: '', role: '', contract: 'clt', modality: 'hibrido', startDate: '' }]
      : value,
  );

  function startEdit() {
    setDraft(value);
    setEditing(true);
  }
  function update(i: number, patch: Partial<CandidateExperience>) {
    setDraft((d) => d.map((e, idx) => (idx === i ? { ...e, ...patch } : e)));
  }
  function remove(i: number) {
    setDraft((d) => d.filter((_, idx) => idx !== i));
  }
  function add() {
    setDraft((d) => [
      ...d,
      {
        id: makeDetailId('exp'),
        company: '',
        role: '',
        contract: 'clt',
        modality: 'hibrido',
        startDate: '',
      },
    ]);
  }
  function save() {
    onChange(draft.filter((e) => e.company.trim() && e.role.trim()));
    setEditing(false);
  }

  const groups = groupByCompany(value);

  return (
    <DrawerSection
      icon="briefcase-02"
      title={title ?? 'Experiência'}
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
          {draft.map((exp, i) => (
            <div key={exp.id} className={styles.entryCard}>
              <div className={styles.entryCardHead}>
                <span className={styles.entryCardTitle}>Experiência {i + 1}</span>
                <button
                  type="button"
                  className={styles.removeBtn}
                  onClick={() => remove(i)}
                  aria-label="Remover experiência"
                >
                  <Icon name="trash-01" size={18} />
                </button>
              </div>
              <Input
                label="Empresa"
                value={exp.company}
                onChange={(e) => update(i, { company: e.target.value })}
                placeholder="Nome da empresa"
              />
              <Input
                label="Cargo"
                value={exp.role}
                onChange={(e) => update(i, { role: e.target.value })}
                placeholder="Ex: Product Designer"
              />
              <div className={styles.editRow2}>
                <Select
                  id={`exp-contract-${exp.id}`}
                  label="Vínculo"
                  value={exp.contract}
                  options={TIPO_VINCULO_OPTIONS}
                  onChange={(v) => update(i, { contract: v })}
                  placeholder="Vínculo"
                />
                <Select
                  id={`exp-modality-${exp.id}`}
                  label="Modalidade"
                  value={exp.modality}
                  options={MODALITY_OPTIONS}
                  onChange={(v) => update(i, { modality: v as CandidateExperience['modality'] })}
                  placeholder="Modalidade"
                />
              </div>
              <Input
                label="Salário"
                prefix="R$"
                value={exp.salary != null ? String(exp.salary) : ''}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '');
                  update(i, { salary: digits ? Number(digits) : undefined });
                }}
                placeholder="0,00"
              />
              <div>
                <span className={styles.fieldLabel}>Início</span>
                <MonthYearRow
                  value={exp.startDate}
                  onChange={(ym) => update(i, { startDate: ym })}
                  idBase={`exp-start-${exp.id}`}
                />
              </div>
              {!exp.current && (
                <div>
                  <span className={styles.fieldLabel}>Fim</span>
                  <MonthYearRow
                    value={exp.endDate}
                    onChange={(ym) => update(i, { endDate: ym })}
                    idBase={`exp-end-${exp.id}`}
                  />
                </div>
              )}
              <label className={styles.currentRow}>
                <input
                  type="checkbox"
                  checked={!!exp.current}
                  onChange={(e) =>
                    update(i, { current: e.target.checked, endDate: e.target.checked ? undefined : exp.endDate })
                  }
                />
                Trabalho atual
              </label>
              <div className={styles.editFull}>
                <span className={styles.fieldLabel}>Descrição</span>
                <textarea
                  className={styles.textarea}
                  value={exp.description ?? ''}
                  onChange={(e) => update(i, { description: e.target.value })}
                  placeholder="O que fez nessa experiência..."
                />
              </div>
            </div>
          ))}
          <button type="button" className={styles.addBtn} onClick={add}>
            <Icon name="plus" size={16} />
            Adicionar experiência
          </button>
        </div>
      ) : value.length === 0 ? (
        <span className={styles.emptyHint}>Nenhuma experiência cadastrada.</span>
      ) : (
        <div className={styles.entries}>
          {groups.map((g, gi) => (
            <div key={`${g.company}-${gi}`} className={styles.entry}>
              <div className={styles.entryHead}>
                <EntryLogo domain={g.companyDomain} name={g.company} />
                <div className={styles.entryHeadText}>
                  <span className={styles.entryStrong}>{g.company}</span>
                  {g.roles.length > 1 && (
                    <span className={styles.entryMuted}>
                      {durationLabel(
                        g.roles[g.roles.length - 1].startDate,
                        g.roles[0].endDate,
                        g.roles[0].current,
                      )}
                    </span>
                  )}
                </div>
              </div>
              {g.roles.length > 1 ? (
                <div className={styles.roleTimeline}>
                  {g.roles.map((r, ri) => (
                    <div key={r.id} className={styles.roleItem}>
                      <div className={styles.marker} aria-hidden="true">
                        <span className={styles.timelineDot} />
                      </div>
                      {ri < g.roles.length - 1 && <span className={styles.timelineLine} aria-hidden="true" />}
                      <RoleBlock role={r} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.singleRole}>
                  <RoleBlock role={g.roles[0]} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DrawerSection>
  );
}
