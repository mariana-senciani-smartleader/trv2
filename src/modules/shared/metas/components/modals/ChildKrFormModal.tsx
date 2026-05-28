import { useState } from 'react';
import { Button, Input, Modal } from '@smartleader/ui';
import type { KeyResult, KRType } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import MetasSelect from '../MetasSelect';
import UnitSelect from '../UnitSelect';
import formStyles from '../../styles/forms.module.css';
import krStyles from '../../styles/kr.module.css';

interface ChildKrFormModalProps {
  open: boolean;
  onClose: () => void;
  parentKr: KeyResult;
  editing?: KeyResult | null;
  /** V7 quick-add · chamado quando o Save persiste (antes do onClose). */
  onSaved?: () => void;
}

const TYPE_OPTIONS = [
  { value: 'growth', label: 'Crescimento' },
  { value: 'reduction', label: 'Redução' },
] as const;

function ChildKrFormBody({
  parentKr,
  editing,
  onSaved,
  onClose,
}: {
  parentKr: KeyResult;
  editing: KeyResult | null;
  onSaved?: () => void;
  onClose: () => void;
}) {
  const { addKR, updateKR } = useMetas();
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const [title, setTitle] = useState(editing?.title ?? '');
  const [responsible, setResponsible] = useState(editing?.responsible ?? '');
  const [initialValue, setInitialValue] = useState(
    editing ? String(editing.initialValue) : '',
  );
  const [targetValue, setTargetValue] = useState(
    editing ? String(editing.targetValue) : '',
  );
  const [unit, setUnit] = useState(editing?.unit ?? '');
  const [type, setType] = useState<KRType>(editing?.type ?? 'growth');
  const [restricted, setRestricted] = useState(editing?.restricted ?? false);

  const isValid = title.trim() && responsible.trim() && targetValue.trim();

  const handleSave = () => {
    if (!isValid) return;
    const data = {
      title: title.trim(),
      responsible: responsible.trim(),
      initialValue: parseFloat(initialValue || '0'),
      targetValue: parseFloat(targetValue),
      unit: unit || 'Unidades',
      type,
      restricted,
    };
    if (editing) {
      updateKR(editing.id, data);
    } else {
      addKR({ okrId: parentKr.okrId, parentKrId: parentKr.id, ...data });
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

      <label className={formStyles.checkboxRow}>
        <input
          type="checkbox"
          checked={restricted}
          onChange={e => setRestricted(e.target.checked)}
        />
        <span className={formStyles.checkboxText}>
          <span className={formStyles.checkboxTitle}>Visibilidade restrita</span>
          <span className={formStyles.checkboxHint}>
            Apenas o responsável e gestores podem visualizar
          </span>
        </span>
      </label>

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

export default function ChildKrFormModal({
  open,
  onClose,
  parentKr,
  editing,
  onSaved,
}: ChildKrFormModalProps) {
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Editar KR filho' : 'Criar KR filho'}
      size={isV5 ? 'xl' : 'md'}
      maxHeight="viewport"
      className={isV5 ? krStyles.modalLargeV5 : undefined}
    >
      {open && (
        <ChildKrFormBody
          key={editing?.id ?? `new-${parentKr.id}`}
          parentKr={parentKr}
          editing={editing ?? null}
          onSaved={onSaved}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
