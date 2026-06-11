import type { FC } from 'react';
import type {
  CustomStep,
  OnboardingStepDef,
  OnboardingStepProps,
} from '../types';
import { ChecklistStep } from '../steps/checklist';
import { TrainingStep } from '../steps/training';

/* Adapta um CustomStep (config admin) num OnboardingStepDef que o player
   consome igual aos canônicos. Cada kind tem um componente wrapper que
   injeta os items específicos. */
export function customStepToDef(custom: CustomStep, stepNumber: number, totalSteps: number): OnboardingStepDef {
  const baseContent = {
    title: custom.title,
    body: custom.body,
    media: undefined,
  };

  let Component: FC<OnboardingStepProps>;
  if (custom.kind === 'checklist') {
    const items = custom.items;
    Component = (props: OnboardingStepProps) => (
      <ChecklistStep
        content={props.content}
        value={props.value as never}
        onChange={props.onChange as never}
        onComplete={props.onComplete as never}
        onSkip={props.onSkip}
        items={items}
        stepNumber={stepNumber}
        totalSteps={totalSteps}
      />
    );
  } else {
    const items = custom.items;
    Component = (props: OnboardingStepProps) => (
      <TrainingStep
        content={props.content}
        value={props.value as never}
        onChange={props.onChange as never}
        onComplete={props.onComplete as never}
        onSkip={props.onSkip}
        items={items}
        stepNumber={stepNumber}
        totalSteps={totalSteps}
      />
    );
  }

  return {
    id: custom.id,
    kind: custom.kind,
    category: 'canonical-optional',
    defaultContent: baseContent,
    Component,
    canSkip: false,
  };
}
