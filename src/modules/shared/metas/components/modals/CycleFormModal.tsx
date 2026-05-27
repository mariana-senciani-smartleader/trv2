import { useState } from 'react';
import { Button, Input, Modal } from '@smartleader/ui';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import formStyles from '../../styles/forms.module.css';
import krStyles from '../../styles/kr.module.css';

interface CycleFormModalProps {
  open: boolean;
  onClose: () => void;
}

function CycleFormBody({ onClose }: { onClose: () => void }) {
  const { addCycle } = useMetas();
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');

  const isValid = name.trim() && startDate && endDate;

  const handleSave = () => {
    if (!isValid) return;
    addCycle({
      name: name.trim(),
      description: description.trim() || undefined,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      status: 'active',
    });
    onClose();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)' }}>
      <Input
        label="Nome"
        required
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <div className={formStyles.formGrid2}>
        <Input
          label="Início"
          required
          type="date"
          value={startDate}
          onChange={e => setStartDate(e.target.value)}
        />
        <Input
          label="Término"
          required
          type="date"
          value={endDate}
          onChange={e => setEndDate(e.target.value)}
        />
      </div>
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

export default function CycleFormModal({ open, onClose }: CycleFormModalProps) {
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Criar ciclo"
      size={isV5 ? 'xl' : 'md'}
      className={isV5 ? krStyles.modalLargeV5 : undefined}
    >
      {open && <CycleFormBody onClose={onClose} />}
    </Modal>
  );
}
