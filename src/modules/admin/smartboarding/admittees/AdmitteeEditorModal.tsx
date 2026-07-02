import { useMemo, useState } from 'react';
import {
  Modal,
  Button,
  Input,
  DatePicker,
  PhoneInput,
  Select,
  type SelectOption,
} from '@smartleader/ui';
import {
  UserPlus,
  CreditCard,
  Mail,
  Briefcase,
  Building2,
  User,
  MapPin,
  Clock,
} from 'lucide-react';
import type { AdmitteeDraft } from './AdmitteesContext';
import type { ContractType, InviteMethod } from '../../../shared/onboarding/types';
import { formatCpf } from '../../../shared/onboarding/signature/auth';
import { useAdmittees } from './useAdmittees';
import { useSmartboarding } from '../useSmartboarding';
import { SEED_CARGOS, SEED_AREAS, mergeOptions, fullName } from './data';
import {
  CONTRACT_TYPE_IDS,
  CONTRACT_TYPE_LABELS,
  isContractType,
} from '../data';
import styles from './AdmitteeEditorModal.module.css';
import editorStyles from '../items/ItemEditorModal.module.css';

interface AdmitteeEditorModalProps {
  admitteeId: string | 'new' | null;
  onClose: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* admissionDate é persistido como ISO yyyy-mm-dd · o DatePicker fala Date.
   Constrói/lê em horário local pra evitar shift de fuso (new Date('yyyy-mm-dd')
   parseia em UTC). */
function isoToDate(iso: string): Date | null {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}
function dateToIso(d: Date | null): string {
  if (!d) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function emptyDraft(): AdmitteeDraft {
  return {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    document: '',
    role: '',
    area: '',
    directLeader: '',
    isLeader: false,
    admissionDate: '',
    contractType: undefined,
    registration: '',
    unit: '',
    directorate: '',
    regional: '',
    shift: '',
    cell: '',
    processId: undefined,
    inviteMethod: 'email',
  };
}

/* Wrapper · remonta o body via key={admitteeId} ao trocar de pessoa editada
   (state usa lazy init · evita setState em useEffect). */
export function AdmitteeEditorModal({
  admitteeId,
  onClose,
}: AdmitteeEditorModalProps) {
  if (admitteeId === null) return null;
  return (
    <AdmitteeEditorModalBody
      key={admitteeId}
      admitteeId={admitteeId}
      onClose={onClose}
    />
  );
}

interface BodyProps {
  admitteeId: string | 'new';
  onClose: () => void;
}

function AdmitteeEditorModalBody({ admitteeId, onClose }: BodyProps) {
  const { admittees, getAdmittee, createAdmittee, updateAdmittee } = useAdmittees();
  const { saved } = useSmartboarding();
  const isNew = admitteeId === 'new';
  const existing = !isNew ? getAdmittee(admitteeId) : undefined;

  const [form, setForm] = useState<AdmitteeDraft>(() => {
    if (existing) {
      return {
        firstName: existing.firstName,
        lastName: existing.lastName,
        email: existing.email,
        phone: existing.phone,
        document: existing.document,
        role: existing.role,
        area: existing.area,
        directLeader: existing.directLeader,
        isLeader: existing.isLeader,
        admissionDate: existing.admissionDate,
        contractType: existing.contractType,
        registration: existing.registration ?? '',
        unit: existing.unit ?? '',
        directorate: existing.directorate ?? '',
        regional: existing.regional ?? '',
        shift: existing.shift ?? '',
        cell: existing.cell ?? '',
        processId: existing.processId,
        inviteMethod: existing.invite.method,
      };
    }
    return emptyDraft();
  });

  const documentDigits = form.document.replace(/\D/g, '');
  const emailValid = EMAIL_REGEX.test(form.email.trim());
  const phoneDigits = form.phone.replace(/\D/g, '');

  /* Campos obrigatórios mínimos pra emitir o convite. */
  const canSave =
    form.firstName.trim() !== '' &&
    form.lastName.trim() !== '' &&
    emailValid &&
    phoneDigits.length >= 8 &&
    documentDigits.length === 11 &&
    form.role.trim() !== '' &&
    form.area.trim() !== '' &&
    form.directLeader.trim() !== '' &&
    form.admissionDate !== '';

  const processOptions = useMemo(
    () => saved.processes.filter((p) => p.enabled),
    [saved.processes],
  );

  /* Opções dos selects · seed + valores já usados nas admissões (dedup).
     Campos org (cargo/área/unidade/...) são creatable · líder e contrato não. */
  const toOpts = (xs: ReadonlyArray<string>): SelectOption[] =>
    xs.map((x) => ({ value: x, label: x }));

  const cargoOptions = useMemo(
    () => toOpts(mergeOptions(SEED_CARGOS, admittees.map((a) => a.role))),
    [admittees],
  );
  const areaOptions = useMemo(
    () => toOpts(mergeOptions(SEED_AREAS, admittees.map((a) => a.area))),
    [admittees],
  );
  const unitOptions = useMemo(
    () => toOpts(mergeOptions([], admittees.map((a) => a.unit ?? ''))),
    [admittees],
  );
  const directorateOptions = useMemo(
    () => toOpts(mergeOptions([], admittees.map((a) => a.directorate ?? ''))),
    [admittees],
  );
  const regionalOptions = useMemo(
    () => toOpts(mergeOptions([], admittees.map((a) => a.regional ?? ''))),
    [admittees],
  );
  const shiftOptions = useMemo(
    () =>
      toOpts(
        mergeOptions(
          ['Manhã', 'Tarde', 'Noite', 'Integral'],
          admittees.map((a) => a.shift ?? ''),
        ),
      ),
    [admittees],
  );
  const cellOptions = useMemo(
    () => toOpts(mergeOptions([], admittees.map((a) => a.cell ?? ''))),
    [admittees],
  );

  /* Líder direto · pessoas já cadastradas marcadas como liderança (sem criar).
     Inclui o valor atual (ex ao editar) mesmo que essa pessoa não esteja mais
     marcada como liderança, pra não sumir do campo. */
  const leaderOptions = useMemo<SelectOption[]>(() => {
    const names = admittees
      .filter((a) => a.isLeader && a.id !== (isNew ? '' : admitteeId))
      .map((a) => fullName(a));
    if (form.directLeader && !names.includes(form.directLeader)) {
      names.unshift(form.directLeader);
    }
    return names.map((n) => ({ value: n, label: n }));
  }, [admittees, isNew, admitteeId, form.directLeader]);

  const contractOptions = useMemo<SelectOption[]>(
    () =>
      CONTRACT_TYPE_IDS.map((ct) => ({ value: ct, label: CONTRACT_TYPE_LABELS[ct] })),
    [],
  );

  const processSelectOptions = useMemo<SelectOption[]>(
    () => [
      { value: '', label: 'Automático · pelo cargo e contrato' },
      ...processOptions.map((p) => ({ value: p.id, label: p.name })),
    ],
    [processOptions],
  );

  function set<K extends keyof AdmitteeDraft>(key: K, value: AdmitteeDraft[K]) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  function handleSave() {
    if (!canSave) return;
    const payload: AdmitteeDraft = {
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      document: form.document.trim(),
      role: form.role.trim(),
      area: form.area.trim(),
      directLeader: form.directLeader.trim(),
      registration: form.registration?.trim() || undefined,
      unit: form.unit?.trim() || undefined,
      directorate: form.directorate?.trim() || undefined,
      regional: form.regional?.trim() || undefined,
      shift: form.shift?.trim() || undefined,
      cell: form.cell?.trim() || undefined,
    };
    if (isNew) {
      createAdmittee(payload);
    } else {
      updateAdmittee(admitteeId, payload);
    }
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? 'Convidar pessoa' : 'Editar admissão'}
      subtitle="Preencha os dados da pessoa e escolha como enviar o convite."
      featuredIcon={<UserPlus size={20} strokeWidth={2} />}
      headerType="horizontalLeftAligned"
      divider
      size="xl"
      maxHeight="85vh"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" disabled={!canSave} onClick={handleSave}>
            {isNew ? 'Enviar convite' : 'Salvar'}
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        {/* ── Dados pessoais ─────────────────────────────── */}
        <fieldset className={styles.section}>
          <h3 className={styles.sectionTitle}>Dados pessoais</h3>
          <div className={styles.grid}>
            <Input
              label="Nome"
              value={form.firstName}
              placeholder="Maria"
              onChange={(e) => set('firstName', e.target.value)}
            />
            <Input
              label="Sobrenome"
              value={form.lastName}
              placeholder="Silva"
              onChange={(e) => set('lastName', e.target.value)}
            />
            <Input
              label="E-mail"
              type="email"
              iconLeading={<Mail size={16} />}
              value={form.email}
              placeholder="maria@empresa.com"
              error={form.email !== '' && !emailValid ? 'E-mail inválido' : undefined}
              onChange={(e) => set('email', e.target.value)}
            />
            <PhoneInput
              label="Telefone"
              value={form.phone}
              onChange={(v) => set('phone', v)}
            />
            <Input
              label="CPF"
              className={styles.full}
              inputMode="numeric"
              iconLeading={<CreditCard size={16} />}
              value={formatCpf(form.document)}
              placeholder="000.000.000-00"
              hint="11 dígitos"
              error={
                documentDigits.length > 0 && documentDigits.length !== 11
                  ? 'Informe os 11 dígitos do CPF'
                  : undefined
              }
              onChange={(e) => set('document', formatCpf(e.target.value))}
            />
          </div>
        </fieldset>

        {/* ── Vínculo ────────────────────────────────────── */}
        <fieldset className={styles.section}>
          <h3 className={styles.sectionTitle}>Vínculo</h3>
          <div className={styles.grid}>
            <Select
              id="admittee-cargo"
              label="Cargo"
              creatable
              iconLeading={<Briefcase size={16} />}
              value={form.role}
              options={cargoOptions}
              placeholder="Busque ou crie um cargo"
              onChange={(v) => set('role', v)}
            />
            <Select
              id="admittee-area"
              label="Área"
              creatable
              iconLeading={<Building2 size={16} />}
              value={form.area}
              options={areaOptions}
              placeholder="Busque ou crie uma área"
              onChange={(v) => set('area', v)}
            />
            <Select
              id="admittee-leader"
              label="Líder direto"
              iconLeading={<User size={16} />}
              value={form.directLeader}
              options={leaderOptions}
              placeholder="Busque uma liderança"
              onChange={(v) => set('directLeader', v)}
            />
            <DatePicker
              label="Data de admissão"
              value={isoToDate(form.admissionDate)}
              onChange={(d) => set('admissionDate', dateToIso(d))}
            />
            <Select
              id="admittee-contract"
              label="Tipo de contrato"
              value={form.contractType ?? ''}
              options={contractOptions}
              placeholder="Selecione o vínculo"
              onChange={(v) =>
                set('contractType', isContractType(v) ? (v as ContractType) : undefined)
              }
            />
          </div>

          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={form.isLeader}
              onChange={(e) => set('isLeader', e.target.checked)}
            />
            <span className={styles.checkText}>
              <span className={styles.checkLabel}>Esta pessoa lidera outras</span>
              <span className={styles.checkHint}>
                Marque se ela assume um papel de liderança.
              </span>
            </span>
          </label>
        </fieldset>

        {/* ── Opcionais ──────────────────────────────────── */}
        <fieldset className={styles.section}>
          <h3 className={styles.sectionTitle}>Complementares</h3>
          <p className={styles.sectionHint}>Opcionais · use o que fizer sentido pro seu RH.</p>
          <div className={styles.grid}>
            <Input
              label="Matrícula"
              value={form.registration ?? ''}
              onChange={(e) => set('registration', e.target.value)}
            />
            <Select
              id="admittee-unit"
              label="Unidade"
              creatable
              iconLeading={<Building2 size={16} />}
              value={form.unit ?? ''}
              options={unitOptions}
              placeholder="Busque ou crie"
              onChange={(v) => set('unit', v)}
            />
            <Select
              id="admittee-directorate"
              label="Diretoria"
              creatable
              value={form.directorate ?? ''}
              options={directorateOptions}
              placeholder="Busque ou crie"
              onChange={(v) => set('directorate', v)}
            />
            <Select
              id="admittee-regional"
              label="Regional"
              creatable
              iconLeading={<MapPin size={16} />}
              value={form.regional ?? ''}
              options={regionalOptions}
              placeholder="Busque ou crie"
              onChange={(v) => set('regional', v)}
            />
            <Select
              id="admittee-shift"
              label="Turno"
              creatable
              iconLeading={<Clock size={16} />}
              value={form.shift ?? ''}
              options={shiftOptions}
              placeholder="Busque ou crie"
              onChange={(v) => set('shift', v)}
            />
            <Select
              id="admittee-cell"
              label="Célula"
              creatable
              value={form.cell ?? ''}
              options={cellOptions}
              placeholder="Busque ou crie"
              onChange={(v) => set('cell', v)}
            />
          </div>
        </fieldset>

        {/* ── Processo & convite ─────────────────────────── */}
        <fieldset className={styles.section}>
          <h3 className={styles.sectionTitle}>Processo e convite</h3>
          <Select
            id="admittee-process"
            label="Processo"
            value={form.processId ?? ''}
            options={processSelectOptions}
            placeholder="Automático · pelo cargo e contrato"
            onChange={(v) => set('processId', v === '' ? undefined : v)}
          />

          <div className={editorStyles.row}>
            <span className={editorStyles.label}>Como enviar o convite</span>
            <div className={editorStyles.radioRow}>
              {(['email', 'link'] as InviteMethod[]).map((method) => (
                <label key={method} className={editorStyles.radioPill}>
                  <input
                    type="radio"
                    name="invite-method"
                    checked={form.inviteMethod === method}
                    onChange={() => set('inviteMethod', method)}
                  />
                  {method === 'email' ? 'Por e-mail' : 'Link com token'}
                </label>
              ))}
            </div>
            <span className={editorStyles.hint}>
              Os dois geram um link único de convite. Por e-mail, ele é enviado
              pro endereço acima; por link, você copia e compartilha.
            </span>
          </div>
        </fieldset>
      </div>
    </Modal>
  );
}
