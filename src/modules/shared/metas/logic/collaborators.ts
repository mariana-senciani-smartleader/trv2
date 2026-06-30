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

/**
 * Cadastro de colaborador · cargo + setor. No Smartleader todo colaborador tem
 * setor, e o setor de um KR é sempre o do seu responsável (não é configurável no
 * formulário). Esta é a fonte de verdade do cargo/setor que o mock de OKR/KR não
 * guarda · alimenta o card de identidade do responsável e deriva o `sector` do KR
 * ao salvar.
 */
export interface CollaboratorMeta {
  /** Cargo · ex: "Gerente de Marketing". */
  role: string;
  /** Setor/Área · um dos SECTORS (ou "Diretoria" para a liderança de Org). */
  sector: string;
}

const COLLABORATOR_META: Record<string, CollaboratorMeta> = {
  'Roberto Almeida': { role: 'CEO', sector: 'Diretoria' },
  'Roberta Souza': { role: 'COO', sector: 'Diretoria' },
  'Mariana Costa': { role: 'Gerente de Marketing', sector: 'Marketing' },
  'Rafael Souza': { role: 'Líder de CS', sector: 'CS' },
  'Tatiane Ramos': { role: 'Gerente de Suporte', sector: 'Suporte' },
  'Juliana Lima': { role: 'Líder de Produto', sector: 'Produto' },
  'Patrícia Gomes': { role: 'Líder de Squad', sector: 'Squad' },
  'Carlos Silva': { role: 'Executivo de Vendas', sector: 'Comercial' },
  'Ana Oliveira': { role: 'Gerente Comercial', sector: 'Comercial' },
  'Marina Costa': { role: 'Analista de CS', sector: 'CS' },
  'Pedro Santos': { role: 'Analista de CS', sector: 'CS' },
  'Julia Mendes': { role: 'Analista de Marketing', sector: 'Marketing' },
  'Fernanda Alves': { role: 'Analista de Mídia Paga', sector: 'Marketing' },
  'Bruno Tavares': { role: 'Analista de Performance', sector: 'Marketing' },
  'Rafael Lima': { role: 'Gerente de CS', sector: 'CS' },
  'Lucas Ferreira': { role: 'Tech Lead', sector: 'Tecnologia' },
  'Camila Rocha': { role: 'Engenheira DevOps', sector: 'Tecnologia' },
  'Diego Martins': { role: 'Desenvolvedor', sector: 'Tecnologia' },
};

/** Cargo + setor de um colaborador, ou `undefined` se não estiver no cadastro. */
export function getCollaboratorMeta(name?: string | null): CollaboratorMeta | undefined {
  if (!name) return undefined;
  return COLLABORATOR_META[name.trim()];
}

/** Setor/Área do colaborador · usado para herdar o setor do KR do seu responsável. */
export function collaboratorSector(name?: string | null): string | undefined {
  return getCollaboratorMeta(name)?.sector;
}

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
