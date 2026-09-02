import { mayEditPlanRules, type GoalsRole } from '../rules';
import type { PlanConfig, PlanConfigDraft } from '../types';

/* Configurações de plano de metas · lista da aba Configurações e semente do
   formulário de nova configuração. */

let configs: PlanConfig[] = [
  { id: 'cfg-1', name: 'Nova configuração de plano de metas', year: 2025, peopleCount: 131, cycleCount: 1, status: 'active' },
  { id: 'cfg-2', name: 'Novo plano de metas de teste', year: 2026, peopleCount: 6, cycleCount: 1, status: 'active' },
  { id: 'cfg-3', name: 'Nova configuração de plano de metas', year: 2025, peopleCount: 0, cycleCount: 4, status: 'draft' },
  { id: 'cfg-4', name: 'Nova configuração de plano de metas', year: 2026, peopleCount: 0, cycleCount: 0, status: 'draft' },
  { id: 'cfg-5', name: 'Nova configuração de plano de metas', year: 2026, peopleCount: 0, cycleCount: 2, status: 'draft' },
  { id: 'cfg-6', name: 'Nova configuração de plano de metas', year: 2026, peopleCount: 0, cycleCount: 0, status: 'draft' },
  { id: 'cfg-7', name: 'Nova configuração de plano de metas', year: 2026, peopleCount: 0, cycleCount: 0, status: 'draft' },
  { id: 'cfg-8', name: 'Nova configuração de plano de metas', year: 2026, peopleCount: 1, cycleCount: 0, status: 'draft' },
  { id: 'cfg-9', name: 'Nova configuração de plano de metas', year: 2026, peopleCount: 0, cycleCount: 1, status: 'draft' },
  { id: 'cfg-10', name: 'Só do Mushu', year: 2026, peopleCount: 1, cycleCount: 1, status: 'active' },
];

export function listConfigs(): PlanConfig[] {
  return configs;
}

export function findConfig(id: string | undefined): PlanConfig | undefined {
  return configs.find((c) => c.id === id);
}

export function deleteConfig(id: string) {
  configs = configs.filter((c) => c.id !== id);
}

/** Estado inicial do formulário de nova configuração · espelha o print. */
export function newConfigDraft(): PlanConfigDraft {
  return {
    name: 'Nova configuração de plano de metas',
    year: 2026,
    rules: {
      minGoals: { enabled: true, value: 3 },
      maxGoals: { enabled: true, value: 5 },
      weightsMustTotal100: true,
      allowOneTimeGoals: true,
      /* Flag do card 86ak6ehbg · nasce desligada: o comportamento de hoje é o
         de "meta não encerra", e ligar é decisão explícita do Admin. */
      allowClosingGoals: false,
      /* Switch do card 86ak6tjyf · idem, o default é o comportamento de hoje
         (anexo opcional). */
      evidenceRequired: false,
    },
    rangeRules: { defaultRange: false, fieldVisibility: false },
  };
}

/* As duas flags valem por cliente e valem pra todos os planos dele (DoD dos dois
   cards), então moram fora do draft do formulário · o formulário só lê e escreve
   aqui, e as telas de plano e de apuração leem daqui. */
let allowClosingGoals = false;

export function isClosingGoalsAllowed(): boolean {
  return allowClosingGoals;
}

/* Só Admin altera · o card manda rejeitar também no backend, e este é o ponto
   equivalente. Retorna se aplicou, para a tela não fingir que mudou. */
export function setClosingGoalsAllowed(value: boolean, role: GoalsRole): boolean {
  if (!mayEditPlanRules(role)) return false;
  allowClosingGoals = value;
  return true;
}

let evidenceRequired = false;

export function isEvidenceRequired(): boolean {
  return evidenceRequired;
}

/**
 * Ligar o switch NÃO reabre apuração antiga · quem já estava salvo fica marcado
 * como anterior à regra e segue válido (cenário 5 do card 86ak6tjyf). O carimbo
 * é feito no store de acompanhamento, que é quem conhece as apurações.
 */
export function setEvidenceRequired(value: boolean, role: GoalsRole): boolean {
  if (!mayEditPlanRules(role)) return false;
  evidenceRequired = value;
  return true;
}
