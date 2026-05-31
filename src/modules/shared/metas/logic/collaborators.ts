import { mockKRs, mockOKRs } from '../data';

/** Placeholder de dono dos OKRs de Organização · não é uma pessoa. */
const ORG_OWNER = 'Organização';

/**
 * Lista de colaboradores conhecidos · derivada dos responsáveis/donos do mock.
 * Alimenta o combobox de Responsável (busca por substring). Deduplica e ordena
 * em pt-BR, fora o placeholder de Organização.
 */
export const COLLABORATORS: string[] = Array.from(
  new Set<string>([
    ...mockOKRs.map(o => o.responsible ?? o.owner),
    ...mockKRs.map(k => k.responsible),
  ]),
)
  .filter(name => name && name !== ORG_OWNER)
  .sort((a, b) => a.localeCompare(b, 'pt-BR'));

/** Normaliza pra busca: minúsculas e sem acentos (remove marcas combinantes). */
function normalize(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

/** Colaboradores cujo nome contém o termo (substring, sem acento/caixa). */
export function searchCollaborators(query: string): string[] {
  const q = normalize(query.trim());
  if (!q) return COLLABORATORS;
  return COLLABORATORS.filter(name => normalize(name).includes(q));
}

/** O nome é um colaborador conhecido? */
export function isKnownCollaborator(name: string): boolean {
  const target = normalize(name.trim());
  return COLLABORATORS.some(c => normalize(c) === target);
}
