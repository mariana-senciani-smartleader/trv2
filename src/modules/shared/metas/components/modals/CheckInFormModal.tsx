import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button, FileUpload, Input, Modal, type UploadedFile } from '@smartleader/ui';
import type { CheckInAttachment, KeyResult } from '../../types';
import { calculateKRProgress } from '../../logic/progress';
import {
  EVIDENCE_HINT,
  evidenceRejectMessage,
  rejectEvidenceReason,
} from '../../logic/evidence';
import { truncate, KR_TITLE_MAX_DISPLAY } from '../../logic/format';
import { selectOnFocus } from '../../logic/selectOnFocus';
import { unitInputAddons } from '../../logic/unitInputAddons';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../../hooks/useMetasOkrVersion';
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
  /** Wizard de check-in em massa · lista de KRs pendentes do usuário (folhas). Com
   *  `onSelectNext`, após salvar o modal oferece "Próximo" enquanto sobrar pendente. */
  pendingKrs?: KeyResult[];
  /** Avança o wizard pro próximo KR pendente (o pai troca o KR do modal). */
  onSelectNext?: (kr: KeyResult) => void;
}

function CheckInFormBody({
  kr,
  onClose,
  onSaved,
  pendingKrs = [],
  onSelectNext,
  justSaved,
  onMarkSaved,
}: {
  kr: KeyResult;
  onClose: () => void;
  onSaved?: () => void;
  pendingKrs?: KeyResult[];
  onSelectNext?: (kr: KeyResult) => void;
  /** Passo do wizard (check-in salvo) · controlado pelo wrapper pra ajustar a largura do modal. */
  justSaved: boolean;
  onMarkSaved: () => void;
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
  // Wizard de check-in em massa · após salvar, se sobra pendente (além deste), o modal
  // oferece "Próximo" em vez de fechar. `nextPending` exclui o KR atual. O passo salvo
  // (`justSaved`) é controlado pelo wrapper (ele estreita o modal nesse passo).
  const nextPending = pendingKrs.filter(k => k.id !== kr.id);
  const wizardMode = Boolean(onSelectNext) && nextPending.length > 0;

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

  // Barra dentro de barra · base sólida = progresso que permanece (menor entre
  // atual e projetado); segmento do delta = o que muda, verde se aumenta / vermelho
  // se reduz. Visual trava em 100% (superávit aparece só no label).
  const currentFill = Math.min(100, Math.max(0, currentProgress));
  const projectedFill = Math.min(100, Math.max(0, projectedProgress));
  const previewBase = Math.min(currentFill, projectedFill);
  const previewDelta = Math.abs(projectedFill - currentFill);
  const isGain = projectedProgress >= currentProgress;

  const handleSubmit = () => {
    if (!isValid) return;
    // Sem backend · o anexo vira object URL pra abrir/baixar dentro da sessão. Só
    // entram evidências válidas (rejeitadas por tipo/tamanho ficam como erro no form).
    const validFiles = files.filter(f => f.status === 'complete' && f.file);
    const attachments: CheckInAttachment[] | undefined =
      validFiles.length > 0
        ? validFiles.map(f => ({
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
    // Wizard · se ainda há pendente além deste, oferece o próximo em vez de fechar.
    if (wizardMode) onMarkSaved();
    else onClose();
  };

  // Passo do wizard · check-in salvo, ainda há pendentes. Sinaliza quantos faltam e
  // oferece seguir pro próximo ou voltar.
  if (justSaved) {
    const next = nextPending[0];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)' }}>
        <div className={overviewStyles.detailMetaRow}>
          <p className={overviewStyles.detailEyebrow}>Check-in salvo</p>
          <p className={overviewStyles.detailValueText}>
            {nextPending.length === 1
              ? 'Falta 1 KR pendente de check-in.'
              : `Faltam ${nextPending.length} KRs pendentes de check-in.`}
          </p>
        </div>
        {next && (
          <div className={overviewStyles.detailMetaRow}>
            <p className={overviewStyles.detailEyebrow}>Próximo</p>
            <p className={overviewStyles.detailValueText}>
              {truncate(next.title, KR_TITLE_MAX_DISPLAY)}
            </p>
          </div>
        )}
        <div className={isV5 ? formStyles.formActionsSpread : formStyles.formActions}>
          <Button variant="secondary" size="md" onClick={onClose}>
            Voltar
          </Button>
          <Button
            variant="primary"
            size="md"
            disabled={!next}
            onClick={() => next && onSelectNext?.(next)}
          >
            Próximo
          </Button>
        </div>
      </div>
    );
  }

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

      <div className={krStyles.checkinPreview}>
        <div className={krStyles.checkinPreviewTrack} aria-hidden="true">
          <div
            className={`${krStyles.checkinPreviewBase} ${
              previewDelta > 0 ? '' : krStyles.checkinPreviewLead
            }`}
            style={{ width: `${previewBase}%` }}
          />
          {previewDelta > 0 && (
            <div
              className={`${krStyles.checkinPreviewDelta} ${
                isGain ? krStyles.checkinPreviewDeltaGain : krStyles.checkinPreviewDeltaLoss
              } ${krStyles.checkinPreviewLead}`}
              style={{ width: `${previewDelta}%` }}
            />
          )}
        </div>
        <span className={krStyles.checkinPreviewLabel}>{projectedProgress}%</span>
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
            hint={EVIDENCE_HINT}
            onFilesAdd={adds =>
              setFiles(prev => [
                ...prev,
                ...adds.map((f, i) => {
                  const base = {
                    id: `${kr.id}-${prev.length + i}-${f.name}`,
                    name: f.name,
                    size: f.size,
                    type: f.type,
                    progress: 100,
                  };
                  // Tipo/tamanho fora da regra → item de erro (não entra no check-in).
                  const reason = rejectEvidenceReason(f);
                  return reason
                    ? { ...base, status: 'error' as const, errorMessage: evidenceRejectMessage(reason) }
                    : { ...base, status: 'complete' as const, file: f };
                }),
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

export default function CheckInFormModal({
  open,
  onClose,
  kr,
  onSaved,
  pendingKrs,
  onSelectNext,
}: CheckInFormModalProps) {
  const [justSaved, setJustSaved] = useState(false);
  // Formulário = modal largo (xl); passo do wizard (check-in salvo) = estreito (md).
  const wide = !justSaved;
  // Fechar e avançar resetam o passo · o body remonta por `key` no avanço.
  const handleClose = () => {
    setJustSaved(false);
    onClose();
  };
  const handleNext = (next: KeyResult) => {
    setJustSaved(false);
    onSelectNext?.(next);
  };
  return (
    <Modal
      open={open}
      onClose={handleClose}
      dismissible={false}
      title="Check-in"
      size={wide ? 'xl' : 'md'}
      className={wide ? krStyles.modalLargeV5 : undefined}
    >
      {open && kr && (
        <CheckInFormBody
          key={kr.id}
          kr={kr}
          onClose={handleClose}
          onSaved={onSaved}
          pendingKrs={pendingKrs}
          onSelectNext={handleNext}
          justSaved={justSaved}
          onMarkSaved={() => setJustSaved(true)}
        />
      )}
    </Modal>
  );
}
