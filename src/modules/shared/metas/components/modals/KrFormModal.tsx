import { useState } from 'react';
import { Button, Input, Modal } from '@smartleader/ui';
import type { KeyResult, KRType } from '../../types';
import { SECTORS } from '../../logic/constants';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import MetasSelect from '../MetasSelect';
import UnitSelect from '../UnitSelect';
import formStyles from '../../styles/forms.module.css';
import krStyles from '../../styles/kr.module.css';



interface KrFormModalProps {
  open: boolean;
  onClose: () => void;
  okrId: string;
  editing?: KeyResult | null;
  /** V7 quick-add · chamado quando o Save persiste (antes do onClose). */
  onSaved?: () => void;
}

const TYPE_OPTIONS = [
  { value: 'growth', label: 'Crescimento' },
  { value: 'reduction', label: 'Redução' },
] as const;

function KrFormBody({
  okrId,
  editing,
  onSaved,
  onClose,
}: {
  okrId: string;
  editing: KeyResult | null;
  onSaved?: () => void;
  onClose: () => void;
}) {
  const { addKR, updateKR } = useMetas();
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const [title, setTitle] = useState(editing?.title ?? '');
  const [responsible, setResponsible] = useState(editing?.responsible ?? '');
  const [sector, setSector] = useState(editing?.sector ?? '');
  const [initialValue, setInitialValue] = useState(
    editing ? String(editing.initialValue) : '',
  );
  const [targetValue, setTargetValue] = useState(
    editing ? String(editing.targetValue) : '',
  );
  const [unit, setUnit] = useState(editing?.unit ?? '');
  const [type, setType] = useState<KRType>(editing?.type ?? 'growth');

  const isValid = title.trim() && responsible.trim() && targetValue.trim();

  const handleSave = () => {
    if (!isValid) return;
    const data = {
      title: title.trim(),
      responsible: responsible.trim(),
      sector: sector || undefined,
      initialValue: parseFloat(initialValue || '0'),
      targetValue: parseFloat(targetValue),
      unit: unit || 'Unidades',
      type,
    };
    if (editing) {
      updateKR(editing.id, data);
    } else {
      addKR({ okrId, ...data });
    }
    onSaved?.();
    onClose();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)' }}>
      <Input
        label="Nome"
        required
        value={title}
        maxLength={200}
        onChange={e => setTitle(e.target.value)}
      />
      <Input
        label="Responsável"
        required
        value={responsible}
        onChange={e => setResponsible(e.target.value)}
      />

      <div className={formStyles.formField}>
        <span className={formStyles.formLabel}>
          Setor / Área <span className={formStyles.requiredMark}>*</span>
        </span>
        <MetasSelect
          value={sector}
          onChange={setSector}
          options={SECTORS.map(s => ({ value: s, label: s }))}
          placeholder="Selecione o setor"
        />
      </div>

      {isV5 && <hr className={krStyles.detailDivider} />}

      <p className={formStyles.metricLabel}>Definição de métrica</p>

      <div className={formStyles.formGrid2}>
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>Tipo</span>
          <MetasSelect
            value={type}
            onChange={v => setType(v as KRType)}
            options={TYPE_OPTIONS.map(o => ({ value: o.value, label: o.label }))}
          />
        </div>
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>Unidade de medida</span>
          <UnitSelect value={unit} onChange={setUnit} />
        </div>
      </div>

      <div className={formStyles.formGrid2}>
        <Input
          label="Valor inicial"
          required
          type="number"
          value={initialValue}
          onChange={e => setInitialValue(e.target.value)}
        />
        <Input
          label="Valor final"
          required
          type="number"
          value={targetValue}
          onChange={e => setTargetValue(e.target.value)}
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

export default function KrFormModal({
  open,
  onClose,
  okrId,
  editing,
  onSaved,
}: KrFormModalProps) {
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Editar KR' : 'Criar KR'}
      size={isV5 ? 'xl' : 'md'}
      maxHeight="viewport"
      className={isV5 ? krStyles.modalLargeV5 : undefined}
    >
      {open && (
        <KrFormBody
          key={editing?.id ?? `new-${okrId}`}
          okrId={okrId}
          editing={editing ?? null}
          onSaved={onSaved}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
