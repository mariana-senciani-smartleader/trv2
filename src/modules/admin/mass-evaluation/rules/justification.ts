/* Justificativa mínima · regra portada da branch `feat/avaliacao-justificativa-minima`
   (card ClickUp 86ajj991r, cliente Omni). Só a Nova liga; a produção aceita
   qualquer texto, inclusive um único traço.

   Conta **letras** (pontuação, espaços e números não entram), porque "----------"
   tem 10 caracteres e nenhuma explicação. E limita letras iguais em sequência,
   senão "aaaaaaaaaa" passaria. */

/** Mínimo de letras exigido na justificativa. */
export const MIN_JUSTIFICATION_LETTERS = 10;

/** Máximo de letras iguais em sequência · "aaaa" passa, "aaaaa" não. */
export const MAX_REPEATED_LETTERS = 4;

/** `\p{L}` cobre acentuadas e ç · "Não atende ao esperado" conta 20. */
const LETTER = /\p{L}/gu;

/** Letra seguida dela mesma mais `MAX_REPEATED_LETTERS` vezes · `i` trata "aaaaA" como repetição. */
const REPEATED_LETTERS = new RegExp(`(\\p{L})\\1{${MAX_REPEATED_LETTERS}}`, 'iu');

export const MINIMUM_JUSTIFICATION_SUMMARY = `Mínimo de ${MIN_JUSTIFICATION_LETTERS} letras, sem mais de ${MAX_REPEATED_LETTERS} letras iguais em sequência. Pontuação, números e espaços não contam.`;

export function justificationLetterCount(value: string): number {
  return value.match(LETTER)?.length ?? 0;
}

export function hasRepeatedLetters(value: string): boolean {
  return REPEATED_LETTERS.test(value);
}

/** Completou o comprimento com o que não é letra (traço, ponto, número, espaço). */
export function isPaddedWithNonLetters(value: string): boolean {
  return value.trim().length >= MIN_JUSTIFICATION_LETTERS && justificationLetterCount(value) < MIN_JUSTIFICATION_LETTERS;
}

export function meetsMinimumJustification(value: string): boolean {
  return justificationLetterCount(value) >= MIN_JUSTIFICATION_LETTERS && !hasRepeatedLetters(value);
}

/** Qual erro mostrar (repetição, conteúdo inválido, mínimo) · null quando válida. */
export function minimumJustificationError(value: string): string | null {
  if (hasRepeatedLetters(value)) {
    return `A justificativa não deve apresentar mais de ${MAX_REPEATED_LETTERS} caracteres idênticos em sequência.`;
  }
  if (isPaddedWithNonLetters(value)) return `Impute inválido · mínimo de ${MIN_JUSTIFICATION_LETTERS} letras`;
  if (justificationLetterCount(value) < MIN_JUSTIFICATION_LETTERS) {
    return `A justificativa deve conter no mínimo ${MIN_JUSTIFICATION_LETTERS} letras. Pontuação, números e espaços não são contabilizados.`;
  }
  return null;
}

/** Contador exibido no campo enquanto não há erro · `min` vem da configuração da Avaliação Formal. */
export function minimumJustificationHint(value: string, min: number = MIN_JUSTIFICATION_LETTERS): string {
  const count = justificationLetterCount(value);
  return count >= min
    ? `${count} caracteres · mínimo atingido`
    : `${count} de ${min} caracteres · somente letras são consideradas.`;
}

/** Uma regra da justificativa e se o texto atual já a cumpre. */
export interface JustificationRule {
  id: string;
  label: string;
  done: boolean;
}

/** As regras como checklist, no espírito do confirmador de senha · campo vazio deixa tudo desmarcado. */
export function justificationRules(value: string): JustificationRule[] {
  const count = justificationLetterCount(value);
  return [
    { id: 'min', label: `Conter no mínimo ${MIN_JUSTIFICATION_LETTERS} letras`, done: count >= MIN_JUSTIFICATION_LETTERS },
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

/** Checklist único para várias justificativas · a regra só conta como cumprida quando todas a cumprem. */
export function pendingJustificationRules(values: string[]): JustificationRule[] {
  const perValue = values.map(justificationRules);
  return justificationRules('').map((rule, i) => ({
    ...rule,
    done: perValue.length > 0 && perValue.every((rules) => rules[i]?.done === true),
  }));
}
