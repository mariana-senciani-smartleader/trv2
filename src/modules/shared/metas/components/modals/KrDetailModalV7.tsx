import { useRef, useState } from 'react';
import { Button, Checkbox, Modal, Tag } from '@smartleader/ui';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  MessageSquarePlus,
  Paperclip,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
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
  currentUserName,
} from '../../logic/visibility';
import SiaTextarea from '../SiaTextarea';
import { calculateKRProgress } from '../../logic/progress';
import { krHasChildren } from '../../logic/overview';
import { getManagerForKr } from '../../logic/managers';
import { getTeamLabel } from '../../logic/teams';
import { formatDateBR, truncate, KR_TITLE_MAX_DISPLAY } from '../../logic/format';
import { KR_HISTORY_PREVIEW_LIMIT } from '../../logic/constants';
import MiniProgress from '../MiniProgress';
import ConfirmDeleteEvidenceModal from './ConfirmDeleteEvidenceModal';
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
 * sobe por `parentKrId` (KR filho → KR pai) e depois por `parentOkrId`
 * (OKR de Time → OKR de Org). Ex.: KR filho → KR pai → OKR Time → OKR Org.
 */
function buildAncestryCrumbs(kr: KeyResult, okrs: OKR[], krs: KeyResult[]): Crumb[] {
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
      responsible: okr.owner,
    });
  }
  // KRs da raiz (KR pai) pra folha (KR atual). KR filho (tem parentKrId) = "KR F".
  for (const node of [...krChain].reverse()) {
    crumbs.push({
      key: `kr-${node.id}`,
      pillColor: krPillColor,
      pillLabel: node.parentKrId ? 'KR F' : 'KR',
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
}: {
  checkIn: CheckIn;
  kr: KeyResult;
  okrs: OKR[];
  krs: KeyResult[];
}) {
  const {
    updateCheckInComment,
    addCheckInManagerComment,
    updateCheckInManagerComment,
    deleteCheckInManagerComment,
    addCheckInAttachment,
    setCheckInResultRejected,
    isCommentRead,
    markCheckInCommentsRead,
  } = useMetas();
  const viewProfile = useMetasViewProfile();
  const viewer = currentUserName(viewProfile);
  const canEditObs = canEditCheckInComment(viewProfile, checkIn);
  const canReview = canReviewCheckIn(viewProfile, kr, okrs, krs);
  const reviews = checkIn.managerComments ?? [];
  const rejected = Boolean(checkIn.resultRejected);
  const attachments = checkIn.attachments ?? [];
  // Comentário não lido = de outra pessoa e ainda não visto por quem olha agora.
  const hasUnread = reviews.some(c => c.author !== viewer && !isCommentRead(viewer, c.id));
  // Cada check-in colapsa numa linha · expande pra revelar observação/evidências/thread.
  const [expanded, setExpanded] = useState(false);
  const toggleExpanded = () => {
    const next = !expanded;
    setExpanded(next);
    // Abrir marca os comentários como lidos por quem está olhando.
    if (next && reviews.length > 0) {
      markCheckInCommentsRead(viewer, reviews.map(c => c.id));
    }
  };

  const [editingObs, setEditingObs] = useState(false);
  const [obsDraft, setObsDraft] = useState(checkIn.comment ?? '');
  const [addingReview, setAddingReview] = useState(false);
  const [reviewDraft, setReviewDraft] = useState('');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [reviewEditDraft, setReviewEditDraft] = useState('');
  // Evidência marcada pra exclusão (abre o modal de confirmação). Só autor/Admin remove.
  const canDeleteEvidence = canEditObs;
  const [pendingDeleteAtt, setPendingDeleteAtt] = useState<CheckInAttachment | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const startEditObs = () => {
    setObsDraft(checkIn.comment ?? '');
    setEditingObs(true);
  };
  const saveObs = () => {
    updateCheckInComment(checkIn.id, obsDraft);
    setEditingObs(false);
  };
  const handleAttachFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    // Sem backend · o anexo vira object URL pra abrir/baixar dentro da sessão.
    const added: CheckInAttachment[] = Array.from(fileList).map((f, i) => ({
      id: `${checkIn.id}-att-${attachments.length + i}-${f.name}`,
      name: f.name,
      size: f.size,
      type: f.type,
      url: URL.createObjectURL(f),
    }));
    addCheckInAttachment(checkIn.id, added);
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
        hasUnread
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
        <ChevronDown size={12} className={krStyles.historyItemChevron} aria-hidden="true" />
        <span className={krStyles.historyDate}>{formatDateBR(checkIn.createdAt)}</span>
        <span className={krStyles.historyItemMeta}>
          {rejected && (
            <span
              className={krStyles.historyMetaWarn}
              title="Resultado não aceito"
              aria-label="Resultado não aceito"
            >
              <AlertTriangle size={12} strokeWidth={2} aria-hidden="true" />
            </span>
          )}
          {attachments.length > 0 && (
            <span
              className={krStyles.historyMetaChip}
              title={`${attachments.length} ${attachments.length === 1 ? 'evidência' : 'evidências'}`}
            >
              <Paperclip size={12} strokeWidth={2} aria-hidden="true" />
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
              <MessageSquare size={12} strokeWidth={2} aria-hidden="true" />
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
          {/* Sinalização do líder/gestor · não concorda com o resultado do check-in.
             Editável pelo gestor/Admin (canReview); os demais só veem a marca. */}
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
              iconLeading={<Paperclip size={14} strokeWidth={2} aria-hidden="true" />}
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
            {checkIn.commentEditedAt && <span className={krStyles.editedMark}> · editado</span>}
          </span>
          {canEditObs && (
            <button
              type="button"
              className={krStyles.iconBtn}
              onClick={startEditObs}
              aria-label="Editar observação"
              title="Editar observação"
            >
              <Pencil size={13} strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {attachments.length > 0 && (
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
                <Paperclip size={12} strokeWidth={2} aria-hidden="true" />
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
                  <X size={12} strokeWidth={2.5} aria-hidden="true" />
                </button>
              )}
            </span>
          ))}
        </div>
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
                        <Pencil size={13} strokeWidth={2} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className={krStyles.iconBtn}
                        onClick={() => deleteCheckInManagerComment(checkIn.id, c.id)}
                        aria-label="Excluir comentário"
                        title="Excluir comentário"
                      >
                        <Trash2 size={13} strokeWidth={2} aria-hidden="true" />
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
                <MessageSquarePlus size={14} strokeWidth={2} aria-hidden="true" />
                Comentar
              </button>
            ))}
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
}: {
  kr: KeyResult;
  okrs: OKR[];
  krs: KeyResult[];
  onClose: () => void;
  onCheckIn: (kr: KeyResult) => void;
  disabled?: boolean;
}) {
  const { checkIns } = useMetas();
  const viewProfile = useMetasViewProfile();
  // Check-in só pra quem é responsável (colaborador não faz check-in de KR de colega).
  // KR pai (com desdobramentos) NÃO faz check-in · o resultado vem dos filhos.
  const canCheckIn = canCheckInKr(viewProfile, kr) && !krHasChildren(kr.id, krs);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [treeOpen, setTreeOpen] = useState(false);

  const directOkr = okrs.find(o => o.id === kr.okrId);
  // Barra de progresso dentro do modal é sempre azul (brand), mesmo em OKR de time.
  const progressTone = 'brand' as const;
  // OKR ao qual o KR está ligado: Time (setor · "Squad N" quando squad) ou Organização.
  const linkLabel = directOkr?.ownerType === 'team'
    ? (getTeamLabel(directOkr, okrs) ?? 'Time')
    : 'Organização';
  const typeLabel = kr.type === 'growth' ? 'Crescimento' : 'Redução';
  const manager = getManagerForKr(kr, okrs, krs);
  const progress = calculateKRProgress(kr);

  // Árvore completa vs. colapsada (só o OKR ligado + o KR atual).
  const fullCrumbs = buildAncestryCrumbs(kr, okrs, krs);
  const currentCrumb = fullCrumbs[fullCrumbs.length - 1];
  const linkedOkrCrumb = fullCrumbs.find(c => c.key === `okr-${kr.okrId}`);
  const collapsedCrumbs =
    linkedOkrCrumb && currentCrumb ? [linkedOkrCrumb, currentCrumb] : fullCrumbs;
  const hasHiddenAncestors = fullCrumbs.length > collapsedCrumbs.length;
  const crumbs = treeOpen || !hasHiddenAncestors ? fullCrumbs : collapsedCrumbs;
  const krCheckIns = checkIns
    .filter(ci => ci.krId === kr.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const preview = krCheckIns.slice(0, KR_HISTORY_PREVIEW_LIMIT);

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
                  <ChevronRight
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
                    <ChevronDown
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

        <div className={krStyles.detailKrTitleBlock}>
          <h3 className={krStyles.detailKrTitle} title={kr.title}>
            {truncate(kr.title, KR_TITLE_MAX_DISPLAY)}
          </h3>
          <p className={krStyles.detailKrSubtitle}>
            {typeLabel} · {linkLabel}
          </p>
        </div>

        <hr className={krStyles.detailDivider} />

        <div className={krStyles.detailGrid2}>
          <div>
            <p className={krStyles.detailFieldLabel}>Responsável</p>
            <p className={krStyles.detailFieldValue}>{kr.responsible}</p>
          </div>
          <div>
            <p className={krStyles.detailFieldLabel}>Gestor</p>
            <p className={krStyles.detailFieldValue}>{manager ?? '·'}</p>
          </div>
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

        <MiniProgress value={progress} hideLabel tone={progressTone} />

        {krCheckIns.length > 0 && (
          <div className={historyOpen ? krStyles.historyOpen : ''}>
            <button
              type="button"
              className={krStyles.historyToggle}
              onClick={() => setHistoryOpen(prev => !prev)}
              aria-expanded={historyOpen}
            >
              <ChevronDown size={12} className={krStyles.historyChevron} aria-hidden="true" />
              Ver histórico ({krCheckIns.length})
            </button>
            {historyOpen && (
              <div className={krStyles.historyList}>
                {preview.map(ci => (
                  <CheckInHistoryItem
                    key={ci.id}
                    checkIn={ci}
                    kr={kr}
                    okrs={okrs}
                    krs={krs}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className={formStyles.formActionsSpread}>
        <Button variant="secondary" size="md" onClick={onClose}>
          Voltar
        </Button>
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
}: KrDetailModalV7Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Detalhe do KR"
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
        />
      )}
    </Modal>
  );
}
