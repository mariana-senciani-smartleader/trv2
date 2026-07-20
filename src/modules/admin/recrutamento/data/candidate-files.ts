import type { Candidate } from './candidates';
import { formatNoteDateTime } from './candidate-notes';

/* Arquivo de um candidato (tab Arquivos do drawer · Figma 171-8098). Mock de
   sessão · determinístico por candidato. O tipo/cor do badge é derivado da
   extensão do `name` pelo FileBadge do @smartleader/ui. */
export interface CandidateFile {
  id: string;
  name: string;
  sizeBytes: number;
  /** ISO 'YYYY-MM-DDTHH:MM' · último acesso. */
  lastAccess: string;
  /** True enquanto a linha está "enviando" · dirige a animação de carregamento
      na tabela após o upload pelo modal. Vira false quando assenta. */
  uploading?: boolean;
}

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

function slugName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function dateTimeFromOffset(baseIso: string, dayOffset: number, hour: number, minute: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + dayOffset);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}T${p(hour)}:${p(minute)}`;
}

const KB = 1024;
const MB = 1024 * 1024;

/* "307200" → "300KB" · ">=1MB" → "1.3MB" (formato do Figma · sem espaço). */
export function formatFileSize(bytes: number): string {
  if (bytes < KB) return `${bytes}B`;
  if (bytes < MB) return `${Math.round(bytes / KB)}KB`;
  return `${(bytes / MB).toFixed(1)}MB`;
}

export { formatNoteDateTime as formatFileDateTime };

let addSeq = 0;
export function makeFileId(): string {
  addSeq += 1;
  return `file-new-${addSeq}`;
}

/* Gera 3-5 arquivos determinísticos por candidato. */
export function buildCandidateFiles(c: Candidate): CandidateFile[] {
  const rng = mulberry32(hashSeed(`${c.id}-files`));
  const slug = slugName(c.name);
  const pool: Array<{ name: string; bytes: number }> = [
    { name: `${slug}_cv.pdf`, bytes: 300 * KB },
    { name: 'carta_apresentacao.docx', bytes: 150 * KB },
    { name: 'video_apresentacao.mp4', bytes: Math.round(1.3 * MB) },
    { name: `portfolio_${slug}.pdf`, bytes: 820 * KB },
    { name: 'certificados.pdf', bytes: 460 * KB },
    { name: 'case_estudo_ux_research.pptx', bytes: Math.round(4.2 * MB) },
  ];

  const count = 3 + Math.floor(rng() * 3); // 3..5
  const files: CandidateFile[] = [];
  for (let i = 0; i < count; i++) {
    const t = pool[i % pool.length];
    files.push({
      id: `${c.id}-file-${i}`,
      name: t.name,
      sizeBytes: t.bytes,
      lastAccess: dateTimeFromOffset(c.appliedAt, Math.floor(rng() * 30), 9 + Math.floor(rng() * 9), Math.floor(rng() * 60)),
    });
  }
  return files;
}
