import { useId, useState } from 'react';
import { Button, Input, Select } from '@smartleader/ui';
import { Target, Type } from 'lucide-react';
import { SECTORS } from '../../logic/constants';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import { currentUserName } from '../../logic/visibility';
import ResponsibleSelect from '../ResponsibleSelect';
import SiaTextarea from '../SiaTextarea';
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
  const viewProfile = useMetasViewProfile();
  const sectorId = useId();
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState(currentUserName(viewProfile));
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
        iconLeading={<Type size={16} />}
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <ResponsibleSelect
        value={owner}
        onChange={setOwner}
        required
        hint="Líder/gestor que receberá notificações de KRs não atualizados"
      />

      <div className={formStyles.formField}>
        <span className={formStyles.formLabel}>Setor / Área</span>
        <Select
          id={sectorId}
          searchable={false}
          value={sector}
          onChange={setSector}
          options={SECTORS.map(s => ({ value: s, label: s }))}
          placeholder="Selecione o setor"
        />
      </div>

      <div className={formStyles.formField}>
        <label className={formStyles.formLabel} htmlFor={`team-okr-desc-${parentOkrId}`}>
          Descrição
        </label>
        <SiaTextarea
          id={`team-okr-desc-${parentOkrId}`}
          value={description}
          onChange={setDescription}
          context={title}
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
