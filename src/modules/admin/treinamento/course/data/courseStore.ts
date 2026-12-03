/**
 * Store mock dos cursos (localStorage) · descarta no port. Cada gravação
 * também atualiza a entrada do curso no catálogo da Universidade, que é o que
 * a lista de Conteúdos do admin e o catálogo do colaborador leem.
 */
import { useSyncExternalStore } from 'react';
import { categories as catalogCategories } from '../../universidade/lib/studio/catalog';
import { deleteContent, getContents, saveContent } from '../../universidade/lib/studio/catalog-persistence';
import { setProgress as setCatalogProgress } from '../../universidade/lib/course-progress';
import { toCatalogContent } from '../rules/catalog';
import { progressPercent, EMPTY_PROGRESS } from '../rules/progress';
import type { Course, LearnerProgress } from '../types';
import { emptyCourse, newId, PROTOTYPE_COURSE_ID, SAMPLE_AUTHOR } from './seed';

/* v2 · o curso de exemplo passou a ser o onboarding do botão de estado. */
const COURSES_KEY = 'training-courses-v2';
const PROGRESS_KEY = 'training-course-progress-v2';
const CHANGE_EVENT = 'training-course-change';

const CATEGORY_NAME = new Map(catalogCategories.map((category) => [category.id, category.name]));

/** Nome da categoria · categoria criada no campo guarda o próprio nome como id. */
export function categoryLabel(id: string): string {
  return CATEGORY_NAME.get(id) ?? id;
}

export const CATEGORY_OPTIONS = catalogCategories.map((category) => ({ value: category.id, label: category.name }));

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function notify(): void {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function syncCatalog(course: Course): void {
  const existing = getContents().find((content) => content.id === course.id);
  saveContent(toCatalogContent(course, existing, categoryLabel), { prepend: true });
}

function writeCourses(courses: Course[]): void {
  localStorage.setItem(COURSES_KEY, JSON.stringify(courses));
}

/**
 * Primeiro acesso · grava o curso de exemplo e o registra no catálogo. Roda na
 * carga do módulo (fora de render), porque gravar no catálogo dispara o evento
 * que re-renderiza as telas da Universidade.
 */
function ensureSeed(): void {
  if (typeof window === 'undefined') return;
  try {
    if (localStorage.getItem(COURSES_KEY)) return;
    /* Limpa o que a v1 deixou no catálogo · o curso de exemplo antigo
       (`course-leadership-ai`) e os rascunhos cujo store não existe mais
       virariam linhas órfãs na lista de Conteúdos, sem status e sem editor.
       Todo conteúdo criado pelo editor tem id com prefixo `course-`. */
    for (const content of getContents()) {
      if (content.id.startsWith('course-')) deleteContent(content.id);
    }
    /* Começa no estado "vazio" do protótipo · o botão do header preenche. */
    const seeded = [emptyCourse(PROTOTYPE_COURSE_ID, SAMPLE_AUTHOR)];
    writeCourses(seeded);
    seeded.forEach(syncCatalog);
  } catch {
    /* storage indisponível · o editor abre vazio */
  }
}

export function getCourses(): Course[] {
  if (typeof window === 'undefined') return [];
  return readJson<Course[]>(COURSES_KEY, []);
}

/**
 * Curso autorado no editor · `null` quando o conteúdo é um item legado do
 * catálogo ou quando foi excluído da lista de Conteúdos.
 */
export function getCourse(id: string): Course | null {
  const course = getCourses().find((item) => item.id === id) ?? null;
  if (!course) return null;
  return getContents().some((content) => content.id === id) ? course : null;
}

export function saveCourse(course: Course): Course {
  const saved = { ...course, updatedAt: new Date().toISOString() };
  const all = getCourses();
  const index = all.findIndex((item) => item.id === course.id);
  if (index >= 0) all[index] = saved;
  else all.push(saved);
  writeCourses(all);
  syncCatalog(saved);
  notify();
  return saved;
}

export function createCourse(author: string): Course {
  return saveCourse(emptyCourse(newId('course'), author));
}

export function publishCourse(course: Course): Course {
  return saveCourse({ ...course, status: 'published', publishedAt: new Date().toISOString() });
}

/** Excluir na lista de Conteúdos tira o curso do catálogo e do store. */
export function deleteCourse(id: string): void {
  writeCourses(getCourses().filter((course) => course.id !== id));
  deleteContent(id);
  notify();
}

/* ── Progresso do colaborador ────────────────────────────────────────────── */

export function getLearnerProgress(courseId: string): LearnerProgress {
  if (typeof window === 'undefined') return EMPTY_PROGRESS;
  const all = readJson<Record<string, LearnerProgress>>(PROGRESS_KEY, {});
  return all[courseId] ?? EMPTY_PROGRESS;
}

export function saveLearnerProgress(course: Course, progress: LearnerProgress): void {
  const all = readJson<Record<string, LearnerProgress>>(PROGRESS_KEY, {});
  all[course.id] = progress;
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
  /* O card do catálogo e a fileira "Continue Aprendendo" leem o progresso global. */
  setCatalogProgress(course.id, progressPercent(course, progress));
  notify();
}

/* ── Reatividade ─────────────────────────────────────────────────────────── */

function subscribe(listener: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

function snapshot(): string {
  try {
    return `${localStorage.getItem(COURSES_KEY) ?? ''}\n${localStorage.getItem(PROGRESS_KEY) ?? ''}`;
  } catch {
    return '';
  }
}

/** Re-renderiza quem lê o store quando um curso ou progresso muda. */
export function useCourseStoreVersion(): string {
  return useSyncExternalStore(subscribe, snapshot, () => '');
}

/* ── Arquivos da sessão ─────────────────────────────────────────────────── */

/**
 * O protótipo não sobe arquivo pra servidor · o binário fica numa URL local
 * enquanto a aba estiver aberta, pra o visor de PDF mostrar o que foi enviado.
 */
const sessionFiles = new Map<string, string>();

export function registerSessionFile(file: File): { id: string; name: string; size: number } {
  const id = newId('file');
  sessionFiles.set(id, URL.createObjectURL(file));
  return { id, name: file.name, size: file.size };
}

export function sessionFileUrl(id: string | undefined): string | null {
  return id ? sessionFiles.get(id) ?? null : null;
}

ensureSeed();
