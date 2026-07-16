import { useId, useState } from 'react';
import { Type } from 'lucide-react';
import { Button, HelpIcon, Input, Modal, Select } from '@smartleader/ui';
import type { OKR } from '../../types';
import { SECTORS } from '../../logic/constants';
import { validateOkrCreation } from '../../logic/okrs';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import { currentUserName, isAllAccessView, okrHasLinkedItems } from '../../logic/visibility';
import ResponsibleSelect from '../ResponsibleSelect';
import SiaTextarea from '../SiaTextarea';
import formStyles from '../../styles/forms.module.css';
import krStyles from '../../styles/kr.module.css';



interface OkrFormModalProps {
  open: boolean;
  onClose: () => void;
  cycleId: string;
  editing?: OKR | null;
  /** V7 quick-add · chamado quando o Save persiste (antes do onClose). */
  onSaved?: () => void;
}

const ORG_RESPONSIBLE = 'Organização';

function OkrFormBody({
  cycleId,
  editing,
  onSaved,
  onClose,
}: {
  cycleId: string;
  editing: OKR | null;
  onSaved?: () => void;
  onClose: () => void;
}) {
  const { addOKR, updateOKR, okrs, krs, deletedOkrIds } = useMetas();
  const { version } = useMetasOkrVersion();
  const viewProfile = useMetasViewProfile();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const sectorId = useId();
  const parentId = useId();
  const [error, setError] = useState<string | null>(null);
  const [showConvertWarning, setShowConvertWarning] = useState(false);
  const [title, setTitle] = useState(editing?.title ?? '');
  const [responsible, setResponsible] = useState(
    editing
      ? editing.owner && editing.owner !== ORG_RESPONSIBLE
        ? editing.owner
        : ''
      : currentUserName(viewProfile),
  );
  const [ownerType, setOwnerType] = useState<'organization' | 'team'>(
    editing?.ownerType ?? 'organization',
  );
  const [sector, setSector] = useState(editing?.sector ?? '');
  const [parentOkrId, setParentOkrId] = useState(editing?.parentOkrId ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');

  const orgOkrs = okrs.filter(
    o =>
      o.cycleId === cycleId &&
      o.ownerType === 'organization' &&
      o.active &&
      !deletedOkrIds.has(o.id),
  );

  // Regras do Perfil (Organização/Time) na edição:
  //  - Sem OKR/KR vinculado · Responsável e Admin podem alterar.
  //  - Com OKR/KR vinculado · só o Admin pode alterar (Responsável fica bloqueado).
  const isAdmin = isAllAccessView(viewProfile);
  const hasLinkedItems = editing != null && okrHasLinkedItems(editing.id, okrs, krs, deletedOkrIds);
  const profileLocked = editing != null && hasLinkedItems && !isAdmin;

  // Converter Org → Time com itens vinculados · pede confirmação (visibilidade
  // de tudo que está abaixo passa a ser restrita ao Setor/Área).
  const selectTeam = () => {
    if (editing?.ownerType === 'organization' && hasLinkedItems) {
      setShowConvertWarning(true);
      return;
    }
    setOwnerType('team');
    setError(null);
  };

  const confirmConvert = () => {
    setOwnerType('team');
    setError(null);
    setShowConvertWarning(false);
  };

  const handleSave = () => {
    // Validação ao salvar, na ordem do card (campos obrigatórios por tipo → ≥1 OKR
    // Organizacional ativo pra Time). Save fica sempre clicável: a mensagem específica
    // por validação aparece no banner (Cenários 6/8/9).
    const validationError = validateOkrCreation(
      { title, responsible, ownerType, sector, parentOkrId },
      orgOkrs.length,
    );
    if (validationError) {
      setError(validationError);
      return;
    }
    const payload = {
      cycleId,
      title: title.trim(),
      description: description.trim() || undefined,
      owner: responsible.trim(),
      ownerType,
      responsible: responsible.trim(),
      sector: ownerType === 'team' ? sector || undefined : undefined,
      parentOkrId: ownerType === 'team' ? parentOkrId : undefined,
    };
    if (editing) {
      updateOKR(editing.id, payload);
    } else {
      addOKR(payload);
    }
    onSaved?.();
    onClose();
  };

  return (
    <>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)' }}>
      {error && (
        <div className={formStyles.formErrorBanner} role="alert">
          {error}
        </div>
      )}
      <Input
        label="Nome"
        required
        iconLeading={<Type size={16} />}
        value={title}
        maxLength={200}
        onChange={e => {
          setTitle(e.target.value);
          setError(null);
        }}
      />

      <ResponsibleSelect
        value={responsible}
        required
        onChange={next => {
          setResponsible(next);
          setError(null);
        }}
        hint="Líder/gestor que receberá notificações de KRs não atualizados"
      />

      <div className={formStyles.radioRow}>
        <label className={formStyles.radioOption}>
          <input
            type="radio"
            name="okr-form-owner-type"
            checked={ownerType === 'organization'}
            disabled={profileLocked}
            onChange={() => {
              setOwnerType('organization');
              setSector('');
              setParentOkrId('');
              setError(null);
            }}
          />
          Organização
        </label>
        <span className={formStyles.radioOptionWithHelp}>
          <label className={formStyles.radioOption}>
            <input
              type="radio"
              name="okr-form-owner-type"
              checked={ownerType === 'team'}
              disabled={profileLocked}
              onChange={selectTeam}
            />
            Time
          </label>
          <HelpIcon
            text="OKRs de Time têm visualização restrita aos integrantes do Setor/Área."
            supportingText="Exceção: Squads são públicas, permitindo a criação de times multidisciplinares."
            side="top"
            size={14}
          />
        </span>
      </div>
      {profileLocked && (
        <span className={formStyles.formFieldHint}>
          Apenas o Admin pode alterar o perfil de um OKR com OKRs ou KRs vinculados.
        </span>
      )}

      {ownerType === 'team' && (
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>Setor / Área *</span>
          <Select
            id={sectorId}
            searchable={false}
            value={sector}
            onChange={next => {
              setSector(next);
              setError(null);
            }}
            options={SECTORS.map(s => ({ value: s, label: s }))}
            placeholder="Selecione o setor"
          />
        </div>
      )}

      {ownerType === 'team' && (
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>OKR de Organização (pai) *</span>
          <Select
            id={parentId}
            searchable={false}
            value={parentOkrId}
            onChange={next => {
              setParentOkrId(next);
              setError(null);
            }}
            options={orgOkrs.map(o => ({ value: o.id, label: o.title }))}
            placeholder="Selecione o OKR Organizacional de referência"
          />
          {orgOkrs.length === 0 && (
            <span className={formStyles.formFieldHint}>
              Nenhum OKR Organizacional ativo neste ciclo. Crie um OKR de Organização antes de
              criar OKRs de Time.
            </span>
          )}
        </div>
      )}

      {isV5 && <hr className={krStyles.detailDivider} />}

      <div className={formStyles.formField}>
        <label className={formStyles.formLabel} htmlFor="okr-form-desc">
          Descrição
        </label>
        <SiaTextarea
          id="okr-form-desc"
          value={description}
          maxLength={700}
          onChange={setDescription}
          context={title}
        />
      </div>

      <div className={isV5 ? formStyles.formActionsSpread : formStyles.formActions}>
        <Button variant="secondary" size="md" onClick={onClose}>
          Voltar
        </Button>
        <Button variant="primary" size="md" onClick={handleSave}>
          Salvar
        </Button>
      </div>
    </div>

    <Modal
      open={showConvertWarning}
      onClose={() => setShowConvertWarning(false)}
      dismissible={false}
      title="Converter para OKR de Time?"
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={() => setShowConvertWarning(false)}>
            Cancelar
          </Button>
          <Button variant="primary" size="md" onClick={confirmConvert}>
            Converter
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0, lineHeight: 1.5 }}>
        Este OKR de Organização possui OKRs ou KRs vinculados. Ao convertê-lo em
        OKR de Time, <strong>todos os itens vinculados passam a ter visualização
        restrita ao Setor/Área</strong> selecionado, deixando de ser visíveis fora
        do time.
      </p>
    </Modal>
    </>
  );
}

export default function OkrFormModal({
  open,
  onClose,
  cycleId,
  editing,
  onSaved,
}: OkrFormModalProps) {
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={editing ? 'Editar OKR' : 'Criar OKR'}
      size={isV5 ? 'xl' : 'md'}
      maxHeight="viewport"
      className={isV5 ? krStyles.modalLargeV5 : undefined}
    >
      {open && (
        <OkrFormBody
          key={editing?.id ?? 'new'}
          cycleId={cycleId}
          editing={editing ?? null}
          onSaved={onSaved}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
