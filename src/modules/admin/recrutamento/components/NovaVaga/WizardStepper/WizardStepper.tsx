import { useRef } from 'react';
import { Button, Icon } from '@smartleader/ui';
import { useIsStuck } from '../../../hooks/useIsStuck';
import { ProgressCircle } from './ProgressCircle';
import styles from './WizardStepper.module.css';

export interface WizardStepperProps {
  currentStep: number;
  totalSteps: number;
  stepTitle: string;
  nextStepTitle?: string;
  onPrev: (() => void) | null;
  /** null = não renderiza o botão de próximo · usado quando a ação de
     finalização (ex · Publicar vaga) vive em outro lugar (header). */
  onNext: (() => void) | null;
  nextLabel: string;
  isLastStep?: boolean;
  onOpenMore: (anchor: HTMLElement) => void;
  moreActive?: boolean;
}

export function WizardStepper({
  currentStep,
  totalSteps,
  stepTitle,
  nextStepTitle,
  onPrev,
  onNext,
  nextLabel,
  isLastStep = false,
  onOpenMore,
  moreActive = false,
}: WizardStepperProps) {
  const stickyRef = useRef<HTMLDivElement>(null);
  /* Colapsa só quando o stepper realmente gruda no topo (header já saiu de
     vista) · não num threshold fixo de scroll. */
  const collapsed = useIsStuck(stickyRef);
  const moreBtnRef = useRef<HTMLButtonElement>(null);

  const circleSize = collapsed ? 32 : 64;

  return (
    <div ref={stickyRef} className={styles.sticky} data-collapsed={collapsed}>
      <div className={styles.progress}>
        <ProgressCircle current={currentStep} total={totalSteps} size={circleSize} />
      </div>

      <div className={styles.body}>
        <h2 className={styles.title}>{stepTitle}</h2>
        {nextStepTitle && !collapsed && (
          <p className={styles.subtitle}>{`Próximo: ${nextStepTitle}`}</p>
        )}
      </div>

      <div className={styles.actions}>
        {onPrev && (
          <Button
            variant="secondary"
            size={collapsed ? 'sm' : 'md'}
            iconLeading={<Icon name="arrow-left" size={collapsed ? 16 : 20} />}
            onClick={onPrev}
          >
            Anterior
          </Button>
        )}
        {onNext && (
          <Button
            variant="primary"
            size={collapsed ? 'sm' : 'md'}
            iconTrailing={
              !isLastStep
                ? <Icon name="arrow-right" size={collapsed ? 16 : 20} />
                : undefined
            }
            onClick={onNext}
          >
            {nextLabel}
          </Button>
        )}
        <button
          type="button"
          ref={moreBtnRef}
          className={styles.moreBtn}
          data-active={moreActive}
          onClick={() => moreBtnRef.current && onOpenMore(moreBtnRef.current)}
          aria-label="Mais opções"
          aria-haspopup="menu"
          aria-expanded={moreActive}
          style={collapsed ? { width: 32, height: 32 } : undefined}
        >
          <Icon name="dots-vertical" size={collapsed ? 16 : 20} />
        </button>
      </div>
    </div>
  );
}
