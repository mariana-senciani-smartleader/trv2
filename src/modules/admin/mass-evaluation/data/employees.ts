import type { Employee } from '../types';

/* Quadro fictício de colaboradores · base para avaliadores e avaliados.

   Hierarquia em três níveis (diretoria → gestores → equipes) para que as
   automações de relação (Líder > Equipe, Pares, N2...) tenham o que gerar. */

const AVATAR_COLORS = [
  'var(--sl-brand-500)',
  'var(--sl-success-500)',
  'var(--sl-warning-500)',
  'var(--sl-error-500)',
  'var(--sl-gray-500)',
];

type Seed = Omit<Employee, 'avatarColor'>;

const SEEDS: Seed[] = [
  { id: 'emp-1', name: 'Helena Duarte', jobRole: 'Diretora de Operações', jobLevel: 'Diretoria', department: 'Operações', unit: 'Matriz São Paulo', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2016-03-14', leaderId: null },
  { id: 'emp-2', name: 'Rafael Monteiro', jobRole: 'Diretor Comercial', jobLevel: 'Diretoria', department: 'Comercial', unit: 'Matriz São Paulo', board: 'Diretoria Comercial', regional: 'Sudeste', admissionDate: '2018-07-02', leaderId: null },

  { id: 'emp-3', name: 'Camila Rocha', jobRole: 'Gerente de Produção', jobLevel: 'Gerência', department: 'Produção', unit: 'Fábrica Campinas', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2019-02-11', leaderId: 'emp-1' },
  { id: 'emp-4', name: 'Bruno Carvalho', jobRole: 'Gerente de Logística', jobLevel: 'Gerência', department: 'Logística', unit: 'CD Curitiba', board: 'Diretoria de Operações', regional: 'Sul', admissionDate: '2020-05-18', leaderId: 'emp-1' },
  { id: 'emp-5', name: 'Juliana Farias', jobRole: 'Gerente de Vendas', jobLevel: 'Gerência', department: 'Vendas', unit: 'Filial Recife', board: 'Diretoria Comercial', regional: 'Nordeste', admissionDate: '2017-09-04', leaderId: 'emp-2' },
  { id: 'emp-6', name: 'Diego Almeida', jobRole: 'Gerente de Marketing', jobLevel: 'Gerência', department: 'Marketing', unit: 'Matriz São Paulo', board: 'Diretoria Comercial', regional: 'Sudeste', admissionDate: '2021-01-25', leaderId: 'emp-2' },

  { id: 'emp-7', name: 'Ana Beatriz Lima', jobRole: 'Supervisora de Produção', jobLevel: 'Coordenação', department: 'Produção', unit: 'Fábrica Campinas', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2021-08-09', leaderId: 'emp-3' },
  { id: 'emp-8', name: 'Marcos Vieira', jobRole: 'Operador de Máquinas', jobLevel: 'Operacional', department: 'Produção', unit: 'Fábrica Campinas', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2022-03-21', leaderId: 'emp-3' },
  { id: 'emp-9', name: 'Patrícia Nogueira', jobRole: 'Operadora de Máquinas', jobLevel: 'Operacional', department: 'Produção', unit: 'Fábrica Campinas', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2023-06-12', leaderId: 'emp-3' },
  { id: 'emp-10', name: 'Thiago Mendes', jobRole: 'Técnico de Qualidade', jobLevel: 'Técnico', department: 'Produção', unit: 'Fábrica Campinas', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2020-11-03', leaderId: 'emp-3' },
  { id: 'emp-11', name: 'Larissa Pinto', jobRole: 'Analista de PCP', jobLevel: 'Analista', department: 'Produção', unit: 'Fábrica Campinas', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2024-01-15', leaderId: 'emp-3' },
  { id: 'emp-12', name: 'Gustavo Ribeiro', jobRole: 'Operador de Máquinas', jobLevel: 'Operacional', department: 'Produção', unit: 'Fábrica Campinas', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2025-04-07', leaderId: 'emp-3' },

  { id: 'emp-13', name: 'Fernanda Costa', jobRole: 'Coordenadora de Logística', jobLevel: 'Coordenação', department: 'Logística', unit: 'CD Curitiba', board: 'Diretoria de Operações', regional: 'Sul', admissionDate: '2021-10-18', leaderId: 'emp-4' },
  { id: 'emp-14', name: 'Rodrigo Santos', jobRole: 'Conferente', jobLevel: 'Operacional', department: 'Logística', unit: 'CD Curitiba', board: 'Diretoria de Operações', regional: 'Sul', admissionDate: '2022-07-25', leaderId: 'emp-4' },
  { id: 'emp-15', name: 'Aline Barbosa', jobRole: 'Assistente de Logística', jobLevel: 'Assistente', department: 'Logística', unit: 'CD Curitiba', board: 'Diretoria de Operações', regional: 'Sul', admissionDate: '2023-02-06', leaderId: 'emp-4' },
  { id: 'emp-16', name: 'Felipe Araújo', jobRole: 'Motorista', jobLevel: 'Operacional', department: 'Logística', unit: 'CD Curitiba', board: 'Diretoria de Operações', regional: 'Sul', admissionDate: '2019-12-02', leaderId: 'emp-4' },
  { id: 'emp-17', name: 'Mariana Teixeira', jobRole: 'Analista de Logística', jobLevel: 'Analista', department: 'Logística', unit: 'CD Curitiba', board: 'Diretoria de Operações', regional: 'Sul', admissionDate: '2024-08-19', leaderId: 'emp-4' },
  { id: 'emp-18', name: 'Leonardo Gomes', jobRole: 'Conferente', jobLevel: 'Operacional', department: 'Logística', unit: null, board: 'Diretoria de Operações', regional: 'Sul', admissionDate: '2025-09-01', leaderId: 'emp-4' },

  { id: 'emp-19', name: 'Beatriz Cardoso', jobRole: 'Coordenadora de Vendas', jobLevel: 'Coordenação', department: 'Vendas', unit: 'Filial Recife', board: 'Diretoria Comercial', regional: 'Nordeste', admissionDate: '2020-04-13', leaderId: 'emp-5' },
  { id: 'emp-20', name: 'Lucas Martins', jobRole: 'Executivo de Contas', jobLevel: 'Analista', department: 'Vendas', unit: 'Filial Recife', board: 'Diretoria Comercial', regional: 'Nordeste', admissionDate: '2021-06-28', leaderId: 'emp-5' },
  { id: 'emp-21', name: 'Carolina Freitas', jobRole: 'Executiva de Contas', jobLevel: 'Analista', department: 'Vendas', unit: 'Filial Recife', board: 'Diretoria Comercial', regional: 'Nordeste', admissionDate: '2022-10-10', leaderId: 'emp-5' },
  { id: 'emp-22', name: 'Vinícius Moraes', jobRole: 'Vendedor Interno', jobLevel: 'Assistente', department: 'Vendas', unit: 'Filial Salvador', board: 'Diretoria Comercial', regional: 'Nordeste', admissionDate: '2023-03-27', leaderId: 'emp-5' },
  { id: 'emp-23', name: 'Isabela Correia', jobRole: 'Vendedora Interna', jobLevel: 'Assistente', department: 'Vendas', unit: 'Filial Salvador', board: 'Diretoria Comercial', regional: 'Nordeste', admissionDate: '2024-05-06', leaderId: 'emp-5' },
  { id: 'emp-24', name: 'Eduardo Pires', jobRole: 'Executivo de Contas', jobLevel: 'Analista', department: 'Vendas', unit: 'Filial Salvador', board: 'Diretoria Comercial', regional: 'Nordeste', admissionDate: '2019-08-19', leaderId: 'emp-5' },

  { id: 'emp-25', name: 'Natália Ramos', jobRole: 'Coordenadora de Marketing', jobLevel: 'Coordenação', department: 'Marketing', unit: 'Matriz São Paulo', board: 'Diretoria Comercial', regional: 'Sudeste', admissionDate: '2022-01-17', leaderId: 'emp-6' },
  { id: 'emp-26', name: 'Pedro Henrique Dias', jobRole: 'Analista de Marketing', jobLevel: 'Analista', department: 'Marketing', unit: 'Matriz São Paulo', board: 'Diretoria Comercial', regional: 'Sudeste', admissionDate: '2023-09-11', leaderId: 'emp-6' },
  { id: 'emp-27', name: 'Gabriela Moreira', jobRole: 'Designer', jobLevel: 'Analista', department: 'Marketing', unit: 'Matriz São Paulo', board: 'Diretoria Comercial', regional: 'Sudeste', admissionDate: '2024-02-19', leaderId: 'emp-6' },
  { id: 'emp-28', name: 'André Lopes', jobRole: 'Analista de Mídias', jobLevel: 'Analista', department: 'Marketing', unit: 'Matriz São Paulo', board: 'Diretoria Comercial', regional: 'Sudeste', admissionDate: '2025-06-02', leaderId: 'emp-6' },

  { id: 'emp-29', name: 'Renata Azevedo', jobRole: 'Analista de Produção', jobLevel: 'Analista', department: 'Produção', unit: 'Fábrica Campinas', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2022-11-14', leaderId: 'emp-7' },
  { id: 'emp-30', name: 'Samuel Castro', jobRole: 'Operador de Empilhadeira', jobLevel: 'Operacional', department: 'Produção', unit: 'Fábrica Campinas', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2023-04-24', leaderId: 'emp-7' },
  { id: 'emp-31', name: 'Letícia Batista', jobRole: 'Auxiliar de Produção', jobLevel: 'Operacional', department: 'Produção', unit: 'Fábrica Campinas', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2025-01-13', leaderId: 'emp-7' },
  { id: 'emp-32', name: 'Otávio Cunha', jobRole: 'Auxiliar de Produção', jobLevel: 'Operacional', department: 'Produção', unit: 'Fábrica Campinas', board: 'Diretoria de Operações', regional: 'Sudeste', admissionDate: '2024-10-28', leaderId: 'emp-7' },

  { id: 'emp-33', name: 'Priscila Machado', jobRole: 'Assistente de Logística', jobLevel: 'Assistente', department: 'Logística', unit: 'CD Curitiba', board: 'Diretoria de Operações', regional: 'Sul', admissionDate: '2023-08-07', leaderId: 'emp-13' },
  { id: 'emp-34', name: 'Caio Fernandes', jobRole: 'Conferente', jobLevel: 'Operacional', department: 'Logística', unit: 'CD Curitiba', board: 'Diretoria de Operações', regional: 'Sul', admissionDate: '2024-12-09', leaderId: 'emp-13' },
  { id: 'emp-35', name: 'Débora Rezende', jobRole: 'Auxiliar de Expedição', jobLevel: 'Operacional', department: 'Logística', unit: 'CD Curitiba', board: 'Diretoria de Operações', regional: 'Sul', admissionDate: '2025-03-17', leaderId: 'emp-13' },

  { id: 'emp-36', name: 'Henrique Souza', jobRole: 'Vendedor Externo', jobLevel: 'Analista', department: 'Vendas', unit: 'Filial Recife', board: 'Diretoria Comercial', regional: 'Nordeste', admissionDate: '2021-12-06', leaderId: 'emp-19' },
  { id: 'emp-37', name: 'Tatiane Borges', jobRole: 'Vendedora Externa', jobLevel: 'Analista', department: 'Vendas', unit: 'Filial Recife', board: 'Diretoria Comercial', regional: 'Nordeste', admissionDate: '2022-05-30', leaderId: 'emp-19' },
  { id: 'emp-38', name: 'Matheus Oliveira', jobRole: 'Assistente Comercial', jobLevel: 'Assistente', department: 'Vendas', unit: 'Filial Recife', board: 'Diretoria Comercial', regional: 'Nordeste', admissionDate: '2024-07-15', leaderId: 'emp-19' },
  { id: 'emp-39', name: 'Sabrina Melo', jobRole: 'Assistente Comercial', jobLevel: 'Assistente', department: 'Vendas', unit: null, board: 'Diretoria Comercial', regional: 'Nordeste', admissionDate: '2025-07-21', leaderId: 'emp-19' },
  { id: 'emp-40', name: 'Ricardo Tavares', jobRole: 'Analista de Marketing', jobLevel: 'Analista', department: 'Marketing', unit: 'Matriz São Paulo', board: 'Diretoria Comercial', regional: 'Sudeste', admissionDate: '2023-11-20', leaderId: 'emp-25' },
];

/* Fotos da biblioteca de avatares do DS (a mesma do NutBook · `apps/nutbook/public/assets/avatars`),
   copiadas em `public/assets/avatars/` · uma por pessoa, coerente com o nome. */
const PHOTOS: Record<string, string> = {
  'emp-1': 'amelie-laurent', // Helena Duarte
  'emp-2': 'ammar-foley', // Rafael Monteiro
  'emp-3': 'anita-cruz', // Camila Rocha
  'emp-4': 'archie-young', // Bruno Carvalho
  'emp-5': 'ava-wright', // Juliana Farias
  'emp-6': 'elijah-johnson', // Diego Almeida
  'emp-7': 'aysha-becker', // Ana Beatriz Lima
  'emp-8': 'nikolas-gibbons', // Marcos Vieira
  'emp-9': 'brianna-ware', // Patrícia Nogueira
  'emp-10': 'abraham-baker', // Thiago Mendes
  'emp-11': 'courtney-turner', // Larissa Pinto
  'emp-12': 'alec-whitten', // Gustavo Ribeiro
  'emp-13': 'fleur-cook', // Fernanda Costa
  'emp-14': 'ali-mahdi', // Rodrigo Santos
  'emp-15': 'katherine-moss', // Aline Barbosa
  'emp-16': 'ashwin-santiago', // Felipe Araújo
  'emp-17': 'mia-ward', // Mariana Teixeira
  'emp-18': 'byron-robertson', // Leonardo Gomes
  'emp-19': 'sienna-hewitt', // Beatriz Cardoso
  'emp-20': 'eduard-franz', // Lucas Martins
  'emp-21': 'caitlyn-king', // Carolina Freitas
  'emp-22': 'ethan-campbell', // Vinícius Moraes
  'emp-23': 'lana', // Isabela Correia
  'emp-24': 'frank-whitaker', // Eduardo Pires
  'emp-25': 'natali', // Natália Ramos
  'emp-26': 'harry-bender', // Pedro Henrique Dias
  'emp-27': 'demi', // Gabriela Moreira
  'emp-28': 'jackson-reed', // André Lopes
  'emp-29': 'candice', // Renata Azevedo
  'emp-30': 'james-dunn', // Samuel Castro
  'emp-31': 'sophia-perez', // Letícia Batista
  'emp-32': 'jonathan-kelly', // Otávio Cunha
  'emp-33': 'zoe-silva', // Priscila Machado
  'emp-34': 'owen-garcia', // Caio Fernandes
  'emp-35': 'isla-allison', // Débora Rezende
  'emp-36': 'liam-hood', // Henrique Souza
  'emp-37': 'lucy-bond', // Tatiane Borges
  'emp-38': 'marco-kelly', // Matheus Oliveira
  'emp-39': 'kate-morrison', // Sabrina Melo
  'emp-40': 'noah-pierre', // Ricardo Tavares
};

export const EMPLOYEES: Employee[] = SEEDS.map((seed, i) => ({
  ...seed,
  avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
  avatarUrl: PHOTOS[seed.id] ? `/assets/avatars/${PHOTOS[seed.id]}.jpg` : undefined,
}));

const BY_ID = new Map(EMPLOYEES.map((e) => [e.id, e]));

export function findEmployee(id: string): Employee | undefined {
  return BY_ID.get(id);
}

export function initialsOf(name: string): string {
  const parts = name.split(' ').filter(Boolean);
  const first = parts[0]?.charAt(0) ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
  return `${first}${last}`.toUpperCase();
}
