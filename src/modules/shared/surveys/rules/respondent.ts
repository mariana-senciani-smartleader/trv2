/**
 * Resposta do colaborador · o que libera o Enviar/Próximo e o que é cobrado ao enviar.
 *
 * Regras do Smartleader atual (ng-app): o modal (`ResearchModal`), a tela inteira
 * (`ResearchPlayer` > `QuestionSlide`) e o campo de texto (`SmlTextareaField`). A
 * pré-visualização reproduz as três (DoD do card 86ajbnkmd: "obrigatoriedade e
 * validações iguais"). O backend reaplica as mesmas ao receber a resposta.
 */
import type { AnswerDraft, RespondentQuestion } from '../types';

/** Notas da escala e-NPS, na ordem da tela. */
export const NPS_SCALE: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const EMPTY_ANSWER: AnswerDraft = { value: null, comment: '' };

function answerFor(answers: Readonly<Record<string, AnswerDraft>>, questionId: string): AnswerDraft {
  return answers[questionId] ?? EMPTY_ANSWER;
}

function isBlank(text: string): boolean {
  return text.trim() === '';
}

/**
 * Situação do texto diante do mínimo de caracteres · decide a cor do contador
 * (`characterCountColor` do legado): vazio = erro, abaixo = aviso, atingido = ok.
 * O legado conta o tamanho bruto (espaços contam), e aqui também.
 */
export type MinLengthStatus = 'empty' | 'below' | 'met';

export function minLengthStatus(text: string, minCharacters: number): MinLengthStatus {
  if (text.length === 0) return 'empty';
  return text.length < minCharacters ? 'below' : 'met';
}

/** O contador "N/M caracteres mínimos" só aparece em campo obrigatório com mínimo definido. */
export function showsMinLengthCounter(required: boolean, minCharacters: number): boolean {
  return required && minCharacters > 0;
}

/** Texto escrito abaixo do mínimo trava, mesmo em campo opcional (`disabledButton`). */
function isBelowMinimum(text: string, minCharacters: number): boolean {
  return text.length > 0 && minCharacters > 0 && text.length < minCharacters;
}

/**
 * Modal · Enviar libera quando toda pergunta de escala tem opção escolhida
 * (`:disabled="!option_id"`) e toda resposta aberta obrigatória tem texto.
 */
export function canSubmitAnswers(
  questions: readonly RespondentQuestion[],
  answers: Readonly<Record<string, AnswerDraft>>,
): boolean {
  return questions.every((question) => {
    const answer = answerFor(answers, question.id);
    return question.kind === 'scale' ? answer.value !== null : !question.required || !isBlank(answer.comment);
  });
}

/**
 * Tela inteira · o Próximo de cada questão só libera com a resposta completa
 * (`disabledButton` do legado): a opção escolhida (escala), o comentário obrigatório
 * ou a resposta aberta obrigatória preenchidos, e nenhum texto abaixo do mínimo de
 * caracteres. Aqui o comentário trava o botão · no modal ele é cobrado no clique.
 */
export function isAnswerComplete(question: RespondentQuestion, answer: AnswerDraft, minCharacters: number): boolean {
  if (isBelowMinimum(answer.comment, minCharacters)) return false;
  if (question.kind === 'text') return !question.required || !isBlank(answer.comment);
  if (answer.value === null) return false;
  return !question.comment?.required || !isBlank(answer.comment);
}

/**
 * Modal · perguntas com comentário obrigatório em branco, cobrado no clique em Enviar
 * (`validateCard`), com a mensagem embaixo do campo. Espaço não conta como texto.
 */
export function missingRequiredComments(
  questions: readonly RespondentQuestion[],
  answers: Readonly<Record<string, AnswerDraft>>,
): string[] {
  return questions
    .filter(
      (question) =>
        question.kind === 'scale' && question.comment?.required && isBlank(answerFor(answers, question.id).comment),
    )
    .map((question) => question.id);
}
