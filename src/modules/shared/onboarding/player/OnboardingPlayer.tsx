import { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import { X } from 'lucide-react';
import { useOnboarding } from '../../../../hooks/useOnboarding';
import type { OnboardingStepId } from '../types';
import styles from './OnboardingPlayer.module.css';

const STEP_EXIT_MS = 280;

interface OnboardingPlayerProps {
  onRequestExit: () => void;
}

export function OnboardingPlayer({ onRequestExit }: OnboardingPlayerProps) {
  const {
    flow,
    progress,
    currentIndex,
    next,
    setStepData,
    markCompleted,
    complete,
  } = useOnboarding();

  const scrollRef = useRef<HTMLDivElement>(null);

  /* Step exibido segue o currentIndex com delay · permite animação de saída
     (stage sobe ou desce e some) antes do próximo step montar com reveal
     na direção correta. forward = sai por cima · back = sai por baixo. */
  const [displayedIndex, setDisplayedIndex] = useState(currentIndex);
  const isExiting = currentIndex !== displayedIndex;
  const direction: 'forward' | 'back' =
    currentIndex >= displayedIndex ? 'forward' : 'back';

  useEffect(() => {
    if (!isExiting) return;
    const id = window.setTimeout(() => {
      setDisplayedIndex(currentIndex);
    }, STEP_EXIT_MS);
    return () => window.clearTimeout(id);
  }, [isExiting, currentIndex]);

  const currentStep = flow?.steps[displayedIndex] ?? null;
  const totalSteps = flow?.steps.length ?? 0;

  /* Progresso baseado no step atual · 1/13 = 8% no início, 13/13 = 100%
     no último. Mais intuitivo que usar completedSteps (que só conta depois
     do click em Continuar e não atualiza ao voltar). */
  const progressPct = useMemo(() => {
    if (!totalSteps) return 0;
    return Math.min(100, Math.round(((displayedIndex + 1) / totalSteps) * 100));
  }, [displayedIndex, totalSteps]);

  /* Scroll-to-top quando troca de step (após exit) · garante que o reveal
     acontece a partir do topo do stage. */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [displayedIndex]);

  const handleStepChange = useCallback(
    <T,>(data: T) => {
      if (!currentStep) return;
      setStepData(currentStep.id, data);
    },
    [currentStep, setStepData],
  );

  const handleStepComplete = useCallback(
    <T,>(data?: T) => {
      if (!currentStep) return;
      if (data !== undefined) {
        setStepData(currentStep.id, data);
      }
      markCompleted(currentStep.id);
      const isLast = currentIndex >= totalSteps - 1;
      if (isLast) {
        complete();
      } else {
        next();
      }
    },
    [currentStep, currentIndex, totalSteps, setStepData, markCompleted, next, complete],
  );

  const handleStepSkip = useCallback(() => {
    if (!currentStep) return;
    const isLast = currentIndex >= totalSteps - 1;
    if (isLast) {
      complete();
    } else {
      next();
    }
  }, [currentStep, currentIndex, totalSteps, next, complete]);

  if (!currentStep || !flow) return null;

  const StepComponent = currentStep.Component;
  const stepId: OnboardingStepId = currentStep.id;
  const value = progress?.data?.[stepId];

  return (
    <div className={styles.player}>
      <header className={styles.header}>
        <div className={styles.headerSide} aria-hidden="true" />

        <div className={styles.headerCenter}>
          <div
            className={styles.progressTrack}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPct}
          >
            <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
          </div>
          <span className={styles.progressLabel}>{progressPct}%</span>
        </div>

        <div className={`${styles.headerSide} ${styles.headerActions}`}>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onRequestExit}
            aria-label="Sair do onboarding"
            title="Sair · seu progresso fica salvo"
          >
            <X size={16} strokeWidth={2} />
          </button>
        </div>
      </header>

      <div className={styles.scrollArea} ref={scrollRef}>
        <div
          className={`${styles.stage} ${isExiting ? styles.stageExiting : ''}`}
          data-direction={direction}
        >
          {/* key força remount quando troca de step · garante reveal limpo */}
          <StepComponent
            key={stepId}
            content={currentStep.content}
            value={value}
            onChange={handleStepChange}
            onComplete={handleStepComplete}
            onSkip={currentStep.canSkip ? handleStepSkip : undefined}
          />
        </div>
      </div>
    </div>
  );
}
