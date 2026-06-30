import { useState } from 'react';
import { Button, Modal, Tag } from '@smartleader/ui';
import { ChevronDown, ChevronRight, Paperclip } from 'lucide-react';
import type { KeyResult, OKR } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import { canCheckInKr } from '../../logic/visibility';
import { calculateKRProgress } from '../../logic/progress';
import { krHasChildren } from '../../logic/overview';
import { getManagerForKr } from '../../logic/managers';
import { getTeamLabel } from '../../logic/teams';
import { formatDateBR, truncate, KR_TITLE_MAX_DISPLAY } from '../../logic/format';
import { KR_HISTORY_PREVIEW_LIMIT } from '../../logic/constants';
import MiniProgress from '../MiniProgress';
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
                  <div key={ci.id} className={krStyles.historyItem}>
                    <span className={krStyles.historyDate}>{formatDateBR(ci.createdAt)}</span>
                    <span className={krStyles.historyComment}>{ci.comment ?? '·'}</span>
                    <span className={krStyles.historyDelta}>
                      {ci.previousValue} → {ci.value}
                    </span>
                    {ci.attachments && ci.attachments.length > 0 && (
                      <div className={krStyles.historyAttachments}>
                        {ci.attachments.map(att => (
                          <a
                            key={att.id}
                            className={krStyles.historyAttachment}
                            href={att.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            download={att.name}
                            title={`${att.name} · ${formatFileSize(att.size)}`}
                          >
                            <Paperclip size={12} strokeWidth={2} aria-hidden="true" />
                            <span className={krStyles.historyAttachmentName}>{att.name}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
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
