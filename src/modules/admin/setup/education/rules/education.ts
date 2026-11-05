/**
 * Regras do Setup > Escolaridade · TS puro, zero React. A tela usa estas
 * funções pra validar e listar; o port copia este arquivo.
 */
import type { Education, EducationStatus, SortDirection } from '../types';

/** Linhas por página da listagem. */
export const PAGE_SIZE = 10;

/** Teto do nome no protótipo · o limite real da coluna `graduation.name` ainda precisa ser confirmado com o back. */
export const NAME_MAX_LENGTH = 100;

/** Nome como é salvo · sem espaço nas pontas nem espaço repetido no meio. */
export function cleanName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/** Chave de comparação · ignora caixa, acento, hífen e espaço extra ("Pós-Graduação" = "pos graduacao"). */
export function compareKey(text: string): string {
  return cleanName(text.replace(/-/g, ' '))
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLocaleLowerCase('pt-BR');
}

export function statusOf(education: Education): EducationStatus {
  return education.archivedAt ? 'archived' : 'active';
}

export function countByStatus(list: Education[]): Record<EducationStatus, number> {
  return list.reduce<Record<EducationStatus, number>>(
    (counts, education) => {
      counts[statusOf(education)] += 1;
      return counts;
    },
    { active: 0, archived: 0 },
  );
}

/** Escolaridades da situação escolhida cujo nome contém o termo buscado. */
export function filterEducations(list: Education[], status: EducationStatus, query: string): Education[] {
  const term = compareKey(query);
  return list.filter((education) => statusOf(education) === status && compareKey(education.name).includes(term));
}

/** Sem direção, fica a ordem de cadastro · as padrão do nível mais alto pro mais baixo, as novas no fim. */
export function sortEducations(list: Education[], direction: SortDirection | null): Education[] {
  if (direction === null) return list;
  const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
  return direction === 'asc' ? sorted : sorted.reverse();
}

/** Página (a partir de 1) em que a escolaridade aparece na lista já filtrada e ordenada. */
export function pageContaining(list: Education[], id: string): number {
  const index = list.findIndex((education) => education.id === id);
  return index < 0 ? 1 : Math.floor(index / PAGE_SIZE) + 1;
}

/**
 * Erro do nome, ou `null` quando pode salvar. Nome repetido é barrado mesmo
 * entre as arquivadas · o legado (`firstOrCreate`) devolvia a existente em
 * silêncio, e a arquivada seria recriada sem o admin saber. `editingId` tira a
 * própria escolaridade da checagem, pra permitir corrigir só a caixa ou o acento.
 */
export function validateName(raw: string, list: Education[], editingId: string | null): string | null {
  const name = cleanName(raw);
  if (name === '') return 'Informe o nome da escolaridade.';
  if (name.length > NAME_MAX_LENGTH) return `Use até ${NAME_MAX_LENGTH} caracteres.`;

  const key = compareKey(name);
  const twin = list.find((education) => education.id !== editingId && compareKey(education.name) === key);
  if (!twin) return null;
  return twin.archivedAt
    ? 'Já existe uma escolaridade arquivada com esse nome. Desarquive a existente em vez de criar outra.'
    : 'Já existe uma escolaridade com esse nome.';
}

export function createEducation(list: Education[], id: string, rawName: string): Education[] {
  return [...list, { id, name: cleanName(rawName), archivedAt: null }];
}

export function renameEducation(list: Education[], id: string, rawName: string): Education[] {
  const name = cleanName(rawName);
  return list.map((education) => (education.id === id ? { ...education, name } : education));
}

/** Arquiva só as que estão ativas · a data de quem já estava arquivada não muda. */
export function archiveEducations(list: Education[], ids: string[], nowIso: string): Education[] {
  const targets = new Set(ids);
  return list.map((education) =>
    targets.has(education.id) && !education.archivedAt ? { ...education, archivedAt: nowIso } : education,
  );
}

export function unarchiveEducations(list: Education[], ids: string[]): Education[] {
  const targets = new Set(ids);
  return list.map((education) => (targets.has(education.id) ? { ...education, archivedAt: null } : education));
}

/** Rótulo da paginação no formato do DS · "1-10 de 14". */
export function rangeLabel(first: number, last: number, total: number): string {
  return `${first}-${last} de ${total}`;
}
