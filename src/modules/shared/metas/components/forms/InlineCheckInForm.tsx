import { useState } from 'react';
import { Button, Input } from '@smartleader/ui';
import type { KeyResult } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';
import { unitInputAddons } from '../../logic/unitInputAddons';
import formStyles from '../../styles/forms.module.css';
import krStyles from '../../styles/kr.module.css';

interface InlineCheckInFormProps {
  kr: KeyResult;
  onClose: () => void;
}

export default function InlineCheckInForm({ kr, onClose }: InlineCheckInFormProps) {
  const { addCheckIn } = useMetas();
  const [value, setValue] = useState('');
  const [comment, setComment] = useState('');

  const isValid = value.trim() !== '' && !Number.isNaN(parseFloat(value));

  const handleSubmit = () => {
    if (!isValid) return;
    addCheckIn({
      krId: kr.id,
      value: parseFloat(value),
      previousValue: kr.currentValue,
      responsible: kr.responsible,
      comment: comment.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className={krStyles.checkInForm}>
      <p className={krStyles.checkInTitle}>Novo check-in</p>

      <Input
        label="Novo valor"
        required
        {...unitInputAddons(kr.unit ?? '')}
        type="number"
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder={`Atual: ${kr.currentValue}${kr.unit ? ` ${kr.unit}` : ''}`}
      />

      <div className={formStyles.formField}>
        <label className={formStyles.formLabel} htmlFor={`checkin-comment-${kr.id}`}>
          Comentário (opcional)
        </label>
        <textarea
          id={`checkin-comment-${kr.id}`}
          className={formStyles.textarea}
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="O que mudou desde o último check-in?"
        />
      </div>

      <div className={formStyles.formActions}>
        <Button variant="secondary" size="md" onClick={onClose}>
          Cancelar
        </Button>
        <Button variant="primary" size="md" disabled={!isValid} onClick={handleSubmit}>
          Salvar check-in
        </Button>
      </div>
    </div>
  );
}
