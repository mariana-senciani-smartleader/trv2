import {
  DEFAULT_GOAL,
  defaultGroups,
  defaultNotification,
  defaultReport,
  defaultScales,
  defaultVisibility,
} from '../rules/defaults';
import { todayIso } from '../rules/format';
import { buildSteps, evaluatedIdsOf } from '../rules/answering';
import type {
  Competence,
  EvaluationBasics,
  EvaluationStatus,
  EvaluatorAnswers,
  MassEvaluation,
  Relationship,
  TemplateConfig,
} from '../types';
import { instantiateConfig } from '../rules/templates';
import { competencesFromBase, nextId } from './competence-base';
import { EMPLOYEES } from './employees';

/* Store em memória do protótipo · sobrevive à navegação, não ao reload.

   Assinável (`subscribe`/`getSnapshot`) para as telas lerem com
   `useSyncExternalStore` · toda escrita troca a referência do array, então o
   React re-renderiza sem estado espelhado em componente. */

function teamRelationships(): Relationship[] {
  /* Líder > Equipe (grupo "Gestor" do ponto de vista do avaliado) + autoavaliação. */
  const rows: Relationship[] = [];
  for (const employee of EMPLOYEES) {
    if (employee.leaderId) {
      rows.push({ evaluatorId: employee.leaderId, evaluatedId: employee.id, groupId: 'group-5' });
    }
    rows.push({ evaluatorId: employee.id, evaluatedId: employee.id, groupId: 'group-1' });
  }
  return rows;
}

function base(overrides: Partial<MassEvaluation> & Pick<MassEvaluation, 'id' | 'name'>): MassEvaluation {
  return {
    introduction: '',
    startDate: todayIso(),
    endDate: null,
    goal: DEFAULT_GOAL,
    status: 'draft',
    isScoreReleased: false,
    createdAt: new Date().toISOString(),
    hasScaleRange: true,
    scales: defaultScales(),
    isJustificationEnabled: false,
    isJustificationMandatory: false,
    isCompetenceWeightEnabled: false,
    groups: defaultGroups(),
    competences: [],
    visibility: defaultVisibility(),
    report: defaultReport(),
    notification: defaultNotification(),
    translations: { en: {}, es: {} },
    relationships: [],
    answers: [],
    extraPeriods: {},
    ...overrides,
  };
}

