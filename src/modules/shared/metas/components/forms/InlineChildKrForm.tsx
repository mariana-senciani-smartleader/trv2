import { useState } from 'react';
import { Button, Input } from '@smartleader/ui';
import { KeyRound } from 'lucide-react';
import type { KeyResult, KRType } from '../../types';
import { KR_UNITS } from '../../logic/constants';
import { useMetas } from '../../../../../hooks/useMetas';
import MetasSelect from '../MetasSelect';
import formStyles from '../../styles/forms.module.css';

interface InlineChildKrFormProps {
  parentKr: KeyResult;
  onClose: () => void;
}

const TYPE_OPTIONS = [
  { value: 'growth', label: 'Crescimento' },
  { value: 'reduction', label: 'Redução' },
] as const;

export default function InlineChildKrForm({ parentKr, onClose }: InlineChildKrFormProps) {
  const { addKR } = useMetas();
  const [title, setTitle] = useState('');
  const [responsible, setResponsible] = useState('');
  const [initialValue, setInitialValue] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [unit, setUnit] = useState('');
  const [type, setType] = useState<KRType>('growth');
  const [restricted, setRestricted] = useState(false);

  const isValid = title.trim() && responsible.trim() && targetValue.trim();

  const handleSubmit = () => {
    if (!isValid) return;
    addKR({
      okrId: parentKr.okrId,
      parentKrId: parentKr.id,
      title: title.trim(),
      responsible: responsible.trim(),
      initialValue: parseFloat(initialValue || '0'),
      targetValue: parseFloat(targetValue),
      type,
      unit: unit || undefined,
      restricted,
    });
    onClose();
  };

  return (
    <div className={formStyles.inlineForm}>
      <p className={formStyles.inlineFormTitle}>
        <KeyRound
          aria-hidden="true"
          className={`${formStyles.inlineFormTitleIcon} ${formStyles.inlineFormTitleIconChild}`}
        />
        Novo Key Result Filho
      </p>

      <Input
        label="Nome"
        required
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <Input
        label="Responsável"
        required
        value={responsible}
        onChange={e => setResponsible(e.target.value)}
      />

      <p className={formStyles.metricLabel}>Definição de métrica</p>

      <div className={formStyles.formGrid2}>
        <Input
          label="Valor inicial"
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

      <div className={formStyles.formGrid2}>
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>Unidade de medida</span>
          <MetasSelect
            value={unit}
            onChange={setUnit}
            options={KR_UNITS.map(u => ({ value: u, label: u }))}
            placeholder="Selecione"
          />
        </div>
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>Tipo</span>
          <MetasSelect
            value={type}
            onChange={v => setType(v as KRType)}
            options={TYPE_OPTIONS.map(o => ({ value: o.value, label: o.label }))}
          />
        </div>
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

      <div className={formStyles.formActions}>
        <Button variant="secondary" size="md" onClick={onClose}>
          Voltar
        </Button>
        <Button variant="primary" size="md" disabled={!isValid} onClick={handleSubmit}>
          Salvar
        </Button>
      </div>
    </div>
  );
}
