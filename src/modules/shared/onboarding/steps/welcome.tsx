import { useProfile } from '../../../../hooks/useProfile';
import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps } from '../types';

export default function WelcomeStep(props: OnboardingStepProps) {
  const { profileInfo } = useProfile();
  const firstName = profileInfo.label.split(' ')[0];
  const body = props.content.body.replace('{{name}}', firstName);

  return (
    <StepFrame
      stepNumber={1}
      totalSteps={13}
      title={props.content.title}
      body={body}
      onContinue={() => props.onComplete()}
      continueLabel="Começar"
    />
  );
}
