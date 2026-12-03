import { useCallback, useEffect, useRef, useState } from 'react';
import { getCourse, publishCourse, saveCourse } from '../data/courseStore';
import type { Course } from '../types';

export type CourseEdit = (update: (course: Course) => Course) => void;

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/** Atraso do salvamento automático · agrupa a digitação num único salvamento. */
const AUTOSAVE_DELAY = 600;

export interface CourseEditor {
  course: Course | null;
  edit: CourseEdit;
  saveState: SaveState;
  savedAt: Date | null;
  retrySave: () => void;
  publish: () => Course | null;
}

/**
 * Estado do editor · edita uma cópia local e grava sozinho (o SML já salva
 * automaticamente e mostra "Salvo em …" no editor). Publicar grava na hora.
 */
export function useCourseEditor(courseId: string): CourseEditor {
  const [course, setCourse] = useState<Course | null>(() => getCourse(courseId));
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [savedAt, setSavedAt] = useState<Date | null>(() => {
    const stored = getCourse(courseId);
    return stored ? new Date(stored.updatedAt) : null;
  });
  const pendingRef = useRef<Course | null>(null);
  const timerRef = useRef<number | null>(null);

  const flush = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const pending = pendingRef.current;
    if (!pending) return null;
    try {
      const saved = saveCourse(pending);
      pendingRef.current = null;
      setSaveState('saved');
      setSavedAt(new Date(saved.updatedAt));
      return saved;
    } catch {
      /* localStorage cheio (ex.: capa muito grande) · a edição segue na tela */
      setSaveState('error');
      return null;
    }
  }, []);

  const edit = useCallback<CourseEdit>(
    (update) => {
      setCourse((current) => {
        if (!current) return current;
        const next = update(current);
        pendingRef.current = next;
        return next;
      });
      setSaveState('saving');
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(flush, AUTOSAVE_DELAY);
    },
    [flush],
  );

  /* Sair do editor no meio da digitação não perde a última alteração. */
  useEffect(() => () => void flush(), [flush]);

  const publish = useCallback(() => {
    flush();
    const latest = getCourse(courseId);
    if (!latest) return null;
    try {
      const published = publishCourse(latest);
      setCourse(published);
      setSaveState('saved');
      setSavedAt(new Date(published.updatedAt));
      return published;
    } catch {
      setSaveState('error');
      return null;
    }
  }, [courseId, flush]);

  return { course, edit, saveState, savedAt, retrySave: () => void flush(), publish };
}