function seed(): MassEvaluation[] {
  return [
    base({
      id: 'me-1',
      name: 'Avaliação de Desempenho 2026 · 2º semestre',
      introduction:
        'Esta avaliação olha para os comportamentos que sustentam a nossa estratégia. Reserve um tempo para avaliar com calma.',
      startDate: '2026-09-01',
      endDate: '2026-10-31',
      goal: 80,
      status: 'released',
      isScoreReleased: false,
      createdAt: '2026-08-20T10:00:00Z',
      isJustificationEnabled: true,
      competences: competencesFromBase(['base-1', 'base-2', 'base-4', 'base-5']),
      notification: {
        subject: 'Sua avaliação em massa está esperando por você',
        content: 'Olá, {nome}. Você ainda tem avaliações pendentes em {avaliacao}.',
        isAutomatic: true,
        period: 'weekly',
      },
      relationships: teamRelationships(),
    }),
    base({
      id: 'me-2',
      name: 'Avaliação de Competências Operacionais',
      introduction: 'Avaliação focada em segurança, qualidade e organização no chão de fábrica.',
      startDate: '2026-10-05',
      endDate: '2026-11-15',
      goal: 75,
      status: 'draft',
      createdAt: '2026-09-18T14:30:00Z',
      competences: competencesFromBase(['base-9', 'base-11', 'base-7']),
    }),
    base({
      id: 'me-3',
      name: 'Avaliação 360 Comercial',
      introduction: 'Avaliação entre pares, líderes e equipes da diretoria comercial.',
      startDate: '2026-06-01',
      endDate: '2026-06-30',
      goal: 85,
      status: 'completed',
      isScoreReleased: true,
      createdAt: '2026-05-12T09:00:00Z',
      isCompetenceWeightEnabled: true,
      competences: competencesFromBase(['base-3', 'base-4', 'base-1']),
      notification: {
        subject: 'Lembrete: avaliação 360 Comercial',
        content: 'Olá, {nome}. Faltam poucos dias para encerrar a avaliação.',
        isAutomatic: false,
        period: 'weekly',
      },
      relationships: teamRelationships(),
    }),
    base({
      id: 'me-4',
      name: 'Avaliação de Experiência · 90 dias',
      startDate: '2026-09-15',
      endDate: null,
      goal: 70,
      status: 'released',
      createdAt: '2026-09-10T16:45:00Z',
      competences: competencesFromBase(['base-8', 'base-2', 'base-10']),
      relationships: teamRelationships(),
    }),
    base({
      id: 'me-5',
      name: 'Avaliação de Liderança 2025',
      startDate: '2025-11-03',
      endDate: '2025-12-12',
      goal: 90,
      status: 'archived',
      isScoreReleased: true,
      createdAt: '2025-10-15T11:20:00Z',
      competences: competencesFromBase(['base-5', 'base-12', 'base-6']),
      relationships: teamRelationships(),
    }),
    base({
      id: 'me-6',
      name: 'Avaliação Anual 2025',
      startDate: '2025-03-10',
      endDate: '2025-04-30',
      goal: 80,
      status: 'completed',
      isScoreReleased: false,
      createdAt: '2025-02-20T08:10:00Z',
      competences: competencesFromBase(['base-1', 'base-3', 'base-4', 'base-7', 'base-10']),
      relationships: teamRelationships(),
    }),
  ];
}

/* Respostas semeadas · a faixa de cada avaliado sai de um hash estável
   (mesmo par, mesma faixa) com peso maior nas faixas do meio, para o
   dashboard ter distribuição crível. */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const SCALE_BIAS = [0, 1, 1, 2, 2, 2, 2, 3, 3, 3];

function seededAnswers(
  evaluation: MassEvaluation,
  evaluatorId: string,
  stepCount: number,
  finished: boolean,
): EvaluatorAnswers {
  const order = evaluatedIdsOf(evaluation, evaluatorId);
  const allocations: EvaluatorAnswers['allocations'] = {};
  const lastIndex = evaluation.scales.length - 1;
  buildSteps(evaluation)
    .slice(0, stepCount)
    .forEach((step, stepIndex) => {
      const row: Record<string, string> = {};
      for (const id of order) {
        /* A posição da etapa, não `step.key`: a chave carrega o id do comportamento,
           que sai de `Date.now()` e mudaria as notas a cada carga. */
        const bucket = SCALE_BIAS[hash(`${evaluation.id}|${evaluatorId}|${id}|${stepIndex}`) % SCALE_BIAS.length];
        row[id] = evaluation.scales[Math.min(bucket, lastIndex)].id;
      }
      allocations[step.key] = row;
    });
  /* Início e fim espalhados nos primeiros dias da avaliação · dão forma à
     curva de evolução. Nunca no futuro. */
  const start = new Date(`${evaluation.startDate}T12:00:00Z`);
  const today = new Date();
  const span = Math.max(1, Math.min(24, Math.floor((today.getTime() - start.getTime()) / 86400000)));
  const startOffset = hash(`${evaluatorId}|start`) % span;
  const finishOffset = Math.min(span, startOffset + 1 + (hash(`${evaluatorId}|finish`) % 6));
  const at = (days: number) => new Date(start.getTime() + days * 86400000).toISOString();
  return {
    evaluatorId,
    allocations,
    justifications: {},
    startedAt: stepCount > 0 ? at(startOffset) : null,
    finishedAt: finished ? at(finishOffset) : null,
  };
}

