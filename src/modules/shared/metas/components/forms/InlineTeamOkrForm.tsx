import { useState } from 'react';
import { Button, Input } from '@smartleader/ui';
import { Target } from 'lucide-react';
import { SECTORS } from '../../logic/constants';
import { useMetas } from '../../../../../hooks/useMetas';
import MetasSelect from '../MetasSelect';
import formStyles from '../../styles/forms.module.css';

interface InlineTeamOkrFormProps {
  cycleId: string;
  parentOkrId: string;
  onClose: () => void;
}

export default function InlineTeamOkrForm({
  cycleId,
  parentOkrId,
  onClose,
}: InlineTeamOkrFormProps) {
  const { addOKR } = useMetas();
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState('');
  const [sector, setSector] = useState('');
  const [description, setDescription] = useState('');

  const isValid = title.trim() && owner.trim();

  const handleSubmit = () => {
    if (!isValid) return;
    addOKR({
      cycleId,
      title: title.trim(),
      description: description.trim() || undefined,
      owner: owner.trim(),
      ownerType: 'team',
      responsible: owner.trim(),
      sector: sector || undefined,
      parentOkrId,
    });
    onClose();
  };

  return (
    <div className={formStyles.inlineForm}>
      <p className={formStyles.inlineFormTitle}>
        <Target
          aria-hidden="true"
          className={`${formStyles.inlineFormTitleIcon} ${formStyles.inlineFormTitleIconChild}`}
        />
        Novo OKR de Time
      </p>

      <Input
        label="Nome do OKR de Time"
        required
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <Input
        label="Responsável"
        required
        value={owner}
        onChange={e => setOwner(e.target.value)}
        hint="Líder/gestor que receberá notificações de KRs não atualizados"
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

      <div className={formStyles.formField}>
        <label className={formStyles.formLabel} htmlFor={`team-okr-desc-${parentOkrId}`}>
          Descrição (opcional)
        </label>
        <textarea
          id={`team-okr-desc-${parentOkrId}`}
          className={formStyles.textarea}
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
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
