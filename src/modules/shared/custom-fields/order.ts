import type { CustomField } from './types';

/*
 * Ordem dos campos · é uma só, e vale em todo lugar que mostra a lista: a tabela
 * do Setup, a seção do perfil e a etapa do onboarding. Sem ordenação escolhida,
 * o backend devolve por nome, A a Z, e é essa a ordem canônica.
 *
 * Antes daqui cada tela resolvia sozinha: o Setup ordenava por nome e as outras
 * duas mostravam na ordem de criação, então o admin arrumava a casa numa tela e
 * o colaborador via outra.
 */

/** Mesma comparação do backend · ignora maiúsculas e acentuação. */
export function compareFieldsByName(a: CustomField, b: CustomField): number {
  return a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' });
}

export function orderFields(fields: CustomField[]): CustomField[] {
  return [...fields].sort(compareFieldsByName);
}
