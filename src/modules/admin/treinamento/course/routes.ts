/**
 * Rotas do curso · o editor vive dentro do Admin Studio (`/studio/course/:id`),
 * servido pelo `StudioRouter` (splat `/studio/*`). A etapa aberta vai em
 * `?step=` (ids de `COURSE_STEPS`).
 */

/** Lista de Conteúdos da Universidade · de onde o editor abre e pra onde volta. */
export const CONTENTS_LIST_PATH = '/studio?tab=conteudos&sub=conteudos';

const COURSE_EDITOR_PATTERN = /^\/studio\/course\/([^/]+)\/?$/;

export function courseEditorPath(courseId: string): string {
  return `/studio/course/${encodeURIComponent(courseId)}`;
}

export function isCourseEditorPath(pathname: string): boolean {
  return COURSE_EDITOR_PATTERN.test(pathname);
}

export function courseIdFromPath(pathname: string): string | null {
  const match = pathname.match(COURSE_EDITOR_PATTERN);
  return match ? decodeURIComponent(match[1]) : null;
}
