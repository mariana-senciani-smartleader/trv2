/**
 * Correção do quiz · reproduz o scoring do SML em produção (mapeamento de
 * 29/11/2026): nota de 0 a 100 pela proporção de acertos, meta = nota mínima
 * × 10, tentativas limitadas. TS puro · o backend reimplementa a mesma conta.
 */
import type { QuizAttempt, QuizQuestion, QuizSettings } from '../types';

/** Resposta única acerta com a alternativa certa; múltipla, com o conjunto exato. */
export function isAnswerCorrect(question: QuizQuestion, chosenIds: string[]): boolean {
  const correctIds = question.options.filter((option) => option.correct).map((option) => option.id);
  if (!chosenIds.length || chosenIds.length !== correctIds.length) return false;
  return correctIds.every((id) => chosenIds.includes(id));
}

export function canSubmitAnswer(chosenIds: string[]): boolean {
  return chosenIds.length > 0;
}

/** Meta exibida ao colaborador (nota mínima 6 → meta 60). */
export function quizTarget(minScore: number): number {
  return Math.round(Math.min(10, Math.max(0, minScore)) * 10);
}

export function quizScore(correct: number, total: number): number {
  return total ? Math.round((correct / total) * 100) : 0;
}

export function gradeQuiz(quiz: QuizSettings, answers: string[][]): QuizAttempt {
  const correct = quiz.questions.filter((question, index) => isAnswerCorrect(question, answers[index] ?? [])).length;
  const score = quizScore(correct, quiz.questions.length);
  return { correct, total: quiz.questions.length, score, passed: score >= quizTarget(quiz.minScore), answers };
}

export function attemptsUsed(attempts: QuizAttempt[] | undefined): number {
  return attempts?.length ?? 0;
}

export function canRetry(quiz: QuizSettings, attempts: QuizAttempt[] | undefined): boolean {
  return attemptsUsed(attempts) < Math.max(1, quiz.maxAttempts);
}

/** Uma questão sem alternativa marcada como certa não tem como ser corrigida. */
export function questionHasAnswerKey(question: QuizQuestion): boolean {
  return question.options.some((option) => option.correct);
}

/**
 * Ordem das alternativas na tela · "Respostas aleatórias" embaralha de forma
 * estável por questão (a mesma tentativa não muda de ordem a cada clique).
 */
export function orderOptions(question: QuizQuestion, shuffle: boolean, seed: number): QuizQuestion['options'] {
  if (!shuffle) return question.options;
  const weight = (id: string) =>
    [...`${id}:${seed}`].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) % 1_000_003, 7);
  return [...question.options].sort((a, b) => weight(a.id) - weight(b.id));
}
