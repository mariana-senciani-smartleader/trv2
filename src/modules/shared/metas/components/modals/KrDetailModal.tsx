import { Button, Modal } from '@smartleader/ui';
import type { KeyResult, OKR } from '../../types';
import { calculateKRProgress } from '../../logic/progress';
import MiniProgress from '../MiniProgress';
import overviewStyles from '../../styles/overview.module.css';

interface KrDetailModalProps {
  open: boolean;
  onClose: () => void;
  kr: KeyResult | null;
  okr: OKR | undefined;
  onCheckIn: () => void;
  /** Classe extra no modal (ex.: grayscale quando o ciclo está encerrado). */
  className?: string;
}

export default function KrDetailModal({
  open,
  onClose,
  kr,
  okr,
  onCheckIn,
  className,
}: KrDetailModalProps) {
  if (!kr) return null;

  const progress = calculateKRProgress(kr);

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Detalhe"
      size="md"
      maxHeight="viewport"
      className={className}
    >
      <div className={overviewStyles.detailMeta}>
        {okr && (
          <div className={overviewStyles.detailMetaRow}>
            <p className={overviewStyles.detailEyebrow}>OKR · {okr.owner}</p>
            <p className={overviewStyles.detailValueText}>{okr.title}</p>
          </div>
        )}

        {okr?.description && (
          <div className={overviewStyles.detailMetaRow}>
            <p className={overviewStyles.detailEyebrow}>Descrição</p>
            <p className={overviewStyles.detailValueText}>{okr.description}</p>
          </div>
        )}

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
            <MiniProgress value={progress} label={`${progress}%`} />
          </div>
        </div>

        <div className={overviewStyles.detailValueGrid}>
          <div className={overviewStyles.detailValueBlock}>
            <p className={overviewStyles.detailValueLabel}>Valor atual</p>
            <p className={overviewStyles.detailValue}>
              {kr.currentValue}
              {kr.unit ? ` ${kr.unit}` : ''}
            </p>
          </div>
          <div className={overviewStyles.detailValueBlock}>
            <p className={overviewStyles.detailValueLabel}>Objetivo</p>
            <p className={overviewStyles.detailValue}>
              {kr.targetValue}
              {kr.unit ? ` ${kr.unit}` : ''}
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 'var(--sl-spacing-md)',
            paddingTop: 'var(--sl-spacing-md)',
          }}
        >
          <Button variant="secondary" size="md" onClick={onClose}>
            Voltar
          </Button>
          <Button variant="primary" size="md" onClick={onCheckIn}>
            Check-in
          </Button>
        </div>
      </div>
    </Modal>
  );
}
