import type { FC } from 'react';
import type {
  OnboardingFlow,
  OnboardingItem,
  OnboardingProcess,
  OnboardingStepDef,
  OnboardingStepProps,
  ResolvedStep,
  ChecklistItem,
  TrainingItem,
  ItemConfig,
} from '../types';
import { CANONICAL_STEPS } from '../registry';
import { getCustomFields } from '../../custom-fields/store';
import { editableByCollaborator } from '../../custom-fields/access';
import { ChecklistStep } from '../steps/checklist';
import { TrainingStep } from '../steps/training';

/* Resolve o config aplicável a um item oficial NESTE processo. Assinatura é
   process-scoped (envelope muda por público · vive em itemConfigs); os
   demais kinds config-driven (personal-fields) são item-scoped. Retorna
   undefined quando não há config · o step cai no comportamento default. */
function resolveItemConfig(
  item: OnboardingItem,
  process: OnboardingProcess,
): ItemConfig | undefined {
  if (item.kind === 'digital-signature') {
    return process.itemConfigs?.[item.id] ?? item.config;
  }
  return item.config;
}

/* Kinds oficiais que consomem itemConfig no player · fora dessa lista o
   Component roda sem wrapper (evita re-render extra à toa). */
const CONFIG_DRIVEN_KINDS: ReadonlySet<string> = new Set([
  'personal-fields',
  'custom-fields',
  'digital-signature',
  'document-upload',
]);

/* buildFlowFromProcess · Fase 2.5
 * Resolve um OnboardingFlow a partir de items do catálogo + sequência do
 * processo. Items oficiais reusam o `Component` do CANONICAL_STEPS pelo
 * mesmo id; items custom (checklist/training) usam wrappers que injetam
 * o `config` na renderização. */

interface CustomConfigChecklist {
  kind: 'checklist';
  items: ChecklistItem[];
}

interface CustomConfigTraining {
  kind: 'training';
  trainings: TrainingItem[];
}

function isChecklistConfig(
  config: OnboardingItem['config'],
): config is CustomConfigChecklist {
  return Boolean(config && (config as { kind?: string }).kind === 'checklist');
}

function isTrainingConfig(
  config: OnboardingItem['config'],
): config is CustomConfigTraining {
  return Boolean(config && (config as { kind?: string }).kind === 'training');
}

function customItemToDef(
  item: OnboardingItem,
  stepNumber: number,
  totalSteps: number,
): OnboardingStepDef | null {
  if (isChecklistConfig(item.config)) {
    const items = item.config.items;
    const Component: FC<OnboardingStepProps> = (props) => (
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
    return {
      id: item.id,
      kind: 'checklist',
      category: 'canonical-optional',
      defaultContent: { title: item.title, body: item.body ?? '' },
      Component,
      canSkip: false,
    };
  }
  if (isTrainingConfig(item.config)) {
    const trainings = item.config.trainings;
    const Component: FC<OnboardingStepProps> = (props) => (
      <TrainingStep
        content={props.content}
        value={props.value as never}
        onChange={props.onChange as never}
        onComplete={props.onComplete as never}
        onSkip={props.onSkip}
        items={trainings}
        stepNumber={stepNumber}
        totalSteps={totalSteps}
      />
    );
    return {
      id: item.id,
      kind: 'training',
      category: 'canonical-optional',
      defaultContent: { title: item.title, body: item.body ?? '' },
      Component,
      canSkip: false,
    };
  }
  return null;
}

export function buildFlowFromProcess(
  items: OnboardingItem[],
  process: OnboardingProcess,
): OnboardingFlow {
  const byId = new Map<string, OnboardingItem>();
  items.forEach((item) => byId.set(item.id, item));

  const canonicalById = new Map<string, OnboardingStepDef>();
  CANONICAL_STEPS.forEach((step) => canonicalById.set(step.id, step));

  /* Resolução · pra cada itemId do processo, encontra o item no catálogo e
     resolve o componente · oficial reusa do CANONICAL_STEPS · custom monta
     o wrapper apropriado. Items inexistentes são pulados (ex · item deletado
     que ficou pendurado no `itemIds`). */
  const resolved: ResolvedStep[] = [];
  const validItems = process.itemIds
    .map((id) => byId.get(id))
    .filter((item): item is OnboardingItem => Boolean(item))
    /* Complemento de "Sobre você" sem nenhum campo que o colaborador possa
       editar · a etapa sairia vazia, então não entra no fluxo. */
    .filter((item) => item.kind !== 'custom-fields' || editableByCollaborator(getCustomFields()).length > 0);
  const totalSteps = validItems.length;

  validItems.forEach((item, idx) => {
    const stepNumber = idx + 1;
    let def: OnboardingStepDef | null;
    if (item.isOfficial) {
      def = canonicalById.get(item.id) ?? null;
      /* Steps oficiais config-driven · envolve o Component pra injetar o
         itemConfig resolvido deste processo (mesmo idioma dos custom steps). */
      if (def && CONFIG_DRIVEN_KINDS.has(def.kind)) {
        const Base = def.Component;
        const itemConfig = resolveItemConfig(item, process);
        const Wrapped: FC<OnboardingStepProps> = (props) => (
          <Base
            {...props}
            itemConfig={itemConfig}
            stepNumber={stepNumber}
            totalSteps={totalSteps}
          />
        );
        def = { ...def, Component: Wrapped };
      }
    } else {
      def = customItemToDef(item, stepNumber, totalSteps);
    }
    if (!def) return;
    resolved.push({
      ...def,
      content: {
        title: item.title,
        body: item.body ?? def.defaultContent.body,
        media: item.mediaUrl ?? def.defaultContent.media,
      },
    });
  });

  return { steps: resolved };
}
