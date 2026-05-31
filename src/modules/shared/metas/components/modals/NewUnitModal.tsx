import { useState } from 'react';
import { Type } from 'lucide-react';
import { Button, Input, Modal } from '@smartleader/ui';
import { useMetasCustomUnits } from '../../../../../hooks/useMetasCustomUnits';
import { KR_UNITS } from '../../logic/constants';
import formStyles from '../../styles/forms.module.css';

const MAX_LENGTH = 10;

interface NewUnitModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
}

function NewUnitBody({ onClose, onSave }: { onClose: () => void; onSave: (name: string) => void }) {
  const { customUnits } = useMetasCustomUnits();
  const [name, setName] = useState('');

  const trimmed = name.trim();
  const existing = [...KR_UNITS, ...customUnits].map(u => u.toLowerCase());
  const isDuplicate = trimmed.length > 0 && existing.includes(trimmed.toLowerCase());
  const isValid = trimmed.length > 0 && trimmed.length <= MAX_LENGTH && !isDuplicate;

  const handleSave = () => {
    if (!isValid) return;
    onSave(trimmed);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)' }}>
      <Input
        label="Nome da unidade"
        required
        iconLeading={<Type size={16} />}
        value={name}
        maxLength={MAX_LENGTH}
        onChange={e => setName(e.target.value)}
        hint={
          isDuplicate
            ? 'Essa unidade já existe.'
            : `Máximo ${MAX_LENGTH} caracteres · ${name.length}/${MAX_LENGTH}`
        }
        error={isDuplicate ? 'Essa unidade já existe.' : undefined}
      />

      <div className={formStyles.formActions}>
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

export default function NewUnitModal({ open, onClose, onSave }: NewUnitModalProps) {
  return (
    <Modal open={open} onClose={onClose} dismissible={false} title="Nova unidade de medida" size="sm">
      {open && <NewUnitBody onClose={onClose} onSave={onSave} />}
    </Modal>
  );
}
