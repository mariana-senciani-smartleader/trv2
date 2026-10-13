import { NOMINATED_EVALUATED_COUNT } from './indications';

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
  /** Indicações recebidas no ciclo · `null` quando o ciclo não usa indicação. */
  nominations: number | null;
  /** Meta de nota do ciclo, em percentual (0 a 100). */
  goal: number;
  /** Ciclos encerrados saem do filtro "Ativas". */
  active: boolean;
}

/** Mock da lista · as 8 primeiras linhas reproduzem o print do Smartleader atual. */
export const EVALUATIONS: Evaluation[] = [
  /* Abre a Validação das Indicações (card 86ajjhzty) · o número é o de avaliados com indicação no mock. */
  { id: 'ev-00', name: 'Avaliação com Indicações', createdAt: '2026-10-09', updatedAt: '2026-10-09', evaluationReleased: true, scoresReleased: false, nominations: NOMINATED_EVALUATED_COUNT, goal: 75, active: true },
  { id: 'ev-00b', name: 'Teste Andressa - 08/10', createdAt: '2026-10-08', updatedAt: '2026-10-09', evaluationReleased: true, scoresReleased: false, nominations: null, goal: 75, active: true },
  { id: 'ev-01', name: 'tste', createdAt: '2026-10-07', updatedAt: '2026-10-08', evaluationReleased: true, scoresReleased: false, nominations: null, goal: 75, active: true },
  { id: 'ev-02', name: 'testd', createdAt: '2026-10-07', updatedAt: '2026-10-07', evaluationReleased: false, scoresReleased: false, nominations: null, goal: 100, active: true },
  { id: 'ev-03', name: 'testem', createdAt: '2026-10-07', updatedAt: '2026-10-07', evaluationReleased: false, scoresReleased: false, nominations: null, goal: 75, active: true },
  { id: 'ev-04', name: 'Com imagem', createdAt: '2026-10-06', updatedAt: '2026-10-06', evaluationReleased: true, scoresReleased: false, nominations: null, goal: 75, active: true },
  { id: 'ev-05', name: 'Avaliação Andressa', createdAt: '2026-09-15', updatedAt: '2026-10-06', evaluationReleased: true, scoresReleased: true, nominations: null, goal: 75, active: true },
  { id: 'ev-06', name: 'Avaliação anual de desempenho dos colaboradores', createdAt: '2026-09-02', updatedAt: '2026-10-01', evaluationReleased: false, scoresReleased: false, nominations: null, goal: 75, active: true },
  { id: 'ev-07', name: 'Avaliação de experiência 90 dias', createdAt: '2026-08-20', updatedAt: '2026-09-28', evaluationReleased: true, scoresReleased: false, nominations: 12, goal: 70, active: true },
  { id: 'ev-08', name: 'Ciclo de desempenho 2026 · Comercial', createdAt: '2026-08-04', updatedAt: '2026-09-22', evaluationReleased: true, scoresReleased: true, nominations: 34, goal: 80, active: true },
  { id: 'ev-09', name: 'Avaliação 180° lideranças', createdAt: '2026-07-14', updatedAt: '2026-09-10', evaluationReleased: true, scoresReleased: false, nominations: 8, goal: 75, active: true },
  { id: 'ev-10', name: 'Avaliação de competências técnicas', createdAt: '2026-06-30', updatedAt: '2026-08-18', evaluationReleased: false, scoresReleased: false, nominations: null, goal: 60, active: true },
  { id: 'ev-11', name: 'Avaliação semestral · Operações', createdAt: '2026-06-02', updatedAt: '2026-07-30', evaluationReleased: true, scoresReleased: true, nominations: 21, goal: 75, active: true },
  { id: 'ev-12', name: 'Ciclo de desempenho 2025', createdAt: '2025-09-01', updatedAt: '2025-12-15', evaluationReleased: true, scoresReleased: true, nominations: 46, goal: 75, active: false },
  /* Mesma avaliação da lista "Avaliação Formal" do gestor (mock do PDI, id 7650) ·
     o "Acompanhar" de lá abre esta dashboard. */
  { id: '7650', name: 'Avaliação de Desempenho Semestral 2026', createdAt: '2026-03-20', updatedAt: '2026-10-05', evaluationReleased: true, scoresReleased: false, nominations: null, goal: 75, active: true },
  { id: 'ev-13', name: 'Avaliação de experiência 45 dias', createdAt: '2025-05-12', updatedAt: '2025-07-02', evaluationReleased: true, scoresReleased: true, nominations: null, goal: 70, active: false },
];
