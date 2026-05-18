import { useState, useCallback } from 'react';
import { Eraser } from 'lucide-react';
import { StepFrame } from '../player/StepFrame';
import { useSignaturePad } from '../hooks/useSignaturePad';
import type { OnboardingStepProps } from '../types';
import styles from './digital-signature.module.css';

interface SignatureValue {
  dataUrl: string;
  signedAt: string;
}

export default function DigitalSignatureStep(props: OnboardingStepProps<SignatureValue>) {
  const { canvasRef, isEmpty, clear, toDataURL } = useSignaturePad();
  const [saved, setSaved] = useState<SignatureValue | null>(props.value ?? null);

  const handleContinue = useCallback(() => {
    const dataUrl = toDataURL();
    if (!dataUrl) return;
    const sig: SignatureValue = { dataUrl, signedAt: new Date().toISOString() };
    setSaved(sig);
    props.onComplete(sig);
  }, [toDataURL, props]);

  const handleClear = useCallback(() => {
    clear();
    setSaved(null);
  }, [clear]);

  const hasInk = saved !== null || !isEmpty;

  return (
    <StepFrame
      stepNumber={7}
      totalSteps={13}
      title={props.content.title}
      body={props.content.body}
      onContinue={handleContinue}
      continueDisabled={!hasInk}
      continueLabel={hasInk ? 'Assinar e continuar' : 'Assine para continuar'}
      hint="Use o mouse, trackpad ou toque · sua assinatura é só sua"
    >
      <div className={styles.padWrap}>
        <canvas ref={canvasRef} className={styles.canvas} aria-label="Área de assinatura" />
        <div className={styles.baseline} aria-hidden="true" />
        <span className={styles.xMark} aria-hidden="true">×</span>
        {isEmpty && !saved && (
          <span className={styles.placeholder}>Assine aqui</span>
        )}
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.btnGhost} onClick={handleClear}>
          <Eraser size={14} strokeWidth={2} />
          Limpar
        </button>
      </div>

      <p className={styles.disclaimer}>
        Esta é uma assinatura para fins internos · não substitui assinatura legal de contrato.
        O contrato formal é enviado por canal específico (ClickSign).
      </p>
    </StepFrame>
  );
}
