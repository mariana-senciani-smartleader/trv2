import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button, FileUpload, Input, Modal, type UploadedFile } from '@smartleader/ui';
import type { CheckInAttachment, KeyResult } from '../../types';
import { calculateKRProgress } from '../../logic/progress';
import { selectOnFocus } from '../../logic/selectOnFocus';
import { unitInputAddons } from '../../logic/unitInputAddons';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
import MiniProgress from '../MiniProgress';
import SiaTextarea from '../SiaTextarea';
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
  const isV7 = version === 'v7';
  // Barra de progresso dentro do modal é sempre azul (brand), mesmo em OKR de time.
  const [value, setValue] = useState(String(kr.currentValue));
  const [comment, setComment] = useState('');
  // Evidência (V7) · anexos opcionais que comprovam a atualização do valor.
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const isValid = value.trim() !== '' && !Number.isNaN(parseFloat(value));
  const currentProgress = calculateKRProgress(kr);
  // Preview do impacto · projeta o progresso com o valor digitado (mesma fórmula).
  const parsedValue = parseFloat(value);
  const projectedProgress = isValid
    ? calculateKRProgress({ ...kr, currentValue: parsedValue })
    : currentProgress;
  const hasProjection = isValid && parsedValue !== kr.currentValue;
  const progressDelta = projectedProgress - currentProgress;
  const unitSuffix = kr.unit ? ` ${kr.unit}` : '';

  const handleSubmit = () => {
    if (!isValid) return;
    // Sem backend · o anexo vira object URL pra abrir/baixar dentro da sessão.
    const attachments: CheckInAttachment[] | undefined =
      files.length > 0
        ? files.map(f => ({
            id: f.id,
            name: f.name,
            size: f.size,
            type: f.type,
            url: f.file ? URL.createObjectURL(f.file) : undefined,
          }))
        : undefined;
    addCheckIn({
      krId: kr.id,
      value: parseFloat(value),
      previousValue: kr.currentValue,
      responsible: kr.responsible,
      comment: comment.trim() || undefined,
      attachments,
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
          <MiniProgress value={projectedProgress} label={`${projectedProgress}%`} tone="brand" />
        </div>
      </div>
      {hasProjection && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'var(--sl-spacing-xs)',
            fontSize: 'var(--sl-text-xs)',
            color: 'var(--sl-text-tertiary)',
          }}
        >
          <span>
            {kr.currentValue}
            {unitSuffix}
          </span>
          <ArrowRight size={12} aria-hidden="true" />
          <strong style={{ color: 'var(--sl-text-secondary)' }}>
            {parsedValue}
            {unitSuffix}
          </strong>
          <span>·</span>
          <span>{currentProgress}%</span>
          <ArrowRight size={12} aria-hidden="true" />
          <span>{projectedProgress}%</span>
          <span
            style={{
              color: progressDelta >= 0 ? 'var(--sl-success-600)' : 'var(--sl-error-600)',
              fontWeight: 600,
            }}
          >
            ({progressDelta >= 0 ? '+' : ''}
            {progressDelta}pp)
          </span>
        </div>
      )}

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
          Descrição
        </label>
        <SiaTextarea
          id={`checkin-modal-comment-${kr.id}`}
          value={comment}
          onChange={setComment}
          context={kr.title}
        />
      </div>

      {isV7 && (
        <div className={formStyles.formField}>
          <span className={formStyles.formLabel}>Evidência</span>
          <FileUpload
            multiple
            files={files}
            hint="Anexe arquivos que comprovem a atualização (qualquer formato)."
            onFilesAdd={adds =>
              setFiles(prev => [
                ...prev,
                ...adds.map((f, i) => ({
                  id: `${kr.id}-${prev.length + i}-${f.name}`,
                  name: f.name,
                  size: f.size,
                  type: f.type,
                  progress: 100,
                  status: 'complete' as const,
                  file: f,
                })),
              ])
            }
            onFileRemove={id => setFiles(prev => prev.filter(f => f.id !== id))}
          />
        </div>
      )}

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
