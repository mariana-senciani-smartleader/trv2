import { useState } from 'react';
import { Button, Input } from '@smartleader/ui';
import { KeyRound, Type } from 'lucide-react';
import { SECTORS } from '../../logic/constants';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import { currentUserName } from '../../logic/visibility';
import { selectOnFocus } from '../../logic/selectOnFocus';
import { unitInputAddons } from '../../logic/unitInputAddons';
import MetasSelect from '../MetasSelect';
import ResponsibleSelect from '../ResponsibleSelect';
import UnitSelect from '../UnitSelect';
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
  const viewProfile = useMetasViewProfile();
  const [title, setTitle] = useState('');
  const [responsible, setResponsible] = useState(currentUserName(viewProfile));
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
      unit: unit || 'Unidades',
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
        iconLeading={<Type size={16} />}
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <ResponsibleSelect value={responsible} onChange={setResponsible} required />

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
          {...unitInputAddons(unit)}
          type="number"
          value={initialValue}
          onChange={e => setInitialValue(e.target.value)}
          onFocus={selectOnFocus}
        />
        <Input
          label="Valor final"
          required
          {...unitInputAddons(unit)}
          type="number"
          value={targetValue}
          onChange={e => setTargetValue(e.target.value)}
          onFocus={selectOnFocus}
        />
      </div>

      <div className={formStyles.formGrid2}>
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>Unidade de medida</span>
          <UnitSelect value={unit} onChange={setUnit} />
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
