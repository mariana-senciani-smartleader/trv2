import type { Candidate } from './candidates';
import { TRACKING_STAGES, FINALIZADOS_TAB_ID } from './tracking-stages';

/* Evento do histórico de um candidato (tab Histórico do drawer · Figma 171-6102).
   Mock de sessão · determinístico por candidato. Cada evento é marcado com a
   etapa (`stageId`) pra alimentar o filtro "Tudo" (etapas da vaga). */
export interface CandidateHistoryEvent {
  id: string;
  /** Etapa em que o evento aconteceu (id de TRACKING_STAGES) · usado no filtro. */
  stageId: string;
  /** Quem realizou a ação. */
  actor: string;
  /** Texto da ação · ex: "aprovou entrada em Triagem". */
  action: string;
  /** ISO 'YYYY-MM-DD'. */
  date: string;
  /** Observação opcional (texto longo · expansível com "ver mais"). */
  note?: string;
}

const ACTORS = [
  'Super admin',
  'Josiah Rose',
  'Alana Rhye',
  'Marina Alves',
  'Tomás Lemos',
  'Rafaela Pinto',
];

const MEETINGS = [
  'Checar perfil',
  'Conhecendo candidato',
  'Entrevista técnica',
  'Alinhamento cultural',
  'Conversa com o time',
];

const NOTES = [
  'O candidato demonstrou um conhecimento técnico sólido e abrangente tanto em desenvolvimento front-end quanto back-end, destacando-se pela clareza ao explicar decisões de arquitetura e pela colaboração com o time durante o desafio prático.',
  'Boa comunicação e fit cultural evidente. Trouxe exemplos concretos de projetos anteriores e mostrou maturidade pra lidar com ambiguidade e prazos apertados ao longo da conversa.',
];

function hashSeed(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/* Quantas etapas o candidato percorreu · índice da etapa atual (finalizado = todas). */
function reachedStageIndex(c: Candidate): number {
  if (c.stageId === FINALIZADOS_TAB_ID) return TRACKING_STAGES.length - 1;
  const idx = TRACKING_STAGES.findIndex((s) => s.id === c.stageId);
  return idx < 0 ? 0 : idx;
}

/* Trilha de eventos da Triagem até a etapa atual · datas crescentes a partir da
   data de candidatura. A ordenação (recente/antigo) é responsabilidade da UI. */
export function buildCandidateHistory(c: Candidate): CandidateHistoryEvent[] {
  const rng = mulberry32(hashSeed(`${c.id}-hist`));
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rng() * arr.length)];

  const reached = reachedStageIndex(c);
  const events: CandidateHistoryEvent[] = [];
  let offset = 0;
  let seq = 0;

  for (let i = 0; i <= reached; i++) {
    const stage = TRACKING_STAGES[i];

    events.push({
      id: `${c.id}-hist-${seq++}`,
      stageId: stage.id,
      actor: pick(ACTORS),
      action: `aprovou entrada em ${stage.label}`,
      date: addDays(c.appliedAt, offset),
    });
    offset += 4 + Math.floor(rng() * 8);

    if (rng() < 0.7) {
      events.push({
        id: `${c.id}-hist-${seq++}`,
        stageId: stage.id,
        actor: pick(ACTORS),
        action: `marcou no calendário ${pick(MEETINGS)}`,
        date: addDays(c.appliedAt, offset),
        note: rng() < 0.35 ? pick(NOTES) : undefined,
      });
      offset += 3 + Math.floor(rng() * 6);
    }
  }

  return events;
}
