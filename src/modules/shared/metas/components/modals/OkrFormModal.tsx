import { useState } from 'react';
import { Type } from 'lucide-react';
import { Button, Input, Modal } from '@smartleader/ui';
import type { OKR } from '../../types';
import { SECTORS } from '../../logic/constants';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import { currentUserName } from '../../logic/visibility';
import MetasSelect from '../MetasSelect';
import ResponsibleSelect from '../ResponsibleSelect';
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
  const { addOKR, updateOKR, okrs } = useMetas();
  const { version } = useMetasOkrVersion();
  const viewProfile = useMetasViewProfile();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const isV7 = version === 'v7';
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
    o => o.cycleId === cycleId && o.ownerType === 'organization' && o.active,
  );

  const isValid =
    title.trim() &&
    responsible.trim() &&
    (ownerType === 'organization' || parentOkrId) &&
    /* V7 · OKR de Time exige setor/área pra ficar "completo" (alinhado ao
       critério que destrava o clique → expandir). Outras versões não exigem. */
    (!isV7 || ownerType === 'organization' || Boolean(sector));

  const handleSave = () => {
    if (!isValid) return;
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)' }}>
      <Input
        label="Nome"
        required
        iconLeading={<Type size={16} />}
        value={title}
        maxLength={200}
        onChange={e => setTitle(e.target.value)}
      />

      <ResponsibleSelect
        value={responsible}
        onChange={setResponsible}
        hint="Líder/gestor que receberá notificações de KRs não atualizados"
      />

      <div className={formStyles.radioRow}>
        <label className={formStyles.radioOption}>
          <input
            type="radio"
            name="okr-form-owner-type"
            checked={ownerType === 'organization'}
            onChange={() => {
              setOwnerType('organization');
              setSector('');
              setParentOkrId('');
            }}
          />
          Organização
        </label>
        <label className={formStyles.radioOption}>
          <input
            type="radio"
            name="okr-form-owner-type"
            checked={ownerType === 'team'}
            onChange={() => {
              setOwnerType('team');
            }}
          />
          Time
        </label>
      </div>

      <div className={formStyles.formField}>
        <span
          className={`${formStyles.formLabel} ${ownerType === 'organization' ? formStyles.formLabelDisabled : ''}`}
        >
          Setor / Área
        </span>
        <MetasSelect
          value={sector}
          onChange={setSector}
          options={SECTORS.map(s => ({ value: s, label: s }))}
          placeholder={
            ownerType === 'organization' ? 'Não aplicável para Organização' : 'Selecione o setor'
          }
          disabled={ownerType === 'organization'}
        />
      </div>

      {ownerType === 'team' && (
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>OKR de Organização (pai) *</span>
          <MetasSelect
            value={parentOkrId}
            onChange={setParentOkrId}
            options={orgOkrs.map(o => ({ value: o.id, label: o.title }))}
            placeholder="Selecione o OKR Organizacional de referência"
          />
        </div>
      )}

      {isV5 && <hr className={krStyles.detailDivider} />}

      <div className={formStyles.formField}>
        <label className={formStyles.formLabel} htmlFor="okr-form-desc">
          Descrição (opcional)
        </label>
        <textarea
          id="okr-form-desc"
          className={formStyles.textarea}
          value={description}
          maxLength={700}
          onChange={e => setDescription(e.target.value)}
        />
      </div>

      <div className={isV5 ? formStyles.formActionsSpread : formStyles.formActions}>
        <Button variant="secondary" size="md" onClick={onClose}>
          Voltar
        </Button>
        <Button variant="primary" size="md" disabled={!isValid} onClick={handleSave}>
          Salvar
        </Button>
      </div>
    </div>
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
