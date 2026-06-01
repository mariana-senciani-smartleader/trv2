import { useState } from 'react';
import { Type } from 'lucide-react';
import { Button, Input, Modal } from '@smartleader/ui';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import MetasPeriodPicker, { type DateRange } from '../MetasPeriodPicker';
import formStyles from '../../styles/forms.module.css';
import krStyles from '../../styles/kr.module.css';

interface CycleFormModalProps {
  open: boolean;
  onClose: () => void;
  /** Quando setado, salvar CLONA esse ciclo (OKRs/KRs/responsáveis · atingimento zerado). */
  copyFromCycleId?: string;
}

function CycleFormBody({
  onClose,
  copyFromCycleId,
}: {
  onClose: () => void;
  copyFromCycleId?: string;
}) {
  const { addCycle, copyCycle } = useMetas();
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const [name, setName] = useState('');
  const [period, setPeriod] = useState<DateRange>({ start: null, end: null });
  const [description, setDescription] = useState('');

  const isValid = Boolean(name.trim() && period.start && period.end);

  const handleSave = () => {
    if (!name.trim() || !period.start || !period.end) return;
    const base = {
      name: name.trim(),
      description: description.trim() || undefined,
      startDate: period.start.toISOString(),
      endDate: period.end.toISOString(),
    };
    if (copyFromCycleId) copyCycle(copyFromCycleId, { ...base, status: 'active' });
    else addCycle({ ...base, status: 'active' });
    onClose();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)' }}>
      <Input
        label="Nome"
        required
        iconLeading={<Type size={16} />}
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <MetasPeriodPicker
        label="Período"
        required
        value={period}
        onChange={setPeriod}
        hint="Selecione data de início e fim."
      />
      {isV5 && <hr className={krStyles.detailDivider} />}
      <div className={formStyles.formField}>
        <label className={formStyles.formLabel} htmlFor="cycle-form-desc">
          Descrição (opcional)
        </label>
        <textarea
          id="cycle-form-desc"
          className={formStyles.textarea}
          value={description}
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

export default function CycleFormModal({ open, onClose, copyFromCycleId }: CycleFormModalProps) {
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={copyFromCycleId ? 'Copiar ciclo' : 'Criar ciclo'}
      size={isV5 ? 'xl' : 'md'}
      className={isV5 ? krStyles.modalLargeV5 : undefined}
    >
      {open && <CycleFormBody onClose={onClose} copyFromCycleId={copyFromCycleId} />}
    </Modal>
  );
}
