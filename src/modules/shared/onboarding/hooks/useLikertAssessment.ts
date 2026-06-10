import { useState, useCallback, useMemo } from 'react';

export interface LikertQuestion {
  id: string;
  prompt: string;
  reverse?: boolean;
}

export type LikertScale = 1 | 2 | 3 | 4 | 5;

export const LIKERT_LABELS: Record<LikertScale, string> = {
  1: 'Discordo totalmente',
  2: 'Discordo',
  3: 'Neutro',
  4: 'Concordo',
  5: 'Concordo totalmente',
};

interface UseLikertAssessmentResult {
  answers: Record<string, LikertScale>;
  setAnswer: (id: string, value: LikertScale) => void;
  allAnswered: boolean;
  answeredCount: number;
}

export function useLikertAssessment(
  questions: LikertQuestion[],
  initial: Record<string, LikertScale> = {},
): UseLikertAssessmentResult {
  const [answers, setAnswers] = useState<Record<string, LikertScale>>(initial);

  const setAnswer = useCallback((id: string, value: LikertScale) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }, []);

  const answeredCount = useMemo(
    () => questions.filter((q) => answers[q.id] !== undefined).length,
    [questions, answers],
  );

  const allAnswered = answeredCount === questions.length;

  return { answers, setAnswer, allAnswered, answeredCount };
}

/* Reverse-scored item · inverte 1↔5, 2↔4, 3 fica igual. */
export function reverseScore(value: LikertScale): LikertScale {
  return (6 - value) as LikertScale;
}
