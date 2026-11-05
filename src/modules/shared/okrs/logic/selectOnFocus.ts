import type { FocusEvent } from 'react';

/**
 * onFocus pra campos de valor: seleciona todo o conteúdo ao focar, de forma que
 * digitar substitui o valor presente (em vez de concatenar). Usado nos inputs
 * numéricos de KR/check-in onde o dado atual já vem preenchido.
 */
export function selectOnFocus(e: FocusEvent<HTMLInputElement>): void {
  e.currentTarget.select();
}
