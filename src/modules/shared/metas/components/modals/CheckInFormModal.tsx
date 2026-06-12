import { useState } from 'react';
import { Button, Input, Modal } from '@smartleader/ui';
import type { KeyResult } from '../../types';
import { calculateKRProgress } from '../../logic/progress';
import { selectOnFocus } from '../../logic/selectOnFocus';
import { unitInputAddons } from '../../logic/unitInputAddons';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import MiniProgress from '../MiniProgress';
import formStyles from '../../styles/forms.module.css';
import overviewStyles from '../../styles/overview.module.css';
import krStyles from '../../styles/kr.module.css';



interface CheckInFormModalProps {
  open: boolean;
  onClose: () => void;
  kr: KeyResult | null;
  /** Disparado após registrar o check-in · usado pra toast de sucesso no pai. */
  onSaved?: () => void;
}

function CheckInFormBody({
  kr,
  onClose,
  onSaved,
}: {
  kr: KeyResult;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const { addCheckIn } = useMetas();
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  // Barra de progresso dentro do modal é sempre azul (brand), mesmo em OKR de time.
  const [value, setValue] = useState(String(kr.currentValue));
  const [comment, setComment] = useState('');

  const isValid = value.trim() !== '' && !Number.isNaN(parseFloat(value));
  const progress = calculateKRProgress(kr);

  const handleSubmit = () => {
    if (!isValid) return;
    addCheckIn({
      krId: kr.id,
      value: parseFloat(value),
      previousValue: kr.currentValue,
      responsible: kr.responsible,
      comment: comment.trim() || undefined,
    });
    onSaved?.();
    onClose();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)' }}>
      <div className={overviewStyles.detailMetaRow}>
        <p className={overviewStyles.detailEyebrow}>
          KR · {kr.type === 'growth' ? 'Crescimento' : 'Redução'}
        </p>
        <p className={overviewStyles.detailValueText}>{kr.title}</p>
      </div>

      <div className={overviewStyles.detailMetaRow}>
        <p className={overviewStyles.detailEyebrow}>Responsável</p>
        <p className={overviewStyles.detailValueText}>{kr.responsible}</p>
      </div>

      <div className={overviewStyles.modalKrRow}>
        <div className={overviewStyles.modalKrProgress}>
          <MiniProgress value={progress} label={`${progress}%`} tone="brand" />
        </div>
      </div>

      {isV5 && <hr className={krStyles.detailDivider} />}

      <Input
        label="Novo valor"
        required
        {...unitInputAddons(kr.unit ?? '')}
        type="number"
        value={value}
        onChange={e => setValue(e.target.value)}
        onFocus={selectOnFocus}
        autoFocus
      />

      <div className={formStyles.formField}>
        <label className={formStyles.formLabel} htmlFor={`checkin-modal-comment-${kr.id}`}>
          Descrição (opcional)
        </label>
        <textarea
          id={`checkin-modal-comment-${kr.id}`}
          className={formStyles.textarea}
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="O que mudou desde o último check-in?"
        />
      </div>

      <div className={isV5 ? formStyles.formActionsSpread : formStyles.formActions}>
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

export default function CheckInFormModal({ open, onClose, kr, onSaved }: CheckInFormModalProps) {
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Check-in"
      size={isV5 ? 'xl' : 'md'}
      className={isV5 ? krStyles.modalLargeV5 : undefined}
    >
      {open && kr && <CheckInFormBody key={kr.id} kr={kr} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  );
}
