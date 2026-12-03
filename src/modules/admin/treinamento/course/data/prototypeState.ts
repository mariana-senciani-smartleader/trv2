/**
 * Estado do protótipo · alternado pelo botão ao lado do sininho no header.
 *
 * - Admin: `empty` (curso recém-criado) ou `filled` (todos os campos do curso
 *   de onboarding preenchidos). Fica em rascunho · publicar põe no catálogo.
 * - Colaborador: `empty` (ainda não respondeu nada) ou `filled` (todas as
 *   atividades concluídas e quizzes respondidos).
 *
 * `revision` sobe a cada troca · editor e player usam como `key` pra remontar
 * com os dados novos. Mock de protótipo, descarta no port.
 */
import { useMemo, useSyncExternalStore } from 'react';
import { gradeQuiz } from '../rules/quiz';
import { EMPTY_PROGRESS, flattenActivities } from '../rules/progress';
import type { Course, LearnerProgress } from '../types';
import { getCourse, saveCourse, saveLearnerProgress } from './courseStore';
import { getInternalFacilitators } from './options';
import { emptyCourse, filledCourse, PROTOTYPE_COURSE_ID, SAMPLE_AUTHOR } from './seed';

export type PrototypeFill = 'empty' | 'filled';

export interface PrototypeState {
  admin: PrototypeFill;
  learner: PrototypeFill;
  revision: number;
}

const KEY = 'training-prototype-v1';
const EVENT = 'training-prototype-change';
const DEFAULT_STATE: PrototypeState = { admin: 'empty', learner: 'empty', revision: 0 };

function parse(raw: string | null): PrototypeState {
  if (!raw) return DEFAULT_STATE;
  try {
    return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<PrototypeState>) };
  } catch {
    return DEFAULT_STATE;
  }
}

function snapshot(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function write(next: PrototypeState): void {
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(listener: () => void): () => void {
  window.addEventListener(EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

export function getPrototypeState(): PrototypeState {
  return parse(snapshot());
}

export function usePrototypeState(): PrototypeState {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => parse(raw), [raw]);
}

/** Tudo concluído, com cada quiz respondido certo · é o "já respondeu". */
function answeredProgress(course: Course): LearnerProgress {
  const flat = flattenActivities(course);
  const quizAttempts: LearnerProgress['quizAttempts'] = {};
  for (const { activity } of flat) {
    if (activity.type !== 'quiz' || !activity.quiz) continue;
    const answers = activity.quiz.questions.map((item) =>
      item.options.filter((option) => option.correct).map((option) => option.id),
    );
    quizAttempts[activity.id] = [gradeQuiz(activity.quiz, answers)];
  }
  return { completedActivityIds: flat.map((item) => item.activity.id), quizAttempts };
}

/**
 * Troca o curso do protótipo entre vazio e preenchido. O progresso do
 * colaborador volta pra "não respondeu", porque o curso mudou.
 */
export function setAdminFill(fill: PrototypeFill): Course {
  const course =
    fill === 'filled' ? filledCourse(getInternalFacilitators().slice(0, 2)) : emptyCourse(PROTOTYPE_COURSE_ID, SAMPLE_AUTHOR);
  const saved = saveCourse(course);
  saveLearnerProgress(saved, EMPTY_PROGRESS);
  const current = getPrototypeState();
  write({ admin: fill, learner: 'empty', revision: current.revision + 1 });
  return saved;
}

/** Marca o curso do protótipo como não respondido ou todo respondido. */
export function setLearnerFill(fill: PrototypeFill): void {
  const course = getCourse(PROTOTYPE_COURSE_ID);
  if (course) saveLearnerProgress(course, fill === 'filled' ? answeredProgress(course) : EMPTY_PROGRESS);
  const current = getPrototypeState();
  write({ ...current, learner: fill, revision: current.revision + 1 });
}
