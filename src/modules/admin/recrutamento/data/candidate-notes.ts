import type { Candidate } from './candidates';
import { TRACKING_STAGES, FINALIZADOS_TAB_ID } from './tracking-stages';

/* Anotação de um candidato (tab Anotações do drawer · Figma 171-7355 / modal
   180-25698). Mock de sessão · determinístico por candidato. `body` é HTML
   (formato do SiaTextEditor) · o excerpt do card é derivado sem tags. */
export interface CandidateNote {
  id: string;
  authorName: string;
  authorAvatarUrl?: string;
  authorColor?: string;
  /** Etapa em que a anotação foi feita (id de TRACKING_STAGES). */
  stageId: string;
  /** ISO 'YYYY-MM-DDTHH:MM'. */
  createdAt: string;
  /** ISO 'YYYY-MM-DDTHH:MM' · = createdAt quando nunca editada. */
  updatedAt: string;
  /** Conteúdo em HTML. */
  body: string;
}

const AUTHORS = [
  { name: 'Eduard Franz', color: '#7F56D9' },
  { name: 'Marina Lopes', color: '#1570EF' },
  { name: 'Carlos Mendes', color: '#EF6820' },
  { name: 'Ana Beatriz', color: '#039855' },
  { name: 'Rafael Souza', color: '#EE46BC' },
];

const NOTE_BODIES = [
  '<p>O candidato demonstrou um conhecimento técnico sólido e abrangente tanto em desenvolvimento front-end quanto back-end, destacando-se pela capacidade de resolver problemas complexos e pela habilidade em trabalhar em equipe. Sua experiência com diversas linguagens de programação e frameworks modernos o torna um ativo valioso para qualquer projeto.</p>',
  '<p>Apresentou uma abordagem criativa para resolução de problemas e mostrou excelente capacidade de comunicação em equipe.</p>',
  '<p>Demonstrou experiência prática com ferramentas de design UX/UI e conhecimento avançado em metodologias ágeis.</p>',
  '<p>Boa bagagem técnica, porém precisamos avaliar melhor o fit cultural na próxima etapa. Trazer perguntas sobre trabalho em time distribuído.</p>',
  '<p>Portfólio consistente e bem articulado. Destacou projetos de discovery e pesquisa com usuários que conversam com o desafio da vaga.</p>',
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

function reachedStageIndex(c: Candidate): number {
  if (c.stageId === FINALIZADOS_TAB_ID) return TRACKING_STAGES.length - 1;
  const idx = TRACKING_STAGES.findIndex((s) => s.id === c.stageId);
  return idx < 0 ? 0 : idx;
}

/* Datetime determinístico a partir da data de candidatura + offset de dias/horas. */
function dateTimeFromOffset(baseIso: string, dayOffset: number, hour: number, minute: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + dayOffset);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  const mi = String(minute).padStart(2, '0');
  return `${yy}-${mm}-${dd}T${hh}:${mi}`;
}

const MESES_PT = [
  'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
  'jul', 'ago', 'set', 'out', 'nov', 'dez',
];

/* "2026-06-14T15:36" → "14 jun 2026 às 15:36" (formato do Figma). */
export function formatNoteDateTime(iso: string): string {
  const [date, time] = iso.split('T');
  const [y, m, d] = date.split('-').map(Number);
  return `${d} ${MESES_PT[(m - 1) % 12]} ${y} às ${time}`;
}

/* Texto plano (sem tags) pro excerpt do card. */
export function noteExcerpt(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

let addSeq = 0;
export function makeNoteId(): string {
  addSeq += 1;
  return `note-new-${addSeq}`;
}

/* Gera 3-5 anotações distribuídas pelas etapas percorridas · determinístico por
   candidato. Algumas marcadas como editadas (updatedAt > createdAt). */
export function buildCandidateNotes(c: Candidate): CandidateNote[] {
  const rng = mulberry32(hashSeed(`${c.id}-notes`));
  const reached = reachedStageIndex(c);
  const count = 3 + Math.floor(rng() * 3); // 3..5
  const notes: CandidateNote[] = [];

  for (let i = 0; i < count; i++) {
    const author = AUTHORS[Math.floor(rng() * AUTHORS.length)];
    const stageId = TRACKING_STAGES[Math.floor(rng() * (reached + 1))].id;
    const dayOffset = 2 + i * (3 + Math.floor(rng() * 5));
    const hour = 9 + Math.floor(rng() * 9);
    const minute = Math.floor(rng() * 60);
    const createdAt = dateTimeFromOffset(c.appliedAt, dayOffset, hour, minute);
    const edited = rng() < 0.35;
    const updatedAt = edited
      ? dateTimeFromOffset(c.appliedAt, dayOffset + 1, (hour + 2) % 24, minute)
      : createdAt;
    notes.push({
      id: `${c.id}-note-${i}`,
      authorName: author.name,
      authorColor: author.color,
      authorAvatarUrl: `https://i.pravatar.cc/80?img=${(hashSeed(author.name) % 70) + 1}`,
      stageId,
      createdAt,
      updatedAt,
      body: NOTE_BODIES[Math.floor(rng() * NOTE_BODIES.length)],
    });
  }

  // mais recentes primeiro (por updatedAt)
  return notes.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
