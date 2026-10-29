import type { MassEvaluation } from '../types';
import { answersOf, buildSteps, evaluatedIdsOf, pendingCompetenceCount } from './answering';
import type { Score } from './scoring';

/* Decisões de acesso e de CTA · TS puro (invariante 17). */

export type EvaluatorAction = 'start' | 'continue' | 'track' | 'blocked';

/** Botão da lista do avaliador · mesma regra do `BulkEvaluationUserList`. */
export function evaluatorAction(evaluation: MassEvaluation, evaluatorId: string): EvaluatorAction {
  const answers = answersOf(evaluation, evaluatorId);
  if (answers.finishedAt) return 'track';
  if (evaluation.status !== 'released') return 'blocked';
  const order = evaluatedIdsOf(evaluation, evaluatorId);
  const total = new Set(buildSteps(evaluation).map((s) => s.competence.id)).size;
  return pendingCompetenceCount(evaluation, answers, order) === total ? 'start' : 'continue';
}

export type TrackingSection = 'dashboard' | 'reports' | 'evaluated' | 'evaluators' | 'competences';

/** Abas do acompanhamento por perfil · Dashboard e Relatórios para admin e líder; Competências para admin ou líder com alguma visibilidade liberada. */
export function trackingSections(manager: boolean, isLeader: boolean, evaluation: MassEvaluation): TrackingSection[] {
  const v = evaluation.visibility;
  const leaderSeesCompetences =
    isLeader && (v.leaderCanViewSelf || v.leaderCanViewAllEmployeeEvaluations || v.leaderCanViewHierarchy);
  const all: TrackingSection[] = ['dashboard', 'reports', 'evaluated', 'evaluators', 'competences'];
  return all.filter((id) => {
    if (id === 'dashboard' || id === 'reports') return manager || isLeader;
    if (id === 'competences') return manager || leaderSeesCompetences;
    return true;
  });
}

/** Nota Final colorida pela meta · produção: `final_percentage >= goal`. */
export function reachedGoal(evaluation: MassEvaluation, score: Score | null): boolean | null {
  if (!score) return null;
  return score.percentage >= evaluation.goal;
}
