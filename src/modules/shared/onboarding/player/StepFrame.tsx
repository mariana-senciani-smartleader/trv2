import { useState, useCallback, type ReactNode } from 'react';
import { ArrowUp } from 'lucide-react';
import { Icon } from '@smartleader/ui';
import { useOnboarding } from '../../../../hooks/useOnboarding';
import { useRevealOnMount } from '../hooks/useRevealOnMount';
import { HeadingWithAccent } from './HeadingWithAccent';
import styles from './StepFrame.module.css';

interface StepFrameProps {
  stepNumber: number;
  totalSteps: number;
  title: string;
  body: string;
  eyebrowIcon?: ReactNode;
  children?: ReactNode;
  onContinue?: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  hint?: string;
  hideContinue?: boolean;
  /* Props legadas mantidas pra retrocompatibilidade · steps antigos
     ainda passam onSkip/canSkip, mas o footer não renderiza mais "Pular" ·
     navegação é só "Voltar" (vem do context) + "Continuar" (props). */
  onPrev?: () => void;
  onSkip?: () => void;
  canGoBack?: boolean;
  canSkip?: boolean;
}

/* Word-by-word reveal no título (estilo Natural AI · Gleb Kuznetsov) ·
   body + content + footer entram em fade coordenado quando título termina.
   Asteriscos `*x*` no title viram gradient text accent. */
export function StepFrame({
  stepNumber,
  totalSteps,
  title,
  body,
  eyebrowIcon,
  children,
  onContinue,
  continueLabel = 'Continuar',
  continueDisabled = false,
  hint,
  hideContinue = false,
}: StepFrameProps) {
  const revealed = useRevealOnMount();
  const [titleDone, setTitleDone] = useState(false);
  const handleTitleDone = useCallback(() => setTitleDone(true), []);
  const { prev, currentIndex } = useOnboarding();
  const canGoBackGlobal = currentIndex > 0;

  return (
    <div
      className={`${styles.frame} ${revealed ? styles.frameRevealed : ''}`}
      aria-busy={!titleDone}
    >
      <div className={styles.brand}>
        <span className={styles.brandIcon} aria-hidden="true">
          <Icon name="heart-hand" variant="duo" size={22} />
        </span>
        <span>Smart Boarding</span>
      </div>

      <div className={styles.eyebrow}>
        {eyebrowIcon && (
          <span className={styles.eyebrowIcon} aria-hidden="true">
            {eyebrowIcon}
          </span>
        )}
        Passo {stepNumber} de {totalSteps}
      </div>

      <h1 className={styles.title} aria-label={title.replace(/\*/g, '')}>
        <HeadingWithAccent
          fullText={title}
          startWhen={revealed}
          onDone={handleTitleDone}
        />
      </h1>

      {titleDone && (
        <p
          className={`${styles.body} ${styles.fadeIn}`}
          style={{ animationDelay: '0ms' }}
        >
          {body}
        </p>
      )}

      {titleDone && children && (
        <div
          className={`${styles.content} ${styles.fadeIn}`}
          style={{ animationDelay: '200ms' }}
        >
          {children}
        </div>
      )}

      {titleDone && (
        <div
          className={`${styles.footer} ${styles.fadeIn}`}
          style={{ animationDelay: '400ms' }}
        >
          <div className={styles.footerLeft}>
            {hint && <span className={styles.hint}>{hint}</span>}
          </div>

          <div className={styles.footerRight}>
            {canGoBackGlobal && (
              <button type="button" className={styles.btnSkip} onClick={prev}>
                Voltar
              </button>
            )}
            {!hideContinue && onContinue && (
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={onContinue}
                disabled={continueDisabled}
              >
                <span>{continueLabel}</span>
                <span className={styles.btnArrow} aria-hidden="true">
                  <ArrowUp size={16} strokeWidth={2.2} />
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