/** Parcela de avaliadores por estado · finalizado, em progresso, não iniciado. */
const PROGRESS_MIX: Record<string, [number, number]> = {
  'me-1': [0.42, 0.3],
  'me-4': [0.18, 0.25],
};

function withAnswers(list: MassEvaluation[]): MassEvaluation[] {
  return list.map((e) => {
    const everyStep = buildSteps(e).length;
    const evaluators = [...new Set(e.relationships.map((r) => r.evaluatorId))];
    if (e.status === 'completed' || e.status === 'archived') {
      return { ...e, answers: evaluators.map((id) => seededAnswers(e, id, everyStep, true)) };
    }
    const mix = PROGRESS_MIX[e.id];
    if (!mix) return e;
    const answers = evaluators.flatMap((id) => {
      /* Camila (Líder no protótipo) fica sempre em andamento na me-1 · é o caso do "Continuar". */
      if (e.id === 'me-1' && id === 'emp-3') return [seededAnswers(e, id, 4, false)];
      if (e.id === 'me-4' && (id === 'emp-3' || id === 'emp-8')) return [];
      const roll = (hash(`${e.id}|${id}`) % 100) / 100;
      if (roll < mix[0]) return [seededAnswers(e, id, everyStep, true)];
      if (roll < mix[0] + mix[1]) return [seededAnswers(e, id, (hash(id) % (everyStep - 1)) + 1, false)];
      return [];
    });
    return { ...e, answers };
  });
}

let evaluations: MassEvaluation[] = withAnswers(seed());
const listeners = new Set<() => void>();

function commit(next: MassEvaluation[]) {
  evaluations = next;
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): MassEvaluation[] {
  return evaluations;
}

export function findEvaluation(id: string | undefined): MassEvaluation | undefined {
  return evaluations.find((e) => e.id === id);
}

/** Existe configuração de e-mail · habilita "Notificar" na lista (`has_notification`). */
export function hasNotification(evaluation: MassEvaluation): boolean {
  return evaluation.notification.subject.trim().length > 0;
}

export function updateEvaluation(id: string, update: (current: MassEvaluation) => MassEvaluation) {
  commit(evaluations.map((e) => (e.id === id ? update(e) : e)));
}

export function createEvaluation(basics: EvaluationBasics, competences: Competence[]): MassEvaluation {
  const created = base({
    id: nextId('me'),
    ...basics,
    competences,
  });
  commit([created, ...evaluations]);
  return created;
}

/** Nova avaliação a partir de um modelo · a configuração vem copiada, com ids novos. */
export function createEvaluationFromTemplate(basics: EvaluationBasics, config: TemplateConfig): MassEvaluation {
  const created = base({
    id: nextId('me'),
    ...instantiateConfig(config, nextId),
    ...basics,
  });
  commit([created, ...evaluations]);
  return created;
}

/** Rascunho em memória para editar a configuração de um modelo · não entra na lista. */
export function templateDraft(name: string, config: TemplateConfig): MassEvaluation {
  return base({ id: '', name, ...structuredClone(config) });
}

export function duplicateEvaluation(id: string): MassEvaluation | undefined {
  const source = findEvaluation(id);
  if (!source) return undefined;
  const copy: MassEvaluation = {
    ...structuredClone(source),
    id: nextId('me'),
    name: `${source.name} (cópia)`,
    status: 'draft',
    isScoreReleased: false,
    createdAt: new Date().toISOString(),
    answers: [],
    extraPeriods: {},
  };
  commit([copy, ...evaluations]);
  return copy;
}

export function setStatus(id: string, status: EvaluationStatus) {
  updateEvaluation(id, (e) => ({ ...e, status }));
}

export function setScoreReleased(id: string, isScoreReleased: boolean) {
  updateEvaluation(id, (e) => ({ ...e, isScoreReleased }));
}

export function deleteEvaluation(id: string) {
  commit(evaluations.filter((e) => e.id !== id));
}
