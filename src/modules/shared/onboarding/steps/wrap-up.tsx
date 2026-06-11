import { Sparkles, Check } from 'lucide-react';
import { useOnboarding } from '../../../../hooks/useOnboarding';
import { useProfile } from '../../../../hooks/useProfile';
import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps, OnboardingStepId } from '../types';
import styles from './wrap-up.module.css';

const STEP_LABELS: Record<OnboardingStepId, string> = {
  welcome: 'Boas-vindas',
  'your-photo': 'Sua foto',
  'mission-vision-values': 'Missão, visão e valores',
  'meet-the-ceo': 'Palavra do CEO',
  'meet-the-team': 'Conheceu o time',
  documents: 'Documentos enviados',
  'digital-signature': 'Assinatura registrada',
  'terms-of-acceptance': 'Termos aceitos',
  'personality-snapshot': 'Sua fotografia Big Five',
  'communication-style': 'Estilo de comunicação',
  'psychosocial-pulse': 'Pulso psicossocial',
  'access-instructions': 'Acessos revisados',
  'wrap-up': 'Onboarding completo',
};

export default function WrapUpStep(props: OnboardingStepProps) {
  const { progress } = useOnboarding();
  const { profileInfo } = useProfile();
  const firstName = profileInfo.label.split(' ')[0];
  const completed = progress?.completedSteps ?? [];

  return (
    <StepFrame
      stepNumber={13}
      totalSteps={13}
      title={`Pronto, ${firstName} · você está *em casa*`}
      body={
        'Esse foi o seu primeiro contato com a Smartleader. A partir daqui é só caminhar · ' +
        'sua liderança vai te chamar pra um 1:1 nos próximos dias, e o time já tá te esperando.\n\n' +
        'Bem-vindo de verdade.'
      }
      onContinue={() => props.onComplete()}
      continueLabel="Finalizar e entrar"
    >
      <div className={styles.celebration}>
        <div className={styles.badge}>
          <Sparkles size={28} strokeWidth={2} />
        </div>
        <h2 className={styles.bigLine}>Onboarding concluído</h2>
        <p className={styles.subLine}>
          Tudo que você compartilhou fica seguro · seus dados sensíveis ficam visíveis só pra
          você e pro time de pessoas. Você pode revisar e atualizar a qualquer momento pelo
          seu perfil.
        </p>

        {completed.length > 0 && (
          <div className={styles.completedList}>
            {completed.map((stepId) => (
              <div key={stepId} className={styles.completedItem}>
                <span className={styles.completedCheck}>
                  <Check size={11} strokeWidth={3} />
                </span>
                <span>{STEP_LABELS[stepId] ?? stepId}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </StepFrame>
  );
}
