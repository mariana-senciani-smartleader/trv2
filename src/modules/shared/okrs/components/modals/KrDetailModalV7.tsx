import { useRef, useState } from 'react';
import { Button, Checkbox, Icon, Input, Modal, Tag, Tooltip } from '@smartleader/ui';
import type {
  CheckIn,
  CheckInAttachment,
  CheckInManagerComment,
  KeyResult,
  OKR,
} from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import {
  canCheckInKr,
  canEditCheckInComment,
  canEditManagerComment,
  canReviewCheckIn,
  computeMetasVisibility,
  currentUserName,
} from '../../logic/visibility';
import SiaTextarea from '../SiaTextarea';
import { calculateKRProgress, krTreeHasSurplus } from '../../logic/progress';
import { krHasChildren } from '../../logic/overview';
import { getManagerForKr } from '../../logic/managers';
import { getTeamLabel } from '../../logic/teams';
import { unitInputAddons } from '../../logic/unitInputAddons';
import { frequencyAdverb, gestorCadence } from '../../logic/settings';
import { isConfidenceVisible } from '../../logic/confidence';
import { EVIDENCE_MAX_MB, rejectEvidenceReason } from '../../logic/evidence';
import { formatDateBR, truncate, KR_TITLE_MAX_DISPLAY } from '../../logic/format';
import { KR_HISTORY_PREVIEW_LIMIT } from '../../logic/constants';
import MiniProgress from '../MiniProgress';
import SurplusBadge from '../SurplusBadge';
import KrConfidenceHistory from '../KrConfidenceHistory';
import PersonIdentity from '../PersonIdentity';
import ConfirmDeleteEvidenceModal from './ConfirmDeleteEvidenceModal';
import KrConfidenceModal from './KrConfidenceModal';
import krStyles from '../../styles/kr.module.css';

/** Tamanho de arquivo legível (B / KB / MB) pra rótulo de evidência. */
function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
import formStyles from '../../styles/forms.module.css';

interface KrDetailModalV7Props {
  open: boolean;
  onClose: () => void;
  kr: KeyResult | null;
  okrs: OKR[];
  krs: KeyResult[];
  onCheckIn: (kr: KeyResult) => void;
  disabled?: boolean;
  /** Classe extra no modal (ex.: grayscale quando o ciclo está encerrado). */
  className?: string;
  /** Label da pill de KR desdobrado no breadcrumb. A/baseline: "KR F" · B/Nova: "sub-KR". */
  childKrPillLabel?: string;
}

type PillColor = 'purple' | 'brand';

interface Crumb {
  key: string;
  pillColor: PillColor;
  pillLabel: string;
  title: string;
  responsible: string;
}

/**
 * Árvore de ancestralidade do KR aberto, do topo (raiz) pra base (KR atual):
 * sobe por `parentKrId` (sub-KR → KR de origem) e depois por `parentOkrId`
 * (OKR de Time → OKR de Org). Ex.: sub-KR → KR de origem → OKR Time → OKR Org.
 */
function buildAncestryCrumbs(
  kr: KeyResult,
  okrs: OKR[],
  krs: KeyResult[],
  childKrPillLabel: string,
): Crumb[] {
  // Cadeia de KRs, da folha (atual) até a raiz, via parentKrId.
  const krChain: KeyResult[] = [];
  const seenKr = new Set<string>();
  let currentKr: KeyResult | undefined = kr;
  while (currentKr && !seenKr.has(currentKr.id)) {
    seenKr.add(currentKr.id);
    krChain.push(currentKr);
    currentKr = currentKr.parentKrId
      ? krs.find(k => k.id === currentKr!.parentKrId)
      : undefined;
  }

  // O KR mais alto da cadeia define o OKR dono; subimos por parentOkrId.
  const topKr = krChain[krChain.length - 1];
  const okrChain: OKR[] = [];
  const seenOkr = new Set<string>();
  let currentOkr = topKr ? okrs.find(o => o.id === topKr.okrId) : undefined;
  while (currentOkr && !seenOkr.has(currentOkr.id)) {
    seenOkr.add(currentOkr.id);
    okrChain.push(currentOkr);
    currentOkr = currentOkr.parentOkrId
      ? okrs.find(o => o.id === currentOkr!.parentOkrId)
      : undefined;
  }

  const krPillColor: PillColor =
    okrChain[0]?.ownerType === 'team' ? 'purple' : 'brand';

  const crumbs: Crumb[] = [];
  // OKRs do topo (Org) pra base (Time).
  for (const okr of [...okrChain].reverse()) {
    const isTeam = okr.ownerType === 'team';
    crumbs.push({
      key: `okr-${okr.id}`,
      pillColor: isTeam ? 'purple' : 'brand',
      pillLabel: isTeam ? 'TIME' : 'ORG',
      title: okr.title,
      /* `responsible ?? owner` como no resto do módulo · lendo `owner` cru, o
         breadcrumb de OKR de Organização mostrava "Organização" no lugar da pessoa. */
      responsible: okr.responsible ?? okr.owner,
    });
  }
  // KRs da raiz pra folha (KR atual). KR com parentKrId usa o label configurável
  // (A: "KR F" · B/Nova: "sub-KR") · KR raiz permanece "KR".
  for (const node of [...krChain].reverse()) {
    crumbs.push({
      key: `kr-${node.id}`,
      pillColor: krPillColor,
      pillLabel: node.parentKrId ? childKrPillLabel : 'KR',
      title: node.title,
      responsible: node.responsible,
    });
  }
  return crumbs;
}

