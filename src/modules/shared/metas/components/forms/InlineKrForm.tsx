import { useState } from 'react';
import { Button, Input } from '@smartleader/ui';
import { KeyRound } from 'lucide-react';
import { KR_UNITS, SECTORS } from '../../logic/constants';
import { useMetas } from '../../../../../hooks/useMetas';
import MetasSelect from '../MetasSelect';
import formStyles from '../../styles/forms.module.css';
import type { KRType } from '../../types';

interface InlineKrFormProps {
  okrId: string;
  onClose: () => void;
}

const TYPE_OPTIONS = [
  { value: 'growth', label: 'Crescimento' },
  { value: 'reduction', label: 'Redução' },
] as const;

export default function InlineKrForm({ okrId, onClose }: InlineKrFormProps) {
  const { addKR } = useMetas();
  const [title, setTitle] = useState('');
  const [responsible, setResponsible] = useState('');
  const [sector, setSector] = useState('');
  const [initialValue, setInitialValue] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [unit, setUnit] = useState('');
  const [type, setType] = useState<KRType>('growth');

  const isValid = title.trim() && responsible.trim() && targetValue.trim();

  const handleSubmit = () => {
    if (!isValid) return;
    addKR({
      okrId,
      title: title.trim(),
      responsible: responsible.trim(),
      initialValue: parseFloat(initialValue || '0'),
      targetValue: parseFloat(targetValue),
      type,
      unit: unit || undefined,
      sector: sector || undefined,
    });
    onClose();
  };

  return (
    <div className={formStyles.inlineForm}>
      <p className={formStyles.inlineFormTitle}>
        <KeyRound
          aria-hidden="true"
          className={`${formStyles.inlineFormTitleIcon} ${formStyles.inlineFormTitleIconRoot}`}
        />
        Novo Key Result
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

      <div className={formStyles.formField}>
        <span className={formStyles.formLabel}>Setor / Área</span>
        <MetasSelect
          value={sector}
          onChange={setSector}
          options={SECTORS.map(s => ({ value: s, label: s }))}
          placeholder="Selecione o setor"
        />
      </div>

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
