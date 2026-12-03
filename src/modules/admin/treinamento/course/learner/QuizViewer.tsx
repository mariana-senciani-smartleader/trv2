import { useState } from 'react';
import { Button, Icon } from '@smartleader/ui';
import {
  attemptsUsed,
  canRetry,
  canSubmitAnswer,
  gradeQuiz,
  isAnswerCorrect,
  orderOptions,
  quizTarget,
} from '../rules/quiz';
import type { Activity, QuizAttempt } from '../types';
import styles from './CourseLearner.module.css';

export interface QuizViewerProps {
  activity: Activity;
  attempts: QuizAttempt[];
  onFinish: (attempt: QuizAttempt) => void;
  onNext: () => void;
  nextLabel: string;
}

type Phase = 'answering' | 'result' | 'review';

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * Quiz respondível · questão a questão, feedback de certo/errado (quando o
 * gabarito está ligado) e resultado com Corretas, Incorretas, Nota/Meta e
 * Tentativa, como o SML mostra hoje.
 */
export function QuizViewer({ activity, attempts, onFinish, onNext, nextLabel }: QuizViewerProps) {
  const quiz = activity.quiz;
  const lastAttempt = attempts[attempts.length - 1];
  const [phase, setPhase] = useState<Phase>(lastAttempt ? 'result' : 'answering');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [chosen, setChosen] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [answers, setAnswers] = useState<string[][]>([]);

  if (!quiz || quiz.questions.length === 0) {
    return <p className={styles.hint}>Este quiz ainda não tem questões.</p>;
  }

  const target = quizTarget(quiz.minScore);
  const question = quiz.questions[questionIndex];
  const isLast = questionIndex === quiz.questions.length - 1;
  const attemptNumber = attemptsUsed(attempts) + (phase === 'answering' ? 1 : 0);
  const options = orderOptions(question, quiz.shuffleAnswers, attemptNumber);
  const correct = isAnswerCorrect(question, chosen);

  const toggleOption = (optionId: string) => {
    if (answered) return;
    setChosen((current) =>
      question.kind === 'single'
        ? [optionId]
        : current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId],
    );
  };

  const advance = () => {
    const nextAnswers = [...answers, chosen];
    if (isLast) {
      onFinish(gradeQuiz(quiz, nextAnswers));
      setPhase('result');
      return;
    }
    setAnswers(nextAnswers);
    setQuestionIndex((index) => index + 1);
    setChosen([]);
    setAnswered(false);
  };

  const restart = () => {
    setPhase('answering');
    setQuestionIndex(0);
    setChosen([]);
    setAnswered(false);
    setAnswers([]);
  };

  if (phase !== 'answering' && lastAttempt) {
    if (phase === 'review') {
      return (
        <div className={styles.viewer}>
          <ol className={styles.review}>
            {quiz.questions.map((item, index) => {
              const picked = lastAttempt.answers[index] ?? [];
              const right = isAnswerCorrect(item, picked);
              return (
                <li key={item.id} className={styles.reviewItem}>
                  <p className={styles.reviewPrompt}>
                    {index + 1}. {item.prompt}
                  </p>
                  <p className={styles.reviewAnswer} data-state={right ? 'correct' : 'wrong'}>
                    <Icon name={right ? 'check-circle' : 'x-close'} size={16} />
                    Sua resposta: {item.options.filter((option) => picked.includes(option.id)).map((option) => option.text).join(', ') || 'sem resposta'}
                  </p>
                  {!right && quiz.showAnswerKey && (
                    <p className={styles.reviewKey}>
                      Correta: {item.options.filter((option) => option.correct).map((option) => option.text).join(', ')}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
          <div className={styles.viewerActions}>
            <Button variant="secondary" onClick={() => setPhase('result')}>
              Voltar ao resultado
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className={styles.viewer}>
        <div className={styles.result} data-passed={lastAttempt.passed}>
          <span className={styles.resultIcon} aria-hidden="true">
            <Icon name={lastAttempt.passed ? 'trophy-01' : 'alert-circle'} size={28} />
          </span>
          <p className={styles.resultTitle}>
            {lastAttempt.passed
              ? 'Parabéns! Você atingiu a pontuação necessária.'
              : 'Você não atingiu a pontuação necessária. Refaça dentro das tentativas.'}
          </p>
        </div>
        <dl className={styles.metrics}>
          <div className={styles.metric}>
            <dt>Corretas</dt>
            <dd>{pad(lastAttempt.correct)}</dd>
          </div>
          <div className={styles.metric}>
            <dt>Incorretas</dt>
            <dd>{pad(lastAttempt.total - lastAttempt.correct)}</dd>
          </div>
          <div className={styles.metric}>
            <dt>Nota / Meta</dt>
            <dd>
              {lastAttempt.score} / {target}
            </dd>
          </div>
          <div className={styles.metric}>
            <dt>Tentativa</dt>
            <dd>
              {pad(attempts.length)} / {pad(quiz.maxAttempts)}
            </dd>
          </div>
        </dl>
        <div className={styles.viewerActions}>
          <Button variant="primary" iconTrailing={<Icon name="arrow-right" size={16} />} onClick={onNext}>
            {nextLabel}
          </Button>
          {canRetry(quiz, attempts) && (
            <Button variant="secondary" iconLeading={<Icon name="refresh-cw-01" size={16} />} onClick={restart}>
              Refazer
            </Button>
          )}
          <Button variant="tertiary" onClick={() => setPhase('review')}>
            Ver suas respostas
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.viewer}>
      <p className={styles.quizMeta}>
        Questão {questionIndex + 1} de {quiz.questions.length} · nota mínima {quiz.minScore} · tentativa {pad(attemptNumber)} /{' '}
        {pad(quiz.maxAttempts)}
      </p>
      <p className={styles.quizPrompt}>{question.prompt}</p>
      {question.kind === 'multiple' && <p className={styles.hint}>Marque todas as alternativas corretas.</p>}
      <div className={styles.options} role={question.kind === 'single' ? 'radiogroup' : 'group'} aria-label={question.prompt}>
        {options.map((option) => {
          const selected = chosen.includes(option.id);
          const state =
            answered && quiz.showAnswerKey
              ? option.correct
                ? 'correct'
                : selected
                  ? 'wrong'
                  : 'idle'
              : selected
                ? 'selected'
                : 'idle';
          return (
            <button
              key={option.id}
              type="button"
              role={question.kind === 'single' ? 'radio' : 'checkbox'}
              aria-checked={selected}
              className={styles.option}
              data-state={state}
              data-kind={question.kind}
              disabled={answered}
              onClick={() => toggleOption(option.id)}
            >
              <span className={styles.optionMark} aria-hidden="true" />
              <span>{option.text}</span>
            </button>
          );
        })}
      </div>
      {answered && quiz.showAnswerKey && (
        <p className={styles.feedback} data-state={correct ? 'correct' : 'wrong'} role="status">
          <Icon name={correct ? 'check-circle' : 'x-close'} size={16} />
          {correct ? 'Parabéns, resposta correta!' : 'Resposta incorreta.'}
        </p>
      )}
      <div className={styles.viewerActions}>
        {answered ? (
          <Button variant="primary" onClick={advance}>
            {isLast ? 'Finalizar' : 'Próxima'}
          </Button>
        ) : (
          <Button variant="primary" disabled={!canSubmitAnswer(chosen)} onClick={() => setAnswered(true)}>
            Responder
          </Button>
        )}
      </div>
    </div>
  );
}
