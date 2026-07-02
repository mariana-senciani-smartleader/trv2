import { forwardRef, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '@smartleader/ui';
import type { WorkflowStage } from '../../../data/workflows';
import styles from './WorkflowFilledView.module.css';

export interface WorkflowStageCardProps {
  stage: WorkflowStage;
  /** Botão de drag handle (dnd-kit listeners) · ausente em etapas fixas. */
  dragHandle?: ReactNode;
  /** Card sendo arrastado · raised state (shadow + scale). */
  dragging?: boolean;
  style?: CSSProperties;
  /** Props extras (dnd-kit attributes) repassadas pro root. */
  rootProps?: React.HTMLAttributes<HTMLDivElement>;
  /** Abre o menu 3-pontos (Editar / Excluir) · só em etapas não-fixas. */
  onOpenMenu?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

/* Card de etapa do workflow preenchido (Figma 57-10229).
   · fixed (Triagem/Aprovados) · lock icon + bg muted · sem handle/controle
   · draggável · drag handle + icon box tint + título + descrição/tópicos +
     controle à direita (visual). */
export const WorkflowStageCard = forwardRef<HTMLDivElement, WorkflowStageCardProps>(
  ({ stage, dragHandle, dragging, style, rootProps, onOpenMenu }, ref) => {
    const fixed = stage.fixed;

    return (
      <div
        ref={ref}
        className={styles.stageCard}
        data-fixed={fixed || undefined}
        data-dragging={dragging || undefined}
        style={style}
        {...rootProps}
      >
        <div className={styles.stageLeft}>
          {fixed ? (
            <span className={styles.lockIcon} aria-hidden="true">
              <Icon name="lock-01" size={16} />
            </span>
          ) : (
            dragHandle
          )}

          <span className={styles.iconBox} data-tint={stage.tint} aria-hidden="true">
            <Icon name={stage.iconName} size={20} />
          </span>

          <div className={styles.stageInfo}>
            <span className={styles.stageTitle}>{stage.title}</span>
            {stage.description != null && (
              <span className={styles.stageDesc}>
                {stage.description}
                {!fixed &&
                  (stage.topicos != null ? (
                    <span className={styles.topicosBadge}>
                      {stage.topicos} tópico{stage.topicos === 1 ? '' : 's'}
                    </span>
                  ) : (
                    <span className={styles.semRoteiro}>Sem roteiro</span>
                  ))}
              </span>
            )}
          </div>
        </div>

        {!fixed && onOpenMenu && (
          <button
            type="button"
            className={styles.stageMenuBtn}
            aria-label={`Opções de ${stage.title}`}
            onClick={onOpenMenu}
          >
            <Icon name="dots-vertical" size={20} />
          </button>
        )}
      </div>
    );
  },
);

WorkflowStageCard.displayName = 'WorkflowStageCard';
