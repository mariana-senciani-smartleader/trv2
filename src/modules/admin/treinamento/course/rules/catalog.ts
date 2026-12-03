/**
 * Curso → conteúdo do catálogo da Universidade. O catálogo (`Content`) é a
 * fonte da lista de Conteúdos do admin e das fileiras do colaborador; o curso
 * escreve nele a cada salvamento, então os dois lados leem a mesma entrada.
 * TS puro.
 */
import type { Episode } from '../../universidade/lib/content-data';
import type { Content } from '../../universidade/lib/studio/catalog';
import type { UniversityCategory } from '../../universidade/lib/studio/university-categories';
import type { ConteudoKind } from '../../universidade/lib/studio/studio-conteudos-data';
import type { ActivityType, Course } from '../types';
import { ACTIVITY_TYPES, countActivities, courseDurationSeconds, courseTitleOrDefault, isVisibleToLearners } from './course';
import { catalogDurationLabel, parseDuration } from './duration';
import { flattenActivities } from './progress';

/** Formato que a lista de Conteúdos mostra como "tipo" do conteúdo. */
const KIND_BY_ACTIVITY: Record<ActivityType, ConteudoKind> = {
  scorm: 'scorm',
  pdf: 'pdf',
  video: 'video',
  embed: 'video',
  audio: 'video',
  link: 'article',
  quiz: 'article',
  presential: 'article',
};

function primaryKind(course: Course): ConteudoKind {
  const first = flattenActivities(course)[0];
  return first ? KIND_BY_ACTIVITY[first.activity.type] : 'scorm';
}

/** Atividades viram "episódios" · é o que os cards e o detalhe legado contam. */
function toEpisodes(course: Course): Episode[] {
  return flattenActivities(course).map(({ activity, index }) => ({
    number: index + 1,
    title: activity.title,
    duration: `${Math.round((parseDuration(activity.duration) ?? 0) / 60)}m`,
    description: ACTIVITY_TYPES[activity.type].label,
    thumbnail: course.cover?.url ?? '',
    learningSummary: [],
  }));
}

/**
 * Categorias salvas pelo admin guardam a lista de conteúdos do momento em que
 * foram salvas · um curso publicado depois entra na fileira pela categoria
 * que ele carrega, sem precisar salvar as categorias de novo.
 */
export function withCategoryMembers(categories: UniversityCategory[], contents: Content[]): UniversityCategory[] {
  return categories.map((category) =>
    category.automatic
      ? category
      : {
          ...category,
          contentIds: [
            ...new Set([
              ...contents.filter((content) => content.categoryIds.includes(category.id)).map((content) => content.id),
              ...category.contentIds,
            ]),
          ],
        },
  );
}

export function toCatalogContent(course: Course, existing: Content | undefined, categoryLabel: (id: string) => string): Content {
  const activities = countActivities(course);
  const cover = course.cover?.url ?? '';
  return {
    match: 90,
    year: new Date(course.createdAt).getFullYear(),
    rating: 'L',
    performanceStats: [],
    enrolled: 0,
    contentUrl: '',
    ...existing,
    id: course.id,
    title: courseTitleOrDefault(course),
    subtitle: `${course.modules.length} ${course.modules.length === 1 ? 'módulo' : 'módulos'} · ${activities} ${activities === 1 ? 'atividade' : 'atividades'}`,
    description: course.description,
    thumbnail: cover,
    heroImage: cover,
    seasons: course.modules.length,
    tags: course.categoryIds.map(categoryLabel),
    genres: course.categoryIds.map(categoryLabel),
    cast: course.facilitators.map((facilitator) => facilitator.name),
    episodes: toEpisodes(course),
    learningOutcomes: course.learningOutcomes.filter((item) => item.trim()),
    categoryIds: course.categoryIds,
    type: 'curso',
    contentKind: primaryKind(course),
    duration: catalogDurationLabel(courseDurationSeconds(course)),
    visible: isVisibleToLearners(course),
  };
}
