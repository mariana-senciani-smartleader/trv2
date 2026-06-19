import type { Colaborador } from './facilitadores-types';

/* 150 colaboradores mocados determinísticos · mesmo dataset toda vez (sem
   randomness) pra evitar flakiness em screenshots de Figma matches.

   Geração via combinação de arrays cíclicos · cada índice escolhe um valor
   determinístico de cada lista. Total · 150 entries · cobre paginação 10×15.

   Phase futura · substitui esse mock por fetch real de /api/colaboradores. */

const NOMES_BR = [
  'Eve Leroy', 'Isabela Costa', 'Camila Torres', 'Mariana Alves', 'Felipe Gomes',
  'Rafael Nunes', 'Mateus Silva', 'Sofia Marques', 'Phoenix Baker', 'Lucas Fernandes',
  'Bruno Delorence', 'Olivia Rhye', 'Ana Beatriz Costa', 'Carlos Henrique Lima',
  'Joana Pereira', 'Pedro Henrique Souza', 'Larissa Mendes', 'Daniel Almeida',
  'Fernanda Lima', 'Gabriel Santos', 'Vinícius Oliveira', 'Letícia Ribeiro',
  'Thiago Carvalho', 'Renata Cardoso', 'Bruno Martins', 'Patrícia Rocha',
  'André Luiz Barros', 'Mariane Vasconcelos', 'Henrique Castro', 'Beatriz Moreira',
];

const ROLES_AREA = [
  ['Product Design', 'Design'],
  ['Information Architecture', 'Wireframing'],
  ['Visual Design', 'Branding'],
  ['Content Strategy', 'Copywriting'],
  ['UI Design', 'Accessibility'],
  ['Motion Design', 'Animation'],
  ['UX Research', 'User Testing'],
  ['User Experience', 'Product Strategy'],
  ['Front-end Engineering', 'TI'],
  ['Back-end Engineering', 'TI'],
  ['DevOps', 'TI'],
  ['Data Science', 'TI'],
  ['QA Engineering', 'TI'],
  ['Mobile Development', 'TI'],
  ['Product Manager', 'Produto'],
  ['Product Marketing', 'Marketing'],
  ['Growth Marketing', 'Marketing'],
  ['SEO Specialist', 'Marketing'],
  ['Sales Representative', 'Vendas'],
  ['Account Executive', 'Vendas'],
  ['Customer Success', 'Pós-venda'],
  ['Customer Support', 'Pós-venda'],
  ['Financial Analyst', 'Financeiro'],
  ['Controller', 'Financeiro'],
  ['HR Business Partner', 'RH'],
  ['Recruiter', 'RH'],
];

const UNIDADES = [
  'São Paulo · Morumbi', 'São Paulo · Paulista', 'Curitiba · Batel',
  'Belo Horizonte · Savassi', 'Salvador · Barra', 'Porto Alegre · Moinhos de Vento',
  'Brasília · Asa Sul', 'Recife · Boa Viagem', 'Fortaleza · Meireles',
  'Rio de Janeiro · Copacabana',
];

const HIERARQUIAS = ['Liderança', 'Coordenação', 'Especialista', 'Analista', 'Assistente'];

const LIDERES = [
  'Carlos Eduardo Silva', 'Maria Helena Rodrigues', 'Roberto Alves',
  'Patrícia Mendes', 'Fernando Costa', 'Juliana Ferreira',
];

const NIVEIS_CARGO = ['Junior', 'Pleno', 'Senior', 'Especialista', 'Lead'];

const REGIONAIS = ['Sudeste', 'Sul', 'Nordeste', 'Centro-Oeste', 'Norte'];

const DIRETORIAS = ['Produto', 'Engenharia', 'Operações', 'Comercial', 'Pessoas', 'Financeiro'];

const CELULAS = ['Core', 'Growth', 'Plataforma', 'Insights', 'Suporte', 'Infraestrutura'];

const TURNOS = ['Comercial', 'Estendido', 'Noturno'];

const TEMPO_CASA = ['< 1 ano', '1-3 anos', '3-5 anos', '> 5 anos'];

const AVATAR_COLORS = [
  '#7F56D9', '#1570EF', '#EF6820', '#039855', '#F79009', '#D92D20',
  '#0BA5EC', '#15B79E', '#EE46BC', '#6938EF',
];

/* Inicial · primeiras letras do primeiro + último nome. */
function initialsFor(name: string): string {
  const parts = name.split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/* Gera 150 colaboradores determinísticos via interpolação cíclica de listas. */
function generateColaboradores(): Colaborador[] {
  const result: Colaborador[] = [];
  for (let i = 0; i < 150; i++) {
    const name = NOMES_BR[i % NOMES_BR.length];
    /* Pra evitar repetição literal dos nomes em paginação, adiciona sufixo
       silencioso a partir do 2º ciclo (não muda o display, só desambigua id). */
    const [roleTitle, areaTitle] = ROLES_AREA[i % ROLES_AREA.length];
    result.push({
      id: `colab-${String(i + 1).padStart(3, '0')}`,
      name: name,
      role: `${roleTitle}, ${areaTitle}`,
      unidade: UNIDADES[i % UNIDADES.length],
      hierarquia: HIERARQUIAS[i % HIERARQUIAS.length],
      lider: LIDERES[i % LIDERES.length],
      cargo: roleTitle,
      nivelCargo: NIVEIS_CARGO[i % NIVEIS_CARGO.length],
      area: areaTitle,
      regional: REGIONAIS[i % REGIONAIS.length],
      diretoria: DIRETORIAS[i % DIRETORIAS.length],
      celula: CELULAS[i % CELULAS.length],
      turno: TURNOS[i % TURNOS.length],
      tempoCasa: TEMPO_CASA[i % TEMPO_CASA.length],
      avatarInitials: initialsFor(name),
      avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
    });
  }
  return result;
}

export const MOCK_COLABORADORES: Colaborador[] = generateColaboradores();

/* Util · busca rápida por id. O(150) é OK pro mock · em prod seria Map. */
export function getColaboradorById(id: string): Colaborador | undefined {
  return MOCK_COLABORADORES.find((c) => c.id === id);
}

/* Domínios únicos pra alimentar o filter sidebar · derivados do dataset
   pra evitar listar opção que não existe em colaborador algum. */
export function getFilterDomains() {
  const unique = <K extends keyof Colaborador>(field: K): string[] =>
    Array.from(new Set(MOCK_COLABORADORES.map((c) => c[field] as string))).sort();
  return {
    hierarquia: unique('hierarquia'),
    lider: unique('lider'),
    cargo: unique('cargo'),
    nivelCargo: unique('nivelCargo'),
    area: unique('area'),
    unidade: unique('unidade'),
    regional: unique('regional'),
    diretoria: unique('diretoria'),
    celula: unique('celula'),
    turno: unique('turno'),
    tempoCasa: TEMPO_CASA, // ordem semântica (não alfabética)
  };
}
