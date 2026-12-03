/**
 * Conquistas do curso · decide o que o colaborador desbloqueia quando o
 * progresso cruza um marco, e quantos pontos isso vale. TS puro, zero React
 * (invariante 17): é a regra que a implementação real copia, e é o mesmo
 * cálculo que vai alimentar a carteira do Marketplace.
 */
import type { Achievement, Course, LearnerProgress } from '../types';
import { progressPercent } from './progress';

/**
 * Marcos de quem não configurou nada na etapa de Gamificação do editor · todo
 * curso comemora a metade e a conclusão, senão a mecânica só existiria nos
 * cursos autorados à mão. Os ids saem do id do curso pra não colidirem entre
 * cursos do mesmo catálogo.
 */
export function defaultAchievements(courseId: string): Achievement[] {
  return [
    { id: `${courseId}-achievement-50`, name: 'Meio caminho andado', completionPct: 50, points: 50, badgeId: 'rocket' },
    { id: `${courseId}-achievement-100`, name: 'Curso concluído', completionPct: 100, points: 150, badgeId: 'trophy' },
  ];
}

/**
 * Marcos cruzados entre dois pontos do progresso, do menor pro maior.
 *
 * Compara percentual com percentual (e não "a atividade X fechou o marco"),
 * porque o marco é configurado em `%` no editor e uma atividade só pode
 * atravessar mais de um de uma vez · um curso de duas atividades vai de 0 a
 * 50 e de 50 a 100 num passo cada, mas um de duas com marcos a 30% e 50%
 * entrega os dois juntos.
 */
export function achievementsUnlocked(course: Course, before: LearnerProgress, after: LearnerProgress): Achievement[] {
  const from = progressPercent(course, before);
  const to = progressPercent(course, after);
  if (to <= from) return [];
  return course.achievements
    .filter((achievement) => achievement.completionPct > from && achievement.completionPct <= to)
    .sort((a, b) => a.completionPct - b.completionPct);
}

/** Pontos já somados neste curso · soma dos marcos que o progresso alcançou. */
export function pointsEarned(course: Course, progress: LearnerProgress): number {
  const percent = progressPercent(course, progress);
  return course.achievements
    .filter((achievement) => achievement.completionPct <= percent)
    .reduce((total, achievement) => total + achievement.points, 0);
}
