/**
 * Pessoas do cliente fictício · hierarquia usada pelo compartilhamento da matriz.
 *
 * `leaderId` é o líder direto. Os líderes indiretos não são cadastrados: saem da
 * cadeia de `leaderId` acima do líder direto (até 3 níveis, como a lista de
 * avaliados da produção). `coleaderIds` vem da tabela de colíderes.
 */
export interface Person {
  id: string;
  name: string;
  /** Foto do pack do DS, em `public/assets/avatars/`. */
  photo: string;
  jobTitle: string;
  department: string;
  /** Nível de cargo · ausente vira "Sem nível de cargo" no Filtro Smart. */
  jobLevel?: string;
  unit: string;
  /** Regional · ausente vira "Sem regional". */
  region?: string;
  directorate: string;
  leaderId?: string;
  coleaderIds?: string[];
  /** Tem resultado em pelo menos um eixo da matriz. */
  hasResult: boolean;
}

export const PEOPLE: Person[] = [
  {
    id: 'ava',
    photo: 'ava-wright',
    name: 'Ava Coleman',
    jobTitle: 'Diretora',
    department: 'Diretoria',
    jobLevel: 'Diretor',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria Executiva',
    hasResult: true,
  },
  {
    id: 'carlton',
    photo: 'nikolas-gibbons',
    name: 'Carlton Banks',
    jobTitle: 'Gerente de RH',
    department: 'Capital Humano',
    jobLevel: 'Gerente',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria de Pessoas e Gestão',
    leaderId: 'ava',
    hasResult: true,
  },
  {
    id: 'marina',
    photo: 'amelie-laurent',
    name: 'Marina Duarte',
    jobTitle: 'Gerente Comercial',
    department: 'Comercial',
    jobLevel: 'Gerente',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'ava',
    hasResult: true,
  },
  {
    id: 'rafael',
    photo: 'elijah-johnson',
    name: 'Rafael Souza',
    jobTitle: 'Coordenador de CS',
    department: 'Customer Success',
    jobLevel: 'Coordenador',
    unit: 'Filial Campinas',
    region: 'Sudeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'marina',
    hasResult: true,
  },
  {
    id: 'apollo',
    photo: 'ammar-foley',
    name: 'Apollo Ogatto',
    jobTitle: 'Administrador',
    department: 'Administração',
    jobLevel: 'Coordenador',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria de Pessoas e Gestão',
    leaderId: 'carlton',
    hasResult: true,
  },
  {
    id: 'bianca',
    photo: 'aysha-becker',
    name: 'Bianca Cavalcante',
    jobTitle: 'Analista de Customer Success',
    department: 'Customer Success',
    jobLevel: 'Analista',
    unit: 'Filial Campinas',
    region: 'Sudeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'rafael',
    coleaderIds: ['apollo'],
    hasResult: true,
  },
  {
    id: 'adell',
    photo: 'andi-lane',
    name: 'A Dell',
    jobTitle: 'Analista',
    department: 'Customer Success',
    jobLevel: 'Analista',
    unit: 'Filial Recife',
    region: 'Nordeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'rafael',
    hasResult: true,
  },
  {
    id: 'amanda',
    photo: 'amanda-lowery',
    name: 'Amanda Teste',
    jobTitle: 'Advogada',
    department: 'Administração',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria de Pessoas e Gestão',
    leaderId: 'carlton',
    hasResult: false,
  },
  {
    id: 'baby',
    photo: 'archie-young',
    name: 'Baby Mario',
    jobTitle: 'Analista de Gestão',
    department: 'Administração',
    jobLevel: 'Analista',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria de Pessoas e Gestão',
    leaderId: 'carlton',
    coleaderIds: ['apollo'],
    hasResult: true,
  },
  {
    id: 'better',
    photo: 'ashton-blackwell',
    name: 'Better Stack',
    jobTitle: 'Analista de RH',
    department: 'Capital Humano',
    jobLevel: 'Analista',
    unit: 'Filial Recife',
    region: 'Nordeste',
    directorate: 'Diretoria de Pessoas e Gestão',
    leaderId: 'carlton',
    hasResult: true,
  },
  {
    id: 'bryan',
    photo: 'byron-robertson',
    name: 'Bryan Lima',
    jobTitle: 'Analista de Qualidade',
    department: 'Administrativo',
    jobLevel: 'Analista',
    unit: 'Filial Campinas',
    region: 'Sudeste',
    directorate: 'Diretoria de Pessoas e Gestão',
    leaderId: 'carlton',
    coleaderIds: ['apollo'],
    hasResult: true,
  },
  {
    id: 'caroline',
    photo: 'courtney-turner',
    name: 'Caroline Leyton',
    jobTitle: 'Purchase Analyst',
    department: 'Compras',
    jobLevel: 'Analista',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'marina',
    hasResult: true,
  },
  {
    id: 'daniel',
    photo: 'drew-cano',
    name: 'Daniel Prado',
    jobTitle: 'Executivo de Contas',
    department: 'Comercial',
    jobLevel: 'Especialista',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'marina',
    hasResult: true,
  },
  {
    id: 'elisa',
    photo: 'elisa-nishikawa',
    name: 'Elisa Moraes',
    jobTitle: 'Executiva de Contas',
    department: 'Comercial',
    jobLevel: 'Especialista',
    unit: 'Filial Recife',
    region: 'Nordeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'marina',
    coleaderIds: ['daniel'],
    hasResult: false,
  },
  {
    id: 'fabio',
    photo: 'frank-whitaker',
    name: 'Fábio Rezende',
    jobTitle: 'Analista de Customer Success',
    department: 'Customer Success',
    jobLevel: 'Analista',
    unit: 'Filial Campinas',
    region: 'Sudeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'rafael',
    hasResult: true,
  },
  {
    id: 'gabriela',
    photo: 'fleur-cook',
    name: 'Gabriela Nunes',
    jobTitle: 'Analista de Customer Success',
    department: 'Customer Success',
    jobLevel: 'Analista',
    unit: 'Filial Recife',
    region: 'Nordeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'rafael',
    coleaderIds: ['apollo'],
    hasResult: true,
  },
  {
    id: 'heitor',
    photo: 'harry-bender',
    name: 'Heitor Campos',
    jobTitle: 'Analista de Onboarding',
    department: 'Customer Success',
    jobLevel: 'Analista',
    unit: 'Filial Campinas',
    region: 'Sudeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'rafael',
    hasResult: false,
  },
  {
    id: 'isabela',
    photo: 'isla-allison',
    name: 'Isabela Ferraz',
    jobTitle: 'Analista de RH',
    department: 'Capital Humano',
    jobLevel: 'Analista',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria de Pessoas e Gestão',
    leaderId: 'carlton',
    hasResult: true,
  },
  {
    id: 'joao',
    photo: 'jonathan-kelly',
    name: 'João Batista',
    jobTitle: 'Assistente Administrativo',
    department: 'Administração',
    jobLevel: 'Assistente',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria de Pessoas e Gestão',
    leaderId: 'apollo',
    hasResult: true,
  },
  {
    id: 'karen',
    photo: 'katherine-moss',
    name: 'Karen Lopes',
    jobTitle: 'Assistente Administrativa',
    department: 'Administração',
    jobLevel: 'Assistente',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria de Pessoas e Gestão',
    leaderId: 'apollo',
    hasResult: true,
  },
  {
    id: 'lucas',
    photo: 'liam-hood',
    name: 'Lucas Teixeira',
    jobTitle: 'SDR',
    department: 'Comercial',
    jobLevel: 'Analista',
    unit: 'Filial Recife',
    region: 'Nordeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'daniel',
    hasResult: true,
  },
  {
    id: 'mariana',
    photo: 'mia-ward',
    name: 'Mariana Rocha',
    jobTitle: 'SDR',
    department: 'Comercial',
    jobLevel: 'Analista',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'daniel',
    hasResult: true,
  },
  {
    id: 'nicolas',
    photo: 'nicolas-trevino',
    name: 'Nícolas Paiva',
    jobTitle: 'Analista de Compras',
    department: 'Compras',
    jobLevel: 'Analista',
    unit: 'Matriz São Paulo',
    region: 'Sudeste',
    directorate: 'Diretoria Comercial',
    leaderId: 'marina',
    hasResult: true,
  },
  {
    id: 'olivia',
    photo: 'sienna-hewitt',
    name: 'Olívia Mendes',
    jobTitle: 'Analista de Treinamento',
    department: 'Capital Humano',
    jobLevel: 'Analista',
    unit: 'Filial Recife',
    directorate: 'Diretoria de Pessoas e Gestão',
    leaderId: 'carlton',
    hasResult: true,
  },
];

const BY_ID = new Map(PEOPLE.map((person) => [person.id, person]));

export function personById(id: string): Person | undefined {
  return BY_ID.get(id);
}

export function photoSrc(photo: string): string {
  return `/assets/avatars/${photo}.jpg`;
}

export function initialsOf(name: string): string {
  const parts = name.split(' ').filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return `${first}${last}`.toUpperCase();
}

/** Administradores comuns (não-root) · aba Administradores do compartilhamento. */
export interface Admin {
  id: string;
  name: string;
  photo: string;
  email: string;
}

export const ADMINS: Admin[] = [
  { id: 'adm-andressa', photo: 'anita-cruz', name: 'Andressa Lima', email: 'andressa.lima@cliente.com.br' },
  { id: 'adm-diogo', photo: 'dillan-nguyen', name: 'Diogo Martins', email: 'diogo.martins@cliente.com.br' },
  { id: 'adm-mariana', photo: 'rene-wells', name: 'Mariana Alves', email: 'mariana.alves@cliente.com.br' },
  { id: 'adm-gabi', photo: 'brianna-ware', name: 'Gabi Serra', email: 'gabi.serra@cliente.com.br' },
];