/**
 * Uma entrada do histórico de check-in (V7): valor/data, observação editável pelo
 * autor (ou Admin) e um thread de análise onde o gestor do KR (ou Admin) comenta.
 * Cada item tem estado local próprio, então vive num componente separado.
 */
function CheckInHistoryItem({
  checkIn,
  kr,
  okrs,
  krs,
  isLatest,
  sourceLabel,
}: {
  checkIn: CheckIn;
  /** KR dono deste check-in. No consolidado do KR de origem é o sub-KR · assim as
   *  ações (editar valor/observação, análise) operam no sub-KR, replicando o que é
   *  possível na tela do próprio sub-KR. */
  kr: KeyResult;
  okrs: OKR[];
  krs: KeyResult[];
  /** É o check-in mais recente do KR (sub-KR)? Só ele recalcula o valor atual ao editar. */
  isLatest: boolean;
  /** Rótulo da origem do check-in (nome do sub-KR) · exibido no consolidado. */
  sourceLabel?: string;
}) {
  const {
    updateCheckInComment,
    updateCheckInValue,
    addCheckInManagerComment,
    updateCheckInManagerComment,
    deleteCheckInManagerComment,
    addCheckInAttachment,
    setCheckInResultRejected,
    isCommentRead,
    markCheckInCommentsRead,
    isCheckinSeen,
    markCheckinSeen,
  } = useMetas();
  const viewProfile = useMetasViewProfile();
  const viewer = currentUserName(viewProfile);
  // Editar os campos do histórico (valor, observação, evidência) exige poder fazer
  // check-in neste KR · com "Bloquear check-in" ativo, quem não é Admin não edita o
  // histórico, do mesmo modo que não registra check-in novo. Análise do gestor
  // (canReview) é ortogonal · segue seu próprio gate.
  const canEditObs =
    canEditCheckInComment(viewProfile, checkIn) && canCheckInKr(viewProfile, kr);
  const canReview = canReviewCheckIn(viewProfile, kr, okrs, krs);
  const reviews = checkIn.managerComments ?? [];
  const rejected = Boolean(checkIn.resultRejected);
  const attachments = checkIn.attachments ?? [];
  // Superávit deste check-in · valor acima da meta do KR (folha). Sinaliza ao gestor/Admin
  // que o excedente é real · explica por que o consolidado do KR de origem trava em 100% (não é bug).
  const isSurplus = calculateKRProgress({ ...kr, currentValue: checkIn.value }) > 100;
  // Comentário não lido = de outra pessoa e ainda não visto por quem olha agora.
  const hasUnread = reviews.some(c => c.author !== viewer && !isCommentRead(viewer, c.id));
  // Gestor/Admin não recebem comentário (eles escrevem), então não têm o sinal de não
  // lido. Pra eles, a borda azul marca o check-in que ainda NÃO foi aberto (revisado) ·
  // "já visto vs falta" no histórico consolidado. Só vale pra quem pode revisar.
  const notSeen = canReview && !isCheckinSeen(viewer, checkIn.id);
  const needsAttention = hasUnread || notSeen;
  // Cada check-in colapsa numa linha · expande pra revelar observação/evidências/thread.
  const [expanded, setExpanded] = useState(false);
  const toggleExpanded = () => {
    const next = !expanded;
    setExpanded(next);
    // Abrir marca o check-in como visto e os comentários como lidos por quem está olhando.
    if (next) {
      markCheckinSeen(viewer, checkIn.id);
      if (reviews.length > 0) {
        markCheckInCommentsRead(viewer, reviews.map(c => c.id));
      }
    }
  };

  const [editingObs, setEditingObs] = useState(false);
  const [obsDraft, setObsDraft] = useState(checkIn.comment ?? '');
  const [editingValue, setEditingValue] = useState(false);
  const [valueDraft, setValueDraft] = useState(String(checkIn.value));
  const unitSuffix = kr.unit ? ` ${kr.unit}` : '';
  const [addingReview, setAddingReview] = useState(false);
  const [reviewDraft, setReviewDraft] = useState('');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [reviewEditDraft, setReviewEditDraft] = useState('');
  // Evidência marcada pra exclusão (abre o modal de confirmação). Só autor/Admin remove.
  const canDeleteEvidence = canEditObs;
  const [pendingDeleteAtt, setPendingDeleteAtt] = useState<CheckInAttachment | null>(null);
  // Evidência acima do teto (logic/evidence) não sobe · avisa neste modal informativo.
  const [oversizeMsg, setOversizeMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const startEditObs = () => {
    setObsDraft(checkIn.comment ?? '');
    setEditingObs(true);
  };
  const saveObs = () => {
    updateCheckInComment(checkIn.id, obsDraft);
    setEditingObs(false);
  };
  const startEditValue = () => {
    setValueDraft(String(checkIn.value));
    setEditingValue(true);
  };
  const parsedValueDraft = parseFloat(valueDraft);
  const isValueDraftValid = valueDraft.trim() !== '' && !Number.isNaN(parsedValueDraft);
  const saveValue = () => {
    if (!isValueDraftValid) return;
    updateCheckInValue(checkIn.id, kr.id, parsedValueDraft, isLatest);
    setEditingValue(false);
  };
  const handleAttachFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    // Regra de evidência (tamanho · logic/evidence): acima do teto não sobe · avisa em
    // modal informativo. Sem backend · o anexo vira object URL pra abrir/baixar na sessão.
    const valid: File[] = [];
    const rejected: File[] = [];
    for (const f of Array.from(fileList)) {
      (rejectEvidenceReason(f) ? rejected : valid).push(f);
    }
    if (valid.length > 0) {
      const added: CheckInAttachment[] = valid.map((f, i) => ({
        id: `${checkIn.id}-att-${attachments.length + i}-${f.name}`,
        name: f.name,
        size: f.size,
        type: f.type,
        url: URL.createObjectURL(f),
      }));
      addCheckInAttachment(checkIn.id, added);
    }
    if (rejected.length > 0) {
      const names = rejected.map(f => f.name).join(', ');
      setOversizeMsg(
        rejected.length === 1
          ? `"${names}" tem mais de ${EVIDENCE_MAX_MB} MB e não foi anexado.`
          : `${rejected.length} arquivos têm mais de ${EVIDENCE_MAX_MB} MB e não foram anexados: ${names}.`,
      );
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };
  const submitReview = () => {
    if (!reviewDraft.trim()) return;
    addCheckInManagerComment(checkIn.id, {
      author: currentUserName(viewProfile),
      text: reviewDraft,
    });
    setReviewDraft('');
    setAddingReview(false);
  };
  const startEditReview = (c: CheckInManagerComment) => {
    setEditingReviewId(c.id);
    setReviewEditDraft(c.text);
  };
  const saveEditReview = (id: string) => {
    if (!reviewEditDraft.trim()) return;
    updateCheckInManagerComment(checkIn.id, id, reviewEditDraft);
    setEditingReviewId(null);
  };

  return (
    <div
      className={`${krStyles.historyItemRich} ${
        needsAttention
          ? krStyles.historyItemUnread
          : rejected
            ? krStyles.historyItemRejected
            : ''
      } ${expanded ? krStyles.historyItemOpen : ''}`
        .replace(/\s+/g, ' ')
        .trim()}
    >
      <button
        type="button"
        className={krStyles.historyItemToggle}
        onClick={toggleExpanded}
        aria-expanded={expanded}
      >
        <Icon name="chevron-down" size={12} className={krStyles.historyItemChevron} aria-hidden="true" />
        <span className={krStyles.historyDate}>{formatDateBR(checkIn.createdAt)}</span>
        {sourceLabel && (
          <span className={krStyles.historySource} title={sourceLabel}>
            {truncate(sourceLabel, 32)}
          </span>
        )}
        {isSurplus && <SurplusBadge variant="source" />}
        <span className={krStyles.historyItemMeta}>
          {rejected && (
            <span
              className={krStyles.historyMetaWarn}
              title="Resultado não aceito"
              aria-label="Resultado não aceito"
            >
              <Icon name="alert-triangle" size={12} strokeWidth={2} aria-hidden="true" />
            </span>
          )}
          {attachments.length > 0 && (
            <span
              className={krStyles.historyMetaChip}
              title={`${attachments.length} ${attachments.length === 1 ? 'evidência' : 'evidências'}`}
            >
              <Icon name="file-attachment-01" size={12} strokeWidth={2} aria-hidden="true" />
              {attachments.length}
            </span>
          )}
          {reviews.length > 0 && (
            <span
              className={`${krStyles.historyMetaChip} ${hasUnread ? krStyles.historyMetaUnread : ''}`.trim()}
              title={
                hasUnread
                  ? 'Comentários não lidos'
                  : `${reviews.length} ${reviews.length === 1 ? 'comentário' : 'comentários'}`
              }
            >
              <Icon name="annotation" size={12} strokeWidth={2} aria-hidden="true" />
              {reviews.length}
            </span>
          )}
          <span className={krStyles.historyDelta}>
            {checkIn.previousValue} → {checkIn.value}
          </span>
        </span>
      </button>

      {expanded && (
        <div className={krStyles.historyItemBody}>
          {/* Resultado · elemento primário. Editável (autor/Admin) pra corrigir erro de
             digitação: editar o último recalcula o valor atual do KR; os anteriores
             corrigem o registro e a base do seguinte. */}
          <div className={krStyles.historyField}>
            <span className={krStyles.historyFieldLabel}>Resultado</span>
            {editingValue ? (
              <div className={krStyles.editorBlock}>
                <Input
                  {...unitInputAddons(kr.unit ?? '')}
                  type="number"
                  value={valueDraft}
                  onChange={e => setValueDraft(e.target.value)}
                  aria-label="Valor do check-in"
                  autoFocus
                />
                <div className={krStyles.editorActions}>
                  <Button variant="secondary" size="sm" onClick={() => setEditingValue(false)}>
                    Cancelar
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!isValueDraftValid}
                    onClick={saveValue}
                  >
                    Salvar
                  </Button>
                </div>
              </div>
            ) : (
              <div className={krStyles.historyResultRow}>
                <span className={krStyles.historyResultValue}>
                  {checkIn.previousValue}
                  {unitSuffix} → {checkIn.value}
                  {unitSuffix}
                </span>
                {checkIn.valueEditedAt && (
                  <span className={krStyles.editedMark}>· editado</span>
                )}
                {canEditObs && (
                  <button
                    type="button"
                    className={krStyles.iconBtn}
                    style={{ marginLeft: 'auto' }}
                    onClick={startEditValue}
                    aria-label="Editar valor do check-in"
                    title="Editar valor do check-in"
                  >
                    <Icon name="edit-01" size={13} strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Observação */}
          <div className={krStyles.historyField}>
            <span className={krStyles.historyFieldLabel}>Observação</span>
            {editingObs ? (
              <div className={krStyles.editorBlock}>
                <SiaTextarea
                  id={`obs-${checkIn.id}`}
                  value={obsDraft}
                  onChange={setObsDraft}
                  context={kr.title}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  hidden
                  onChange={e => handleAttachFiles(e.target.files)}
                />
                <div className={krStyles.editorActionsSplit}>
                  <Button
                    variant="secondary"
                    size="sm"
                    iconLeading={<Icon name="file-attachment-01" size={14} strokeWidth={2} aria-hidden="true" />}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Anexar
                  </Button>
                  <div className={krStyles.editorActionsRight}>
                    <Button variant="secondary" size="sm" onClick={() => setEditingObs(false)}>
                      Cancelar
                    </Button>
                    <Button variant="primary" size="sm" onClick={saveObs}>
                      Salvar
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className={krStyles.historyObs}>
                <span
                  className={`${krStyles.historyObsText} ${checkIn.comment ? '' : krStyles.historyObsEmpty}`}
                >
                  {checkIn.comment ?? 'Sem observação.'}
                  {checkIn.commentEditedAt && (
                    <span className={krStyles.editedMark}> · editado</span>
                  )}
                </span>
                {canEditObs && (
                  <button
                    type="button"
                    className={krStyles.iconBtn}
                    onClick={startEditObs}
                    aria-label="Editar observação"
                    title="Editar observação"
                  >
                    <Icon name="edit-01" size={13} strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Evidências */}
          {attachments.length > 0 && (
            <div className={krStyles.historyField}>
              <span className={krStyles.historyFieldLabel}>Evidências</span>
              <div className={krStyles.historyAttachments}>
                {attachments.map(att => (
                  <span key={att.id} className={krStyles.evidencePill}>
                    <a
                      className={krStyles.evidenceDownload}
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={att.name}
                      title={`Baixar ${att.name} · ${formatFileSize(att.size)}`}
                    >
                      <Icon name="file-attachment-01" size={12} strokeWidth={2} aria-hidden="true" />
                      <span className={krStyles.evidenceName}>{att.name}</span>
                    </a>
                    {canDeleteEvidence && (
                      <button
                        type="button"
                        className={krStyles.evidenceRemove}
                        onClick={() => setPendingDeleteAtt(att)}
                        aria-label={`Excluir evidência ${att.name}`}
                        title="Excluir evidência"
                      >
                        <Icon name="x-close" size={12} strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Análise · zona do gestor (não-aceite do resultado + thread de comentários). */}
          {(canReview || rejected || reviews.length > 0) && (
            <div className={krStyles.historyAnalysis}>
              <span className={krStyles.historyFieldLabel}>Análise</span>
              {canReview ? (
                <div className={krStyles.historyRejectRow}>
                  <Checkbox
                    size="sm"
                    checked={rejected}
                    onChange={checked =>
                      setCheckInResultRejected(checkIn.id, checked, currentUserName(viewProfile))
                    }
                  >
                    Resultado não aceito
                  </Checkbox>
                  {rejected && checkIn.resultRejectedBy && (
                    <span className={krStyles.historyRejectBy}>· {checkIn.resultRejectedBy}</span>
                  )}
                </div>
              ) : (
                rejected && (
                  <div className={krStyles.historyRejectRow}>
                    <Tag size="sm" color="warning">
                      Resultado não aceito
                    </Tag>
                    {checkIn.resultRejectedBy && (
                      <span className={krStyles.historyRejectBy}>· {checkIn.resultRejectedBy}</span>
                    )}
                  </div>
                )
              )}
              {(reviews.length > 0 || canReview) && (
                <div className={krStyles.reviewThread}>
                  {reviews.map(c => {
                    const canEditThis = canEditManagerComment(viewProfile, c);
                    const isEditing = editingReviewId === c.id;
                    return (
                      <div key={c.id} className={krStyles.reviewComment}>
                        <div className={krStyles.reviewHead}>
                          <span className={krStyles.reviewAuthor}>{c.author}</span>
                          <span className={krStyles.reviewDate}>
                            {formatDateBR(c.createdAt)}
                            {c.editedAt ? ' · editado' : ''}
                          </span>
                          {canEditThis && !isEditing && (
                            <span className={krStyles.reviewActions}>
                              <button
                                type="button"
                                className={krStyles.iconBtn}
                                onClick={() => startEditReview(c)}
                                aria-label="Editar comentário"
                                title="Editar comentário"
                              >
                                <Icon name="edit-01" size={13} strokeWidth={2} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                className={krStyles.iconBtn}
                                onClick={() => deleteCheckInManagerComment(checkIn.id, c.id)}
                                aria-label="Excluir comentário"
                                title="Excluir comentário"
                              >
                                <Icon name="trash-02" size={13} strokeWidth={2} aria-hidden="true" />
                              </button>
                            </span>
                          )}
                        </div>
                        {isEditing ? (
                          <div className={krStyles.editorBlock}>
                            <SiaTextarea
                              id={`review-edit-${c.id}`}
                              value={reviewEditDraft}
                              onChange={setReviewEditDraft}
                              context={kr.title}
                            />
                            <div className={krStyles.editorActions}>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setEditingReviewId(null)}
                              >
                                Cancelar
                              </Button>
                              <Button
                                variant="primary"
                                size="sm"
                                disabled={!reviewEditDraft.trim()}
                                onClick={() => saveEditReview(c.id)}
                              >
                                Salvar
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <span className={krStyles.reviewText}>{c.text}</span>
                        )}
                      </div>
                    );
                  })}

                  {canReview &&
                    (addingReview ? (
                      <div className={krStyles.editorBlock}>
                        <SiaTextarea
                          id={`review-new-${checkIn.id}`}
                          value={reviewDraft}
                          onChange={setReviewDraft}
                          context={kr.title}
                        />
                        <div className={krStyles.editorActions}>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setAddingReview(false);
                              setReviewDraft('');
                            }}
                          >
                            Cancelar
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={!reviewDraft.trim()}
                            onClick={submitReview}
                          >
                            Comentar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className={krStyles.reviewAddBtn}
                        onClick={() => setAddingReview(true)}
                      >
                        <Icon name="annotation-plus" size={14} strokeWidth={2} aria-hidden="true" />
                        Comentar
                      </button>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <ConfirmDeleteEvidenceModal
        open={pendingDeleteAtt !== null}
        onClose={() => setPendingDeleteAtt(null)}
        checkInId={checkIn.id}
        attachment={pendingDeleteAtt}
      />

      <Modal
        open={oversizeMsg !== null}
        onClose={() => setOversizeMsg(null)}
        dismissible
        title="Evidência acima do limite"
        size="sm"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)' }}>
          <p
            style={{
              margin: 0,
              fontSize: 'var(--sl-text-sm)',
              color: 'var(--sl-text-secondary)',
            }}
          >
            {oversizeMsg}
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="primary" size="md" onClick={() => setOversizeMsg(null)}>
              Entendi
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/**
 * Título do modal · dados do KR (título + subtítulo tipo·time) no lugar do antigo
 * "Detalhe do KR". O sinalizador "Contém superávit" fica inline com o subtítulo.
 */
function KrDetailHeaderTitle({ kr, okrs, krs }: { kr: KeyResult; okrs: OKR[]; krs: KeyResult[] }) {
  const directOkr = okrs.find(o => o.id === kr.okrId);
  const linkLabel =
    directOkr?.ownerType === 'team' ? (getTeamLabel(directOkr, okrs) ?? 'Time') : 'Organização';
  const typeLabel = kr.type === 'growth' ? 'Crescimento' : 'Redução';
  const hasSurplus = krTreeHasSurplus(kr.id, krs);
  const progress = calculateKRProgress(kr);
  return (
    <div className={krStyles.detailKrTitleBlock}>
      <h3 className={krStyles.detailKrTitle} title={kr.title}>
        {truncate(kr.title, KR_TITLE_MAX_DISPLAY)}
      </h3>
      <div className={krStyles.detailKrSubtitleRow}>
        <span className={krStyles.detailKrSubtitle}>
          {typeLabel} · {linkLabel}
        </span>
        {hasSurplus && <SurplusBadge variant={progress > 100 ? 'source' : 'contains'} />}
      </div>
    </div>
  );
}

function KrDetailModalV7Body({
  kr,
  okrs,
  krs,
  onClose,
  onCheckIn,
  disabled,
  childKrPillLabel,
}: {
  kr: KeyResult;
  okrs: OKR[];
  krs: KeyResult[];
  onClose: () => void;
  onCheckIn: (kr: KeyResult) => void;
  disabled?: boolean;
  childKrPillLabel: string;
}) {
  const { checkIns, notificationSettings, confidenceSettings } = useMetas();
  const viewProfile = useMetasViewProfile();
  // Check-in só pra quem é responsável (colaborador não faz check-in de KR de colega).
  // KR de origem (com desdobramentos) NÃO faz check-in · o resultado vem dos sub-KRs.
  const canCheckIn = canCheckInKr(viewProfile, kr) && !krHasChildren(kr.id, krs);
  // Nível de confiança · mesmo gate do check-in, SEM o corte de KR desdobrado: quem
  // responde pelo KR de origem também declara a confiança no consolidado, ainda que
  // o valor venha dos sub-KRs. Com "Bloquear check-in", só o Admin declara.
  const confidenceEnabled = confidenceSettings.enabled;
  const canSetConfidence = confidenceEnabled && canCheckInKr(viewProfile, kr);
  const fullConfidenceLog = kr.confidenceLog ?? [];
  /* Feature desligada + persistência ligada: sobra o último nível, congelado. Cortar
     o log em 1 já resolve a UI inteira · a pill de contagem só nasce com 2+ entradas
     e `onEdit` fica fora porque `canSetConfidence` exige a feature ligada. */
  const confidenceLog = confidenceEnabled ? fullConfidenceLog : fullConfidenceLog.slice(0, 1);
  const confidenceVisible = isConfidenceVisible(confidenceSettings);
  /* Dois caminhos pro mesmo modal: o botão do footer declara um nível NOVO
     (`confidenceOpen`) e a pill de uma entrada corrige AQUELA entrada
     (`editingConfidenceId`, relido do log pra nunca editar snapshot velho). */
  const [confidenceOpen, setConfidenceOpen] = useState(false);
  const [editingConfidenceId, setEditingConfidenceId] = useState<string | null>(null);
  const editingConfidence =
    confidenceLog.find(entry => entry.id === editingConfidenceId) ?? null;
  const [historyOpen, setHistoryOpen] = useState(false);
  const [treeOpen, setTreeOpen] = useState(false);

  const directOkr = okrs.find(o => o.id === kr.okrId);
  const manager = getManagerForKr(kr, okrs, krs);
  const progress = calculateKRProgress(kr);

  // Notificações de check-in · escalonamento dos gestores acima do responsável,
  // com a cadência configurada pelo admin (Configurações). Vira o tooltip do campo
  // Gestor (card 86ahbgzaa). O responsável pelo KR não entra aqui · já aparece no
  // campo Responsável e o tooltip é sobre a cadência de quem acompanha/cobra:
  //   1. responsável pelo KR de origem acompanha · cadência + 1 dia (só quando o KR
  //      é sub-KR e o KR de origem tem responsável distinto)
  //   2. gestor/dono do OKR cobra os pendentes · cadência de gestor
  // Descreve por papel (não por nome) · os nomes já aparecem no modal e a regra
  // adapta pro KR comum (só o gestor do OKR).
  const parentKr = kr.parentKrId ? krs.find(k => k.id === kr.parentKrId) : undefined;
  const okrOwner = directOkr ? directOkr.responsible ?? directOkr.owner : undefined;
  const { enabled: notifEnabled, collaborator: collabFreq, leader: leaderFreq } =
    notificationSettings;
  const originTiming =
    collabFreq === 'desabilitado'
      ? 'sem notificação'
      : `${frequencyAdverb(collabFreq)} mais 1 dia`;
  const notifyLevels: string[] = [];
  if (notifEnabled) {
    if (parentKr && parentKr.responsible !== kr.responsible) {
      notifyLevels.push(`Responsável pelo KR de origem: ${originTiming}`);
    }
    if (okrOwner && okrOwner !== kr.responsible && okrOwner !== parentKr?.responsible) {
      notifyLevels.push(`Gestor do OKR: ${gestorCadence(leaderFreq)}`);
    }
  }
  // "Bloquear check-in" · check-in restrito ao Admin · o KR sai das pendências (não
  // notifica responsável nem gestor). O tooltip informa isso em vez da cadência.
  const notifyTooltip = !notifEnabled
    ? 'Notificações do módulo desativadas.'
    : kr.checkInLocked
      ? 'Check-in restrito a administradores · este KR não gera notificação ao responsável nem ao gestor.'
      : notifyLevels.join(' · ');

  // Árvore completa vs. colapsada (só o OKR ligado + o KR atual).
  const fullCrumbs = buildAncestryCrumbs(kr, okrs, krs, childKrPillLabel);
  const currentCrumb = fullCrumbs[fullCrumbs.length - 1];
  const linkedOkrCrumb = fullCrumbs.find(c => c.key === `okr-${kr.okrId}`);
  const collapsedCrumbs =
    linkedOkrCrumb && currentCrumb ? [linkedOkrCrumb, currentCrumb] : fullCrumbs;
  const hasHiddenAncestors = fullCrumbs.length > collapsedCrumbs.length;
  const crumbs = treeOpen || !hasHiddenAncestors ? fullCrumbs : collapsedCrumbs;
  // Histórico · KR comum mostra os próprios check-ins. KR de origem desdobrado não
  // recebe check-in direto: mostra o CONSOLIDADO dos sub-KRs VISÍVEIS (respeita
  // Visualização restrita), cada linha rotulada com o sub-KR. Ação centralizada · cada
  // item opera no sub-KR de origem (as mesmas ações possíveis na tela do sub-KR).
  const isDecomposedParent = krHasChildren(kr.id, krs);
  const profileVis = computeMetasVisibility(viewProfile, okrs, krs);
  const visibleChildren = krs.filter(
    k => k.parentKrId === kr.id && (!profileVis || profileVis.krIds.has(k.id)),
  );
  const childKrById = new Map(visibleChildren.map(k => [k.id, k]));
  const historyCheckIns = (
    isDecomposedParent
      ? checkIns.filter(ci => childKrById.has(ci.krId))
      : checkIns.filter(ci => ci.krId === kr.id)
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  // Último check-in POR KR (o mais recente de cada · lista está em ordem decrescente):
  // só o último de um KR recalcula o valor atual dele ao editar.
  const latestByKr = new Map<string, string>();
  for (const ci of historyCheckIns) {
    if (!latestByKr.has(ci.krId)) latestByKr.set(ci.krId, ci.id);
  }
  const preview = historyCheckIns.slice(0, KR_HISTORY_PREVIEW_LIMIT);

  return (
    <>
      <div className={krStyles.detailCard}>
        <div className={krStyles.detailBreadcrumb}>
          {crumbs.map((crumb, depth) => {
            const isCurrent = depth === crumbs.length - 1;
            const rowClass = [
              depth === 0 ? krStyles.detailBreadcrumbRow : krStyles.detailBreadcrumbRowChild,
              isCurrent ? '' : krStyles.detailBreadcrumbAncestorRow,
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <div
                key={crumb.key}
                className={rowClass}
                style={
                  depth === 0
                    ? undefined
                    : { paddingLeft: `calc(var(--sl-spacing-lg) * ${depth})` }
                }
              >
                {depth > 0 && (
                  <Icon name="chevron-right"
                    size={14}
                    strokeWidth={2}
                    className={krStyles.detailBreadcrumbChevron}
                    aria-hidden="true"
                  />
                )}
                <Tag size="sm" color={crumb.pillColor}>{crumb.pillLabel}</Tag>
                <span
                  className={isCurrent ? krStyles.detailBreadcrumbTitle : krStyles.detailBreadcrumbTitleAncestor}
                  title={crumb.title}
                >
                  {truncate(crumb.title, KR_TITLE_MAX_DISPLAY)}
                </span>
                <span className={krStyles.detailBreadcrumbSeparator}>·</span>
                <span className={krStyles.detailBreadcrumbResponsible}>{crumb.responsible}</span>
                {depth === 0 && hasHiddenAncestors && (
                  <button
                    type="button"
                    className={krStyles.detailBreadcrumbToggle}
                    onClick={() => setTreeOpen(prev => !prev)}
                    aria-expanded={treeOpen}
                  >
                    <Icon name="chevron-down"
                      size={12}
                      className={`${krStyles.detailBreadcrumbToggleChevron} ${treeOpen ? krStyles.detailBreadcrumbToggleChevronOpen : ''}`}
                      aria-hidden="true"
                    />
                    {treeOpen ? 'Recolher' : 'Ver árvore completa'}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <hr className={krStyles.detailDivider} />

        <div className={krStyles.detailGrid2}>
          <div>
            <p className={krStyles.detailFieldLabel}>Responsável</p>
            {/* Nome + cargo + setor, com o líder direto no tooltip · o mesmo
                `PersonIdentity` da Overview e do modal de pendências, pra pessoa ler igual
                onde quer que apareça. */}
            <PersonIdentity name={kr.responsible} size="sm" />
          </div>
          <div>
            {/* `flex` e não `inline-flex` · o rótulo precisa do ícone de tooltip alinhado
                (daí o flex), mas INLINE-flex o deixava na mesma linha do valor: o
                `PersonIdentity` é um `span` inline, então ele grudava à direita do rótulo
                enquanto o campo Responsável (rótulo `<p>` bloco) empilhava certo. Bloco
                aqui = pessoa embaixo do título, igual ao vizinho. */}
            <p
              className={krStyles.detailFieldLabel}
              style={{ display: 'flex', alignItems: 'center', gap: 'var(--sl-spacing-xxs)' }}
            >
              {/* "Gestor do KR" e não "Gestor" · é quem cobra ESTE KR (árvore de OKR), e
                  não o líder direto da pessoa, que aparece no tooltip do `PersonIdentity`
                  logo abaixo. Com os dois em tela, o rótulo genérico fazia parecer que era
                  o mesmo dado. */}
              Gestor do KR
              {notifyTooltip && (
                <Tooltip text="Notificações de check-in" supportingText={notifyTooltip} side="top">
                  <Icon name="help-circle"
                    size={12}
                    aria-label="Quando os gestores são notificados do check-in"
                    style={{ cursor: 'help', flexShrink: 0 }}
                  />
                </Tooltip>
              )}
            </p>
            {manager ? (
              <PersonIdentity name={manager} size="sm" />
            ) : (
              <p className={krStyles.detailFieldValue}>·</p>
            )}
          </div>
          {/* Divisória entre PESSOAS e NÚMEROS · as duas metades respondem perguntas
              diferentes (quem responde × onde está), e sem a linha o grid de 2×2 lia como
              quatro campos soltos do mesmo tipo. `grid-column: 1 / -1` porque ela vive
              DENTRO do grid: como célula normal ela ocuparia só metade da largura. */}
          <hr className={`${krStyles.detailDivider} ${krStyles.detailDividerRow}`} />
          <div>
            <p className={krStyles.detailFieldLabel}>Atual</p>
            <p className={krStyles.detailFieldValue}>
              {kr.currentValue}
              {kr.unit ? ` ${kr.unit}` : ''}
            </p>
          </div>
          <div>
            <p className={krStyles.detailFieldLabel}>Meta</p>
            <p className={krStyles.detailFieldValue}>
              {kr.targetValue}
              {kr.unit ? ` ${kr.unit}` : ''}
            </p>
          </div>
        </div>

        <MiniProgress value={progress} />

        {/* Confiança declarada · leitura qualitativa ao lado do progresso, no formato
            de histórico (a evolução do status é o que interessa ao gestor). A pill de
            cada entrada abre AQUELA entrada pra correção; o botão do footer declara
            um nível NOVO. Só aparece com a feature ligada e algo já registrado. */}
        {confidenceVisible && confidenceLog.length > 0 && (
          <KrConfidenceHistory
            entries={confidenceLog}
            onEdit={
              canSetConfidence && !disabled
                ? entry => setEditingConfidenceId(entry.id)
                : undefined
            }
          />
        )}

        {historyCheckIns.length > 0 && (
          <div className={historyOpen ? krStyles.historyOpen : ''}>
            <button
              type="button"
              className={krStyles.historyToggle}
              onClick={() => setHistoryOpen(prev => !prev)}
              aria-expanded={historyOpen}
            >
              <Icon name="chevron-down" size={12} className={krStyles.historyChevron} aria-hidden="true" />
              {/* Nomear o histórico ficou obrigatório quando a confiança virou um
                  segundo bloco de histórico no mesmo modal · "Ver histórico" sozinho
                  passou a ser ambíguo. */}
              {isDecomposedParent
                ? 'Ver histórico consolidado de check-in'
                : 'Ver histórico de check-in'}{' '}
              ({historyCheckIns.length})
            </button>
            {historyOpen && (
              <div className={krStyles.historyList}>
                {preview.map(ci => {
                  // No consolidado, o item opera no sub-KR dono do check-in.
                  const itemKr = childKrById.get(ci.krId) ?? kr;
                  return (
                    <CheckInHistoryItem
                      key={ci.id}
                      checkIn={ci}
                      kr={itemKr}
                      okrs={okrs}
                      krs={krs}
                      isLatest={latestByKr.get(ci.krId) === ci.id}
                      sourceLabel={isDecomposedParent ? itemKr.title : undefined}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Ordem do footer: Voltar primeiro · é SAÍDA da tela, não uma ação do KR.
          Colado nas ações (Nível de confiança, Check-in) ele lia como mais uma
          etapa do fluxo. Saída na esquerda, ações à direita, CTA por último. */}
      <div className={formStyles.formActionsRight}>
        <Button variant="secondary" size="md" onClick={onClose}>
          Voltar
        </Button>
        {canSetConfidence && (
          <Button
            variant="secondary"
            size="md"
            iconLeading={<Icon name="speedometer-01" size={16} strokeWidth={2} aria-hidden="true" />}
            onClick={() => setConfidenceOpen(true)}
            disabled={disabled}
          >
            Nível de confiança
          </Button>
        )}
        {canCheckIn && (
          <Button
            variant="primary"
            size="md"
            onClick={() => onCheckIn(kr)}
            disabled={disabled}
          >
            Check-in
          </Button>
        )}
      </div>

      <KrConfidenceModal
        open={confidenceOpen || editingConfidence !== null}
        onClose={() => {
          setConfidenceOpen(false);
          setEditingConfidenceId(null);
        }}
        kr={kr}
        entry={editingConfidence}
      />
    </>
  );
}

export default function KrDetailModalV7({
  open,
  onClose,
  kr,
  okrs,
  krs,
  onCheckIn,
  disabled,
  className,
  childKrPillLabel = 'KR F',
}: KrDetailModalV7Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={kr ? <KrDetailHeaderTitle kr={kr} okrs={okrs} krs={krs} /> : 'Detalhe do KR'}
      size="xl"
      className={`${krStyles.modalLargeV5} ${className ?? ''}`.trim()}
    >
      {open && kr && (
        <KrDetailModalV7Body
          key={kr.id}
          kr={kr}
          okrs={okrs}
          krs={krs}
          onClose={onClose}
          onCheckIn={onCheckIn}
          disabled={disabled}
          childKrPillLabel={childKrPillLabel}
        />
      )}
    </Modal>
  );
}
