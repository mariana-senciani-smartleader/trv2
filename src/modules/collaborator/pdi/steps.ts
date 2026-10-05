import type { ProfilePanelStep } from './components/ProfilePanel/ProfilePanel';
import type { PdiRelation, PdiStep } from './PdiFlowContext';

const SELF_LABELS = ['1. Realizar Avaliação', '2. Plano Individual (PDI)', '3. Relatório'];
const LEADER_LABELS = [
  '1. Realizar Avaliação',
  '2. Feedback',
  '3. Plano Individual (PDI)',
  '4. Consenso',
  '5. Relatório',
];

const SELF_INDEX: Partial<Record<PdiStep, number>> = { form: 0, report: 1, finished: 2 };
const LEADER_INDEX: Partial<Record<PdiStep, number>> = {
  form: 0,
  feedback: 1,
  report: 2,
  consenso: 3,
  finished: 4,
};

/** Índice (0-based) da etapa atual na timeline, por relação. */
export function stepIndex(relation: PdiRelation, step: PdiStep): number {
  const map = relation === 'leader' ? LEADER_INDEX : SELF_INDEX;
  return map[step] ?? 0;
}

/** Monta a timeline (done/active/pending) para o painel esquerdo. */
export function buildSteps(relation: PdiRelation, step: PdiStep): ProfilePanelStep[] {
  const labels = relation === 'leader' ? LEADER_LABELS : SELF_LABELS;
  const active = stepIndex(relation, step);
  return labels.map((label, i) => ({
    label,
    state: i < active ? 'done' : i === active ? 'active' : 'pending',
  }));
}
