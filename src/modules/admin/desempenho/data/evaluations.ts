import type { EvaluationRow } from '../types';

/** Mock do ciclo avaliativo · sem back-end, nada aqui persiste. */
export const EVALUATION_ROWS: EvaluationRow[] = [
  {
    id: 'competencias-2026',
    name: 'Avaliação de Competências 2026',
    createdAt: '2026-04-08T17:14:28',
    releasedEvaluation: true,
    releasedScores: false,
    nominations: 0,
    goalsWeight: 90,
    active: true,
  },
  {
    id: 'rapha-teste',
    name: 'Rapha Teste',
    createdAt: '2026-09-07T19:42:17',
    releasedEvaluation: true,
    releasedScores: false,
    nominations: 0,
    goalsWeight: 75,
    active: true,
  },
  {
    id: 'teeste',
    name: 'Teeste',
    createdAt: '2026-09-02T21:56:08',
    releasedEvaluation: false,
    releasedScores: false,
    nominations: 0,
    goalsWeight: 75,
    active: true,
  },
  {
    id: 'av-andressa',
    name: 'Av. Andressa',
    createdAt: '2026-08-20T15:43:05',
    releasedEvaluation: true,
    releasedScores: false,
    nominations: 1,
    goalsWeight: 75,
    active: true,
  },
  {
    id: 'teste-gabi-peso',
    name: 'teste gabi teste de peso',
    createdAt: '2026-09-01T16:16:31',
    releasedEvaluation: false,
    releasedScores: false,
    nominations: 0,
    goalsWeight: 75,
    active: true,
  },
  {
    id: 'ciclo-semestral-2026',
    name: 'Ciclo Semestral 2026',
    createdAt: '2026-07-15T09:05:44',
    releasedEvaluation: true,
    releasedScores: true,
    nominations: 3,
    goalsWeight: 60,
    active: true,
  },
  {
    id: 'lideranca-90-dias',
    name: 'Liderança · 90 dias',
    createdAt: '2026-06-30T11:22:09',
    releasedEvaluation: true,
    releasedScores: false,
    nominations: 2,
    goalsWeight: 50,
    active: true,
  },
  {
    id: 'clima-piloto',
    name: 'Piloto de Clima',
    createdAt: '2026-05-12T14:38:51',
    releasedEvaluation: false,
    releasedScores: false,
    nominations: 0,
    goalsWeight: 40,
    active: false,
  },
  {
    id: 'competencias-2025',
    name: 'Avaliação de Competências 2025',
    createdAt: '2025-11-03T08:47:12',
    releasedEvaluation: true,
    releasedScores: true,
    nominations: 0,
    goalsWeight: 85,
    active: false,
  },
];

const DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const TIME_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

/** Data e hora em linhas separadas, como no ciclo avaliativo do produto. */
export function formatEvaluationDate(iso: string): { date: string; time: string } {
  const parsed = new Date(iso);
  return { date: DATE_FORMAT.format(parsed), time: TIME_FORMAT.format(parsed) };
}

/** Peso das metas · duas casas com vírgula, seguindo o formato do produto. */
export function formatGoalsWeight(weight: number): string {
  return `${weight.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
}
