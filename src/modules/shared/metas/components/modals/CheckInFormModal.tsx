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
import PersonIdentity from '../PersonIdentity';
import { getManagerForKr } from '../../logic/managers';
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
  const { addCheckIn, okrs, krs } = useMetas();
  const { version } = useMetasOkrVersion();
  /* Gestor do KR · sai da árvore de OKR (KR de origem ou dono do OKR), não do organograma ·
     ver a nota em `CollaboratorMeta.leader`. Mesma função que o detalhe do KR usa, pra não
     haver duas respostas pra "quem cobra este KR". */
  const manager = getManagerForKr(kr, okrs, krs);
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
  /* A base é SEMPRE o progresso atual · era `min(atual, projetado)`, e no caso de perda isso
     encolhia a barra azul até o valor novo antes de o vermelho entrar, deixando o fundo do
     track à mostra no meio do caminho. Agora o azul fica parado onde está e o vermelho passa
     POR CIMA dele, cobrindo o pedaço devolvido (ver `.checkinPreviewDeltaLoss`). */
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
        <div className={isV5 ? formStyles.formActionsRight : formStyles.formActions}>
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

      {/* Par Responsável / Gestor do KR · o mesmo grid de duas colunas do detalhe do KR
          (`detailGrid2`), pra os dois modais lerem como a mesma coisa. O gestor entra aqui
          porque é quem vai LER este check-in e cobrar o próximo · saber pra quem o número
          vai muda o que se escreve na descrição. */}
      <div className={krStyles.detailGrid2}>
        <div className={overviewStyles.detailMetaRow}>
          <p className={overviewStyles.detailEyebrow}>Responsável</p>
          {/* Mesmo `PersonIdentity` da Overview e dos outros modais · avatar, nome, cargo ·
              setor e o Gestor direto no hover. Era só o nome em texto: o campo dizia QUEM
              responde e não situava a pessoa, e quem faz check-in por outro (gestor, admin)
              não tinha como confirmar que é a pessoa certa antes de gravar. */}
          <PersonIdentity name={kr.responsible} size="sm" />
        </div>
        {/* Sem gestor, ou gestor = a própria pessoa (KR de topo), a coluna não renderiza ·
            nada de "Gestor do KR ·" vazio. Mesma regra do modal de pendências. */}
        {manager && manager !== kr.responsible && (
          <div className={overviewStyles.detailMetaRow}>
            <p className={overviewStyles.detailEyebrow}>Gestor do KR</p>
            <PersonIdentity name={manager} size="sm" />
          </div>
        )}
      </div>

      <div className={krStyles.checkinPreview}>
        <div className={krStyles.checkinPreviewTrack} aria-hidden="true">
          <div
            className={`${krStyles.checkinPreviewBase} ${
              previewDelta > 0 && isGain ? '' : krStyles.checkinPreviewLead
            }`}
            style={{ width: `${currentFill}%` }}
          />
          {previewDelta > 0 && (
            <div
              className={`${krStyles.checkinPreviewDelta} ${
                isGain ? krStyles.checkinPreviewDeltaGain : krStyles.checkinPreviewDeltaLoss
              } ${krStyles.checkinPreviewLead}`}
              /* No ganho o bloco é irmão da base e ocupa a sobra à direita.
                 Na perda ele é SOBREPOSTO e ancorado pela DIREITA (`right`), na ponta da
                 barra azul · não pelo `left` no valor projetado. A diferença aparece quando
                 se digita: `right` é o valor ATUAL, que não muda enquanto se digita, então a
                 borda direita fica cravada na ponta do azul e só a esquerda anda. Ancorado
                 pela esquerda era o contrário · o `left` pulava (não transiciona) e a borda
                 direita é que deslizava, contra a leitura de "devolver a partir da ponta". */
              style={
                isGain
                  ? { width: `${previewDelta}%` }
                  : { width: `${previewDelta}%`, right: `${100 - currentFill}%` }
              }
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

      <div className={isV5 ? formStyles.formActionsRight : formStyles.formActions}>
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
