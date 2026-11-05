/** Ciclo avaliativo como a lista do admin enxerga. Datas em ISO (`AAAA-MM-DD`). */
export interface Evaluation {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  /** Avaliação liberada para os avaliadores responderem. */
  evaluationReleased: boolean;
  /** Notas liberadas para os avaliados verem. */
  scoresReleased: boolean;
  /** Meta de nota do ciclo, em percentual (0 a 100). */
  goal: number;
  /** Ciclos encerrados saem do filtro "Ativas". */
  active: boolean;
}

/** Mock da lista · a primeira linha vem do print do Smartleader atual (as de teste e a Avaliação Andressa saíram em 14/10/2026). */
export const EVALUATIONS: Evaluation[] = [
  { id: 'ev-06', name: 'Avaliação anual de desempenho dos colaboradores', createdAt: '2026-09-02', updatedAt: '2026-10-01', evaluationReleased: false, scoresReleased: false, goal: 75, active: true },
  { id: 'ev-07', name: 'Avaliação de experiência 90 dias', createdAt: '2026-08-20', updatedAt: '2026-09-28', evaluationReleased: true, scoresReleased: false, goal: 70, active: true },
  { id: 'ev-08', name: 'Ciclo de desempenho 2026 · Comercial', createdAt: '2026-08-04', updatedAt: '2026-09-22', evaluationReleased: true, scoresReleased: true, goal: 80, active: true },
  { id: 'ev-09', name: 'Avaliação 180° lideranças', createdAt: '2026-07-14', updatedAt: '2026-09-10', evaluationReleased: true, scoresReleased: false, goal: 75, active: true },
  { id: 'ev-10', name: 'Avaliação de competências técnicas', createdAt: '2026-06-30', updatedAt: '2026-08-18', evaluationReleased: false, scoresReleased: false, goal: 60, active: true },
  { id: 'ev-11', name: 'Avaliação semestral · Operações', createdAt: '2026-06-02', updatedAt: '2026-07-30', evaluationReleased: true, scoresReleased: true, goal: 75, active: true },
  { id: 'ev-12', name: 'Ciclo de desempenho 2025', createdAt: '2025-09-01', updatedAt: '2025-12-15', evaluationReleased: true, scoresReleased: true, goal: 75, active: false },
  /* Mesma avaliação da lista "Avaliação Formal" do gestor (mock do PDI, id 7650) ·
     o "Acompanhar" de lá abre esta dashboard. */
  { id: '7650', name: 'Avaliação de Desempenho Semestral 2026', createdAt: '2026-03-20', updatedAt: '2026-10-05', evaluationReleased: true, scoresReleased: false, goal: 75, active: true },
  { id: 'ev-13', name: 'Avaliação de experiência 45 dias', createdAt: '2025-05-12', updatedAt: '2025-07-02', evaluationReleased: true, scoresReleased: true, goal: 70, active: false },
];
