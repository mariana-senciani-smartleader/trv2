import type { Job } from './types';
import type { CandidateType } from './candidate-detail';
import { FINALIZADOS_TAB_ID, APROVADOS_COLUMN_ID } from './tracking-stages';

/* Modelo de candidato da tela "Acompanhar vaga" (Figma 148-21315). Primeira
   tela de candidatos do módulo · mock de sessão (não persiste, não altera o
   `applicants` da listagem). Numa fase futura vira fetch real. */
export type CandidateOutcome = 'aprovado' | 'desqualificado';

export interface Candidate {
  id: string;
  name: string;
  email: string;
  /** Foto · ausente → cai no fallback de iniciais do Avatar. */
  avatarUrl?: string;
  /** Cor de fundo do fallback de iniciais. */
  avatarColor?: string;
  /** ISO 'YYYY-MM-DD'. */
  appliedAt: string;
  /** Compatibilidade 0-100. */
  compatibility: number;
  /** Etapa atual (id de TRACKING_STAGES) · irrelevante quando há `outcome`. */
  stageId: string;
  /** Definido quando finalizado · entra na aba "Finalizados". */
  outcome?: CandidateOutcome;
  /** Veio por indicação · mostra a tag "Indicação" no card do kanban. */
  referral?: boolean;
  /** Favoritado · estrela preenchida no card do kanban. */
  favorite?: boolean;
  /** Vínculo com a empresa · 'externo' (de fora) ou 'interno'. Tag na tabela. */
  type: CandidateType;
}

/* Coluna do kanban do candidato · 'aprovados' se aprovado, null se
   desqualificado (sai do board), senão a etapa atual. */
export function candidateColumnId(c: Candidate): string | null {
  if (c.outcome === 'aprovado') return APROVADOS_COLUMN_ID;
  if (c.outcome === 'desqualificado') return null;
  return c.stageId;
}

/* ── Cor do badge de compatibilidade ──────────────────────────────────────
   Faixas derivadas do Figma 148-21315 (verdes 96/92/88/85/78/67 · amarelo 50
   · vermelhos 42/38). */
export function compatibilityColor(n: number): 'success' | 'warning' | 'error' {
  if (n >= 60) return 'success';
  if (n >= 45) return 'warning';
  return 'error';
}

const MESES_PT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

/* "2026-03-07" → "7 Mar, 2026" (formato do Figma). */
export function formatCandidateDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MESES_PT[(m - 1) % 12]}, ${y}`;
}

/* ── Geração determinística ────────────────────────────────────────────────
   PRNG seedado por job.id (mulberry32 + hash) · contagens estáveis na sessão,
   sem Math.random. */
function hashSeed(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

/* Vínculo determinístico por id · ~1 em 4 é interno. Fonte única usada pela tabela,
   kanban e pelo builder do detail (buildCandidateDetail) · valores sempre batem. */
export function typeForId(id: string): CandidateType {
  return hashSeed(id) % 4 === 0 ? 'interno' : 'externo';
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

/* Primeiros candidatos reusam os nomes do Figma · a página 1 de "Triagem"
   bate com o design. Restante é composto dos pools abaixo. */
const FIGMA_NAMES = [
  'Bruno Delorence', "Liam O'Connor", 'Nina Patel', 'Victor Huang', 'Jamal Thompson',
  'Sophia Rossi', 'Elena Cortés', 'Aisha Mbaye', 'Phoenix Baker', 'Mateo Fernandez',
];

const FIRST_NAMES = [
  'Lucas', 'Mariana', 'Rafael', 'Camila', 'Thiago', 'Beatriz', 'Gabriel', 'Larissa',
  'André', 'Patrícia', 'Daniel', 'Fernanda', 'Pedro', 'Letícia', 'Henrique', 'Renata',
  'Vinícius', 'Joana', 'Carlos', 'Olivia', 'Noah', 'Yara', 'Diego', 'Helena',
  'Otávio', 'Clara', 'Ravi', 'Sofia', 'Igor', 'Bianca', 'Murilo', 'Alice',
];

const LAST_NAMES = [
  'Silva', 'Costa', 'Souza', 'Oliveira', 'Santos', 'Pereira', 'Lima', 'Carvalho',
  'Ribeiro', 'Almeida', 'Mendes', 'Rocha', 'Barros', 'Nunes', 'Cardoso', 'Martins',
  'Gomes', 'Fernandes', 'Araújo', 'Castro', 'Moreira', 'Pinto', 'Cunha', 'Teixeira',
  'Monteiro', 'Freitas', 'Dias', 'Ramos', 'Azevedo', 'Correia', 'Tavares', 'Vieira',
];

const AVATAR_COLORS = [
  '#7F56D9', '#1570EF', '#EF6820', '#039855', '#F79009', '#D92D20',
  '#0BA5EC', '#15B79E', '#EE46BC', '#6938EF',
];

/* Foto determinística · pravatar serve ~70 retratos (img=1..70). Falha de rede
   ou ambiente offline cai no fallback de iniciais do Avatar (sml-ui). */
function avatarUrlFor(i: number): string {
  return `https://i.pravatar.cc/120?img=${(i % 70) + 1}`;
}

