import type {
  OnboardingFlow,
  OnboardingOverrides,
  OnboardingStepDef,
  ResolvedStep,
} from '../types';

export function buildFlow(
  canonicalSteps: OnboardingStepDef[],
  overrides: OnboardingOverrides,
): OnboardingFlow {
  const overridesById = overrides.byStepId;
  const enabledSteps = canonicalSteps.filter((step) => {
    if (step.category === 'canonical-required') return true;
    const ov = overridesById[step.id];
    return ov?.enabled !== false;
  });

  const ordered = overrides.order
    ? overrides.order
        .map((id) => enabledSteps.find((step) => step.id === id))
        .filter((s): s is OnboardingStepDef => Boolean(s))
    : enabledSteps;

  const resolved: ResolvedStep[] = ordered.map((step) => {
    const ov = overridesById[step.id];
    return {
      ...step,
      content: {
        title: ov?.title ?? step.defaultContent.title,
        body: ov?.body ?? step.defaultContent.body,
        media: ov?.mediaUrl ?? step.defaultContent.media,
      },
    };
  });

  return { steps: resolved };
}
