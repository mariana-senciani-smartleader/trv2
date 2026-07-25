import { useId, useState } from 'react';
import { Button, Input, Select } from '@smartleader/ui';
import { KeyRound, Type } from 'lucide-react';
import type { KeyResult, KRType } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import { currentUserName } from '../../logic/visibility';
import { selectOnFocus } from '../../logic/selectOnFocus';
import { unitInputAddons } from '../../logic/unitInputAddons';
import ResponsibleSelect from '../ResponsibleSelect';
import UnitSelect from '../UnitSelect';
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
  const viewProfile = useMetasViewProfile();
  const typeId = useId();
  const [title, setTitle] = useState('');
  const [responsible, setResponsible] = useState(currentUserName(viewProfile));
  const [initialValue, setInitialValue] = useState('');
  const [targetValue, setTargetValue] = useState('');
  // sub-KR herda perfil (crescimento/redução) e unidade de medida do KR de origem.
  const [unit, setUnit] = useState(parentKr.unit ?? '');
  const [type, setType] = useState<KRType>(parentKr.type);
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
      unit: unit || 'Unidades',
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
        iconLeading={<Type size={16} />}
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <ResponsibleSelect value={responsible} onChange={setResponsible} required />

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
          <UnitSelect value={unit} onChange={setUnit} disabled />
        </div>
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>Tipo</span>
          <Select
            id={typeId}
            searchable={false}
            value={type}
            onChange={v => setType(v as KRType)}
            options={TYPE_OPTIONS.map(o => ({ value: o.value, label: o.label }))}
            disabled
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
