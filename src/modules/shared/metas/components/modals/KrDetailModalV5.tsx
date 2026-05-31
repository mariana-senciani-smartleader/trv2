import { useState } from 'react';
import { Button, Modal, Tag } from '@smartleader/ui';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { KeyResult, OKR } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';
import { calculateKRProgress } from '../../logic/progress';
import { getManagerForKr } from '../../logic/managers';
import { getTeamLabel } from '../../logic/teams';
import { formatDateBR } from '../../logic/format';
import { KR_HISTORY_PREVIEW_LIMIT } from '../../logic/constants';
import MiniProgress from '../MiniProgress';
import krStyles from '../../styles/kr.module.css';
import formStyles from '../../styles/forms.module.css';

interface KrDetailModalV5Props {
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

function KrDetailModalV5Body({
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
  const [historyOpen, setHistoryOpen] = useState(false);

  const okr = okrs.find(o => o.id === kr.okrId);
  const isTeamOkr = okr?.ownerType === 'team';
  const pillColor = isTeamOkr ? 'purple' : 'brand';
  const pillLabel = isTeamOkr ? 'TIME' : 'ORG';
  // Barra de progresso dentro do modal é sempre azul (brand), mesmo em OKR de time.
  const progressTone = 'brand' as const;
  const linkLabel = isTeamOkr && okr ? (getTeamLabel(okr, okrs) ?? 'Time') : 'Organização';
  const typeLabel = kr.type === 'growth' ? 'Crescimento' : 'Redução';
  const manager = getManagerForKr(kr, okrs, krs);
  const progress = calculateKRProgress(kr);
  const krCheckIns = checkIns
    .filter(ci => ci.krId === kr.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const preview = krCheckIns.slice(0, KR_HISTORY_PREVIEW_LIMIT);

  return (
    <>
      <div className={krStyles.detailCard}>
        <div className={krStyles.detailBreadcrumb}>
          {okr && (
            <div className={krStyles.detailBreadcrumbRow}>
              <Tag size="sm" color={pillColor}>{pillLabel}</Tag>
              <span className={krStyles.detailBreadcrumbTitle}>{okr.title}</span>
              <span className={krStyles.detailBreadcrumbSeparator}>·</span>
              <span className={krStyles.detailBreadcrumbResponsible}>{okr.owner}</span>
            </div>
          )}
          <div className={krStyles.detailBreadcrumbRowChild}>
            <ChevronRight
              size={14}
              strokeWidth={2}
              className={krStyles.detailBreadcrumbChevron}
              aria-hidden="true"
            />
            <Tag size="sm" color={pillColor}>{kr.parentKrId ? 'KR F' : 'KR'}</Tag>
            <span className={krStyles.detailBreadcrumbTitle}>{kr.title}</span>
            <span className={krStyles.detailBreadcrumbSeparator}>·</span>
            <span className={krStyles.detailBreadcrumbResponsible}>{kr.responsible}</span>
          </div>
        </div>

        <hr className={krStyles.detailDivider} />

        <div className={krStyles.detailKrTitleBlock}>
          <h3 className={krStyles.detailKrTitle}>{kr.title}</h3>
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
        <Button
          variant="primary"
          size="md"
          onClick={() => onCheckIn(kr)}
          disabled={disabled}
        >
          Check-in
        </Button>
      </div>
    </>
  );
}

export default function KrDetailModalV5({
  open,
  onClose,
  kr,
  okrs,
  krs,
  onCheckIn,
  disabled,
  className,
}: KrDetailModalV5Props) {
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
        <KrDetailModalV5Body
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
