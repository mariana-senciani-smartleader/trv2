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
  /**
   * Líder DIRETO na hierarquia da empresa · quem a pessoa reporta no organograma.
   *
   * Não confundir com o "Gestor do KR" (`getManagerForKr`), que sai da árvore de OKR: quem
   * responde pelo KR de origem ou pelo OKR. Os dois coincidem muitas vezes e divergem
   * sempre que a pessoa é emprestada a outro time · Diego Martins reporta ao Lucas Ferreira
   * (líder direto), e no KR do squad quem cobra o check-in é a Patrícia Gomes. É por isso
   * que os dois existem em campos separados: fundir num só faria a tela mentir num dos dois
   * casos. `undefined` = topo da hierarquia (CEO).
   */
  leader?: string;
  /**
   * Unidade física/administrativa da pessoa · é o recorte do **Administrador comum**,
   * que só enxerga quem é da unidade dele.
   *
   * Distinto de `sector`: setor é a ÁREA (Marketing, CS) e atravessa unidades; unidade
   * é o ENDEREÇO. Uma pessoa de Marketing pode estar em qualquer unidade, e é por isso
   * que os dois não podem ser o mesmo campo. Rótulos no formato do módulo de
   * Recrutamento ("São Paulo · Morumbi"), pra o mock não contar duas histórias.
   */
  unit: string;
}

/** As três unidades do seed · subconjunto da lista do Recrutamento.
 *  Três e não dez: com 18 pessoas, dez unidades deixariam 1 ou 2 em cada e o recorte
 *  do Administrador comum não teria o que demonstrar. */
export const UNITS = [
  'São Paulo · Morumbi',
  'São Paulo · Paulista',
  'Curitiba · Batel',
] as const;

const COLLABORATOR_META: Record<string, CollaboratorMeta> = {
  'Roberto Almeida': { role: 'CEO', sector: 'Diretoria', unit: UNITS[0] },
  'Roberta Souza': { role: 'COO', sector: 'Diretoria', leader: 'Roberto Almeida', unit: UNITS[0] },
  'Mariana Costa': { role: 'Gerente de Marketing', sector: 'Marketing', leader: 'Roberta Souza', unit: UNITS[1] },
  'Rafael Souza': { role: 'Líder de CS', sector: 'CS', leader: 'Roberta Souza', unit: UNITS[2] },
  'Tatiane Ramos': { role: 'Gerente de Suporte', sector: 'Suporte', leader: 'Roberta Souza', unit: UNITS[2] },
  'Juliana Lima': { role: 'Líder de Produto', sector: 'Produto', leader: 'Roberta Souza', unit: UNITS[0] },
  /* Cargo e setor REAIS · ela LIDERA a Squad 1, e isso não é o setor dela. "Squad" é opção
     de setor do OKR de time (multidisciplinar, sem área única) e entrou aqui por engano:
     a tela mostrava "Líder de Squad · Squad 1" como se squad fosse a área de uma pessoa.
     Quem é do squad continua sendo dito pelo chip de time do KR, que é onde o squad existe. */
  'Patrícia Gomes': { role: 'Gerente de Produto', sector: 'Produto', leader: 'Juliana Lima', unit: UNITS[0] },
  'Carlos Silva': { role: 'Executivo de Vendas', sector: 'Comercial', leader: 'Ana Oliveira', unit: UNITS[1] },
  'Ana Oliveira': { role: 'Gerente Comercial', sector: 'Comercial', leader: 'Roberto Almeida', unit: UNITS[1] },
  /* Líder direto = Rafael Lima (gerente da área) · DIFERENTE do gestor dos KRs dela, que
     saem de OKR de Organização e caem na Roberta Souza. É o caso "líder ≠ gestor do KR". */
  'Marina Costa': { role: 'Analista de CS', sector: 'CS', leader: 'Rafael Lima', unit: UNITS[2] },
  'Pedro Santos': { role: 'Analista de CS', sector: 'CS', leader: 'Rafael Lima', unit: UNITS[2] },
  'Julia Mendes': { role: 'Analista de Marketing', sector: 'Marketing', leader: 'Mariana Costa', unit: UNITS[1] },
  /* Os dois KRs pendentes dela penduram em KRs de origem diferentes (`kr-5` → Julia Mendes,
     `kr-18` → Mariana Costa): o líder direto COINCIDE com o gestor de um e não do outro. */
  'Fernanda Alves': { role: 'Analista de Mídia Paga', sector: 'Marketing', leader: 'Mariana Costa', unit: UNITS[1] },
  'Bruno Tavares': { role: 'Analista de Performance', sector: 'Marketing', leader: 'Mariana Costa', unit: UNITS[1] },
  /* Líder direto = gestor dos 3 KRs dele (dono do `okr-4`) · o caso "líder == gestor". */
  'Rafael Lima': { role: 'Gerente de CS', sector: 'CS', leader: 'Rafael Souza', unit: UNITS[2] },
  'Lucas Ferreira': { role: 'Tech Lead', sector: 'Tecnologia', leader: 'Juliana Lima', unit: UNITS[0] },
  'Camila Rocha': { role: 'Engenheira DevOps', sector: 'Tecnologia', leader: 'Lucas Ferreira', unit: UNITS[0] },
  /* Emprestado a um squad · líder direto Lucas Ferreira (igual ao gestor do KR de Produto,
     diferente da Patrícia Gomes, que é quem cobra o KR do squad). Os dois casos na MESMA
     pessoa, de propósito: é o que o modal dela exercita. */
  'Diego Martins': { role: 'Desenvolvedor', sector: 'Tecnologia', leader: 'Lucas Ferreira', unit: UNITS[0] },
};

/** Cargo + setor de um colaborador, ou `undefined` se não estiver no cadastro. */
export function getCollaboratorMeta(name?: string | null): CollaboratorMeta | undefined {
  if (!name) return undefined;
  return COLLABORATOR_META[name.trim()];
}

/** Líder DIRETO da pessoa (organograma) · distinto do "Gestor do KR". */
export function collaboratorLeader(name?: string | null): string | undefined {
  return getCollaboratorMeta(name)?.leader;
}

/** Unidade do colaborador · recorte do Administrador comum. */
export function collaboratorUnit(name?: string | null): string | undefined {
  return getCollaboratorMeta(name)?.unit;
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
