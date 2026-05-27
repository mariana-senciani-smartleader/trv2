import { useState } from 'react';
import { Button, Input, Modal } from '@smartleader/ui';
import type { KeyResult } from '../../types';
import { calculateKRProgress } from '../../logic/progress';
import { formatKrValue } from '../../logic/format';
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
}

function CheckInFormBody({ kr, onClose }: { kr: KeyResult; onClose: () => void }) {
  const { addCheckIn, okrs } = useMetas();
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  /* V5 · KR de OKR de time herda roxo na barra de progresso */
  const isTeamOkr = okrs.find(o => o.id === kr.okrId)?.ownerType === 'team';
  const progressTone = isV5 && isTeamOkr ? 'team' : 'brand';
  const [value, setValue] = useState('');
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
          <MiniProgress value={progress} label={`${progress}%`} tone={progressTone} />
        </div>
        <span className={overviewStyles.modalKrValue}>
          {formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
        </span>
      </div>

      {isV5 && <hr className={krStyles.detailDivider} />}

      <Input
        label="Novo valor"
        required
        type="number"
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder={`Atual: ${kr.currentValue}${kr.unit ? ` ${kr.unit}` : ''}`}
        suffix={kr.unit}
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

export default function CheckInFormModal({ open, onClose, kr }: CheckInFormModalProps) {
  const { version } = useMetasOkrVersion();
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Check-in"
      size={isV5 ? 'xl' : 'md'}
      className={isV5 ? krStyles.modalLargeV5 : undefined}
    >
      {open && kr && <CheckInFormBody key={kr.id} kr={kr} onClose={onClose} />}
    </Modal>
  );
}
