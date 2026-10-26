import { Icon, Textarea } from '@smartleader/ui';
import { EMPTY_ANSWER } from '../../rules';
import type { RespondentQuestion, AnswerDraft } from '../../types';
import { ScaleOptions } from './ScaleOptions';
import styles from './SurveyRespondentForm.module.css';

/** Mensagem do Smartleader atual quando o comentário obrigatório fica em branco. */
const COMMENT_REQUIRED_MESSAGE = 'O campo comentário é obrigatório';

interface SurveyRespondentFormProps {
  questions: RespondentQuestion[];
  answers: Readonly<Record<string, AnswerDraft>>;
  /** Perguntas cujo comentário obrigatório ficou em branco no último Enviar. */
  commentErrors: readonly string[];
  onAnswerChange: (questionId: string, answer: AnswerDraft) => void;
}

/**
 * Corpo do modal de resposta do colaborador · as perguntas na ordem configurada,
 * cada uma com a escala e, quando a pergunta tem, o comentário logo abaixo (ou só o
 * campo, na resposta aberta).
 */
export function SurveyRespondentForm({ questions, answers, commentErrors, onAnswerChange }: SurveyRespondentFormProps) {
  return (
    <div className={styles.questions}>
      {questions.map((question) => {
        const answer = answers[question.id] ?? EMPTY_ANSWER;
        const titleId = `${question.id}-title`;
        if (question.kind === 'text') {
          return (
            <section key={question.id} className={styles.scoreBlock} aria-labelledby={titleId}>
              <h3 id={titleId} className={styles.title}>
                {question.title}
              </h3>
              <Textarea
                id={`${question.id}-text`}
                aria-labelledby={titleId}
                aria-required={question.required || undefined}
                value={answer.comment}
                onChange={(event) => onAnswerChange(question.id, { ...answer, comment: event.target.value })}
                resizeHandle={false}
                rows={6}
              />
            </section>
          );
        }
        return (
          <section key={question.id} className={styles.question} aria-labelledby={titleId}>
            <div className={styles.scoreBlock}>
              <h3 id={titleId} className={styles.title}>
                {question.title}
              </h3>
              <ScaleOptions
                labelledBy={titleId}
                style={question.style}
                options={question.options}
                value={answer.value}
                onChange={(value) => onAnswerChange(question.id, { ...answer, value })}
              />
            </div>
            {question.comment && (
              <Textarea
                id={`${question.id}-comment`}
                label={question.comment.label}
                value={answer.comment}
                error={commentErrors.includes(question.id) ? COMMENT_REQUIRED_MESSAGE : undefined}
                onChange={(event) => onAnswerChange(question.id, { ...answer, comment: event.target.value })}
                resizeHandle={false}
                rows={6}
              />
            )}
          </section>
        );
      })}
    </div>
  );
}

/** Selo do rodapé da pesquisa inteira anônima, à esquerda dos botões. */
export function AnonymityNote() {
  return (
    <div className={styles.anonymity}>
      <span className={styles.lock} aria-hidden="true">
        <Icon name="lock-01" size={16} />
      </span>
      <span className={styles.anonymityText}>
        <span className={styles.anonymityTitle}>
          Pesquisa <strong>Anônima</strong>
        </span>
        <span className={styles.anonymitySubtitle}>Todas as suas respostas são criptografadas</span>
      </span>
    </div>
  );
}
