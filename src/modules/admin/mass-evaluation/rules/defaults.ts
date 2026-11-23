import type {
  EvaluatorGroup,
  NotificationSettings,
  ReportSettings,
  ScaleLevel,
  VisibilitySettings,
} from '../types';

/* Valores com que uma avaliação nasce · copiados do `BulkEvaluationAdminIndex`
   e dos cards de configuração da produção. */

export const DEFAULT_GOAL = 100;

/* Escala com que o BACKEND cria a avaliação (`CreateDefaultScales`) · valor já
   é percentual e a posição (1 a 4) é a "nota". */
export function defaultScales(): ScaleLevel[] {
  return [
    { id: 'scale-1', name: 'Não atende', value: 25, min: 0, max: 36.99 },
    { id: 'scale-2', name: 'Atende parcialmente', value: 50, min: 37, max: 61.99 },
    { id: 'scale-3', name: 'Atende', value: 75, min: 62, max: 86.99 },
    { id: 'scale-4', name: 'Supera', value: 100, min: 87, max: 100 },
  ];
}

/* O que o botão "Resetar escalas" do FRONT aplica · valores diferentes dos do
   backend (e com 62 repetido em "Supera"). Divergência que existe na produção,
   mantida de propósito. */
export function resetScales(): ScaleLevel[] {
  return [
    { id: 'scale-1', name: 'Não atende', value: 25, min: 0, max: 36.99 },
    { id: 'scale-2', name: 'Atende parcialmente', value: 37, min: 37, max: 61.99 },
    { id: 'scale-3', name: 'Atende', value: 62, min: 62, max: 86.99 },
    { id: 'scale-4', name: 'Supera', value: 62, min: 87, max: 100 },
  ];
}

const DEFAULT_GROUP_NAMES = [
  'Autoavaliação',
  'Colíder',
  'Coliderado',
  'Equipe',
  'Gestor',
  'N2',
  'Pares',
  'Outros',
];

export function defaultGroups(): EvaluatorGroup[] {
  return DEFAULT_GROUP_NAMES.map((name, i) => ({
    id: `group-${i + 1}`,
    name,
    weight: 1,
    isActive: true,
    isDefault: true,
  }));
}

export function defaultVisibility(): VisibilitySettings {
  return {
    leaderCanViewSelf: true,
    leaderCanViewSelfTiming: 'any-moment',
    leaderCanViewAllEmployeeEvaluations: true,
    leaderCanViewAllEmployeeEvaluationsVisibility: 'show',
    employeesCanViewOwnEvaluations: true,
    employeesCanViewOwnEvaluationsVisibility: 'show',
    leaderCanViewHierarchy: true,
    leaderCanViewConsolidatedReport: true,
    leaderCanViewConsolidatedReportVisibility: 'show',
    evaluatedCanViewOwnConsolidatedReport: false,
    evaluatedCanViewOwnConsolidatedReportVisibility: 'show',
    evaluatorCanSign: true,
    evaluatedCanSign: true,
  };
}

export function defaultReport(): ReportSettings {
  return {
    leader: { individualReport: true, scaleAnswers: true, openFieldAnswers: true },
    employee: { individualReport: false, scaleAnswers: false, openFieldAnswers: false },
  };
}

export function defaultNotification(): NotificationSettings {
  return { subject: '', content: '', isAutomatic: false, period: 'weekly' };
}