function composeName(i: number): string {
  const first = FIRST_NAMES[i % FIRST_NAMES.length];
  const last = LAST_NAMES[(Math.floor(i / FIRST_NAMES.length) + i * 7) % LAST_NAMES.length];
  return `${first} ${last}`;
}

function slugEmail(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '') // remove acentos (combining marks · pós-NFD)
    .replace(/'/g, '') // remove apostrofo reto
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
}

/* Base determinística pras datas de candidatura (Mar/2026 · igual ao Figma). */
function isoFromOffset(offset: number): string {
  const base = new Date(2026, 2, 1); // 1 de março de 2026
  base.setDate(base.getDate() + offset);
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/* Pesos do funil · early-heavy (somam 1). O último bucket é "Finalizados". */
const BUCKET_WEIGHTS: Array<[string, number]> = [
  ['triagem', 0.34],
  ['bate-papo-inicial', 0.22],
  ['fit-cultural', 0.12],
  ['entrevista-time', 0.09],
  ['fit-tecnico', 0.07],
  ['oferta-final', 0.06],
  [FINALIZADOS_TAB_ID, 0.1],
];

/* Gera exatamente `job.applicants` candidatos distribuídos pelas 6 etapas +
   finalizados (mix aprovado/desqualificado). Determinístico por job.id. */
export function buildCandidatesForJob(job: Job): Candidate[] {
  const total = job.applicants;
  if (total <= 0) return [];

  const rng = mulberry32(hashSeed(job.id));

  const counts = BUCKET_WEIGHTS.map(([, w]) => Math.floor(w * total));
  const assigned = counts.reduce((sum, n) => sum + n, 0);
  counts[0] += total - assigned; // sobra vai pra Triagem · soma = total

  const candidates: Candidate[] = [];
  let i = 0;
  BUCKET_WEIGHTS.forEach(([bucket], bi) => {
    for (let k = 0; k < counts[bi]; k++, i += 1) {
      const isFinalized = bucket === FINALIZADOS_TAB_ID;
      const name = i < FIGMA_NAMES.length ? FIGMA_NAMES[i] : composeName(i);
      const outcome: CandidateOutcome | undefined = isFinalized
        ? rng() < 0.45
          ? 'aprovado'
          : 'desqualificado'
        : undefined;
      const compatibility = 35 + Math.floor(rng() * 64); // 35..98
      const dayOffset = Math.floor(rng() * 40); // 0..39
      const referral = rng() < 0.18;
      const favorite = rng() < 0.15;
      const candId = `${job.id}-cand-${String(i + 1).padStart(3, '0')}`;
      candidates.push({
        id: candId,
        name,
        email: `${slugEmail(name)}@mail.com`,
        avatarUrl: avatarUrlFor(i),
        avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
        appliedAt: isoFromOffset(dayOffset),
        compatibility,
        stageId: isFinalized ? FINALIZADOS_TAB_ID : bucket,
        outcome,
        referral,
        favorite,
        type: typeForId(candId),
      });
    }
  });

  return candidates;
}
