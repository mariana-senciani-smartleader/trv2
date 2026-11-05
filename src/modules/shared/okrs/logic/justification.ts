/**
 * Regra de conteúdo mínimo da justificativa.
 *
 * ⚠️ **Porte da branch `feat/avaliacao-justificativa-minima`**
 * (`shared/desempenho/data/justification.ts`, card ClickUp 86ajj991r). As regras, os
 * números e as mensagens são os MESMOS de lá de propósito: a mesma exigência escrita
 * de dois jeitos diferentes em dois módulos é o começo de duas regras diferentes.
 * Quando aquela branch entrar na main, isto aqui vira duplicata · o certo será promover
 * o módulo a compartilhado e apagar um dos dois.
 *
 * O problema que ela resolve: o campo dissertativo aceitava qualquer coisa, inclusive
 * um traço. Contar caracteres crus não resolve · "----------" tem 10 e não explica
 * nada. Por isso a contagem é de **letras**, e uma segunda regra limita letras iguais
 * em sequência, senão "aaaaaaaaaa" passaria.
 *
 * No OKR a regra é OPCIONAL, ligada pelo Admin em Configurações › Justificativa mínima
 * (que por sua vez só existe com "Justificativa obrigatória" ligada). Na avaliação ela
 * é sempre válida · é a única diferença entre os dois.
 */

/** Mínimo de letras exigido na justificativa. */
export const MIN_JUSTIFICATION_LETTERS = 10;

/**
 * Só letras · `\p{L}` cobre acentuadas e ç (o produto é em PT-BR), então
 * "Time sem capacidade" conta como 16 e "----------" como 0.
 */
const LETTER = /\p{L}/gu;

export function justificationLetterCount(value: string): number {
  return value.match(LETTER)?.length ?? 0;
}

/** Máximo de letras iguais em sequência · "aaaa" passa, "aaaaa" não. */
export const MAX_REPEATED_LETTERS = 4;

/**
 * Letra seguida dela mesma mais `MAX_REPEATED_LETTERS` vezes · a captura com
 * backreference pega qualquer letra, e a flag `i` trata "aaaaA" como repetição
 * (trocar a caixa não deixa de ser enrolação).
 */
const REPEATED_LETTERS = new RegExp(`(\\p{L})\\1{${MAX_REPEATED_LETTERS}}`, 'iu');

export function hasRepeatedLetters(value: string): boolean {
  return REPEATED_LETTERS.test(value);
}

/** Mensagem do mínimo de letras. */
export const JUSTIFICATION_MIN_ERROR = `A justificativa deve conter no mínimo ${MIN_JUSTIFICATION_LETTERS} letras. Pontuação, números e espaços não são contabilizados.`;

/** Mensagem da repetição · o motivo do bloqueio é outro, o texto também. */
export const JUSTIFICATION_REPEATED_ERROR = `A justificativa não deve apresentar mais de ${MAX_REPEATED_LETTERS} caracteres idênticos em sequência.`;

/**
 * Texto exibido quando o campo foi preenchido até o comprimento exigido mas com
 * caractere que não é letra · o caso literal do card. Aqui a pessoa não precisa saber
 * quanto falta, e sim que o que ela digitou não conta.
 */
export const JUSTIFICATION_INVALID_INPUT = `Impute inválido · mínimo de ${MIN_JUSTIFICATION_LETTERS} letras`;

export function isPaddedWithNonLetters(value: string): boolean {
  return (
    value.trim().length >= MIN_JUSTIFICATION_LETTERS &&
    justificationLetterCount(value) < MIN_JUSTIFICATION_LETTERS
  );
}

/** Qual erro de CONTEÚDO mostrar · null quando a justificativa cumpre as regras. */
export function justificationContentError(value: string): string | null {
  if (hasRepeatedLetters(value)) return JUSTIFICATION_REPEATED_ERROR;
  /* Antes do erro genérico de mínimo · quem encheu com traço precisa ouvir que traço
     não conta, não que faltam letras. */
  if (isPaddedWithNonLetters(value)) return JUSTIFICATION_INVALID_INPUT;
  if (justificationLetterCount(value) < MIN_JUSTIFICATION_LETTERS) return JUSTIFICATION_MIN_ERROR;
  return null;
}

/**
 * Orientação exibida enquanto não há erro · conta LETRAS, não caracteres, senão o
 * contador diria "10" para dez traços e contradiria a regra que ele existe pra ensinar.
 */
export function justificationHint(value: string): string {
  const count = justificationLetterCount(value);
  /* Com letra repetida demais o mínimo até pode estar batido, mas a justificativa não
     vale · o contador não pode dizer "mínimo atingido". */
  if (hasRepeatedLetters(value)) {
    return `${count} letras · máximo de ${MAX_REPEATED_LETTERS} caracteres idênticos em sequência`;
  }
  if (isPaddedWithNonLetters(value)) return JUSTIFICATION_INVALID_INPUT;
  return count >= MIN_JUSTIFICATION_LETTERS
    ? `${count} letras · mínimo atingido`
    : `${count} de ${MIN_JUSTIFICATION_LETTERS} letras · somente letras são consideradas.`;
}

/** Uma regra da justificativa e se o texto atual já a cumpre. */
export interface JustificationRule {
  id: string;
  label: string;
  done: boolean;
}

/**
 * As regras como checklist, no espírito do confirmador de senha · dizer "justificativa
 * inválida" obriga a pessoa a adivinhar o que falta. Campo vazio deixa tudo desmarcado.
 */
export function justificationRules(value: string): JustificationRule[] {
  const count = justificationLetterCount(value);
  return [
    {
      id: 'min',
      label: `Conter no mínimo ${MIN_JUSTIFICATION_LETTERS} letras`,
      done: count >= MIN_JUSTIFICATION_LETTERS,
    },
    {
      id: 'letters',
      label: 'Utilizar apenas letras · pontuação, números e espaços não são contabilizados',
      done: count > 0 && !isPaddedWithNonLetters(value),
    },
    {
      id: 'repeated',
      label: `Não apresentar mais de ${MAX_REPEATED_LETTERS} caracteres idênticos em sequência`,
      done: count > 0 && !hasRepeatedLetters(value),
    },
  ];
}
