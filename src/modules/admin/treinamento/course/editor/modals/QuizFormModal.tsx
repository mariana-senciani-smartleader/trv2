import { useState } from 'react';
import { Button, Checkbox, DropdownMenu, Icon, Input, Modal, Radio, Tabs, Textarea, Toggle } from '@smartleader/ui';
import { newId } from '../../data/seed';
import { activityTitleOrDefault } from '../../rules/course';
import { EMPTY_DURATION } from '../../rules/duration';
import { questionHasAnswerKey } from '../../rules/quiz';
import type { Activity, QuizQuestion, QuizQuestionKind } from '../../types';
import { DurationField } from '../components/DurationField';
import styles from './modals.module.css';

const TAB_GENERAL = 'Geral';
const TAB_SETTINGS = 'Configurações';

const KIND_LABEL: Record<QuizQuestionKind, string> = {
  single: 'Resposta única',
  multiple: 'Múltipla escolha',
};

export interface QuizFormModalProps {
  initial?: Activity;
  onClose: () => void;
  onSave: (activity: Activity) => void;
}

function blankQuestion(kind: QuizQuestionKind): QuizQuestion {
  const id = newId('question');
  return { id, prompt: '', kind, options: [{ id: `${id}-o1`, text: '', correct: false }] };
}

/** Modal de Quiz · abas Geral (questões) e Configurações (nota, tentativas, gabarito). */
export function QuizFormModal({ initial, onClose, onSave }: QuizFormModalProps) {
  const quiz = initial?.quiz;
  const [tab, setTab] = useState(TAB_GENERAL);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(quiz?.description ?? '');
  const [duration, setDuration] = useState(initial?.duration ?? EMPTY_DURATION);
  const [questions, setQuestions] = useState<QuizQuestion[]>(quiz?.questions ?? []);
  const [minScore, setMinScore] = useState(String(quiz?.minScore ?? 6));
  const [maxAttempts, setMaxAttempts] = useState(String(quiz?.maxAttempts ?? 3));
  const [showAnswerKey, setShowAnswerKey] = useState(quiz?.showAnswerKey ?? true);
  const [shuffleAnswers, setShuffleAnswers] = useState(quiz?.shuffleAnswers ?? false);
  const [submitted, setSubmitted] = useState(false);

  const updateQuestion = (questionId: string, update: (question: QuizQuestion) => QuizQuestion) =>
    setQuestions((current) => current.map((question) => (question.id === questionId ? update(question) : question)));

  const markCorrect = (question: QuizQuestion, optionId: string, checked: boolean) =>
    updateQuestion(question.id, (current) => ({
      ...current,
      options: current.options.map((option) =>
        option.id === optionId
          ? { ...option, correct: checked }
          : current.kind === 'single' && checked
            ? { ...option, correct: false }
            : option,
      ),
    }));

  const incomplete = questions.some((question) => !question.prompt.trim() || !questionHasAnswerKey(question));

  const save = () => {
    setSubmitted(true);
    if (incomplete) {
      setTab(TAB_GENERAL);
      return;
    }
    onSave({
      ...initial,
      id: initial?.id ?? newId('activity'),
      type: 'quiz',
      title: activityTitleOrDefault('quiz', title),
      duration,
      quiz: {
        description: description.trim(),
        questions: questions.map((question) => ({
          ...question,
          options: question.options.filter((option) => option.text.trim()),
        })),
        minScore: Math.min(10, Math.max(0, Number(minScore) || 0)),
        maxAttempts: Math.max(1, Number(maxAttempts) || 1),
        showAnswerKey,
        shuffleAnswers,
      },
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Quiz"
      subtitle="Quizzes com questões de múltipla escolha."
      size="lg"
      featuredIcon={<Icon name="help-circle" size={24} />}
      headerType="horizontalLeftAligned"
      divider
      /* Quiz cresce a cada questão · é o corpo que rola, não o cartão. */
      maxHeight="viewport"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={save}>
            Salvar
          </Button>
        </>
      }
    >
      <div className={styles.stack}>
        <Tabs
          aria-label="Seções do quiz"
          variant="underline"
          items={[{ label: TAB_GENERAL, badge: questions.length || undefined }, { label: TAB_SETTINGS }]}
          value={tab}
          onChange={setTab}
        />

        {tab === TAB_GENERAL ? (
          <>
            <Input id="quiz-title" label="Título" placeholder="Quiz" value={title} onChange={(event) => setTitle(event.target.value)} />
            <Textarea
              id="quiz-description"
              label="Descrição"
              rows={2}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <DurationField id="quiz-duration" value={duration} onChange={setDuration} />

            {questions.map((question, index) => {
              const missingKey = submitted && !questionHasAnswerKey(question);
              return (
                <section key={question.id} className={styles.question} aria-label={`Questão ${index + 1}`}>
                  <div className={styles.questionHead}>
                    <span>
                      Questão {index + 1} · {KIND_LABEL[question.kind]}
                    </span>
                    <button
                      type="button"
                      className={styles.iconButton}
                      aria-label={`Remover questão ${index + 1}`}
                      onClick={() => setQuestions((current) => current.filter((item) => item.id !== question.id))}
                    >
                      <Icon name="trash-03" size={16} />
                    </button>
                  </div>
                  <Input
                    id={`${question.id}-prompt`}
                    label="Enunciado"
                    required
                    error={submitted && !question.prompt.trim() ? 'Escreva o enunciado da questão.' : undefined}
                    value={question.prompt}
                    onChange={(event) => {
                      const prompt = event.target.value;
                      updateQuestion(question.id, (current) => ({ ...current, prompt }));
                    }}
                  />
                  <p className={styles.muted}>
                    {question.kind === 'single' ? 'Marque a resposta correta.' : 'Marque todas as respostas corretas.'}
                  </p>
                  {question.options.map((option, optionIndex) => (
                    <div key={option.id} className={styles.answer}>
                      <span className={styles.answerMark}>
                        {question.kind === 'single' ? (
                          <Radio
                            name={`${question.id}-correct`}
                            aria-label={`Resposta ${optionIndex + 1} é a correta`}
                            checked={option.correct}
                            onChange={(checked) => markCorrect(question, option.id, checked)}
                          />
                        ) : (
                          <Checkbox
                            aria-label={`Resposta ${optionIndex + 1} é correta`}
                            checked={option.correct}
                            onChange={(checked) => markCorrect(question, option.id, checked)}
                          />
                        )}
                      </span>
                      <div className={styles.grow}>
                        <Input
                          id={option.id}
                          aria-label={`Resposta ${optionIndex + 1}`}
                          placeholder="Digite uma resposta"
                          value={option.text}
                          onChange={(event) => {
                            const text = event.target.value;
                            updateQuestion(question.id, (current) => ({
                              ...current,
                              options: current.options.map((item) => (item.id === option.id ? { ...item, text } : item)),
                            }));
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        className={styles.iconButton}
                        aria-label={`Remover resposta ${optionIndex + 1}`}
                        disabled={question.options.length <= 1}
                        onClick={() =>
                          updateQuestion(question.id, (current) => ({
                            ...current,
                            options: current.options.filter((item) => item.id !== option.id),
                          }))
                        }
                      >
                        <Icon name="trash-03" size={16} />
                      </button>
                    </div>
                  ))}
                  {missingKey && (
                    <p role="alert" className={styles.muted}>
                      Marque ao menos uma resposta correta.
                    </p>
                  )}
                  <div>
                    <Button
                      variant="tertiary"
                      size="sm"
                      iconLeading={<Icon name="plus" size={16} />}
                      onClick={() =>
                        updateQuestion(question.id, (current) => ({
                          ...current,
                          options: [...current.options, { id: newId('option'), text: '', correct: false }],
                        }))
                      }
                    >
                      Adicionar resposta
                    </Button>
                  </div>
                </section>
              );
            })}

            <div>
              <DropdownMenu
                placement="bottom-start"
                trigger={
                  <Button variant="secondary" iconLeading={<Icon name="plus" size={16} />}>
                    Adicionar questão
                  </Button>
                }
                items={[
                  { id: 'single', label: KIND_LABEL.single, onSelect: () => setQuestions((current) => [...current, blankQuestion('single')]) },
                  { id: 'multiple', label: KIND_LABEL.multiple, onSelect: () => setQuestions((current) => [...current, blankQuestion('multiple')]) },
                ]}
              />
            </div>
          </>
        ) : (
          <>
            <div className={styles.row}>
              <Input
                id="quiz-min-score"
                label="Nota mínima (0 a 10)"
                type="number"
                min={0}
                max={10}
                value={minScore}
                onChange={(event) => setMinScore(event.target.value)}
              />
              <Input
                id="quiz-max-attempts"
                label="Máximo de tentativas"
                type="number"
                min={1}
                value={maxAttempts}
                onChange={(event) => setMaxAttempts(event.target.value)}
              />
            </div>
            <Toggle
              label="Exibir gabarito"
              supportingText="Mostra a resposta correta logo após responder."
              checked={showAnswerKey}
              onChange={setShowAnswerKey}
            />
            <Toggle
              label="Respostas aleatórias"
              supportingText="Embaralha a ordem das respostas."
              checked={shuffleAnswers}
              onChange={setShuffleAnswers}
            />
          </>
        )}
      </div>
    </Modal>
  );
}
