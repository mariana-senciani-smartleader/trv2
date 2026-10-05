/* Segmentação organizacional · fonte única compartilhada entre módulos.
 *
 * Originalmente vivia em `modules/admin/recrutamento/data/mockColaboradores.ts`
 * + `facilitadores-types.ts`. Extraído pra cá porque 2+ módulos consomem
 * (Recrutamento · facilitadores; Universidade Corporativa · segmentação de
 * academias). O Recrutamento re-exporta daqui, então seus imports continuam
 * intactos (zero mudança de comportamento).
 *
 * Dados mocados determinísticos · mesmo dataset toda vez (sem randomness) pra
 * evitar flakiness em screenshots de Figma matches. Phase futura substitui por
 * fetch real de /api/colaboradores.
 */

/** Colaborador · funcionário da empresa (linha do dataset de segmentação). */
export interface Colaborador {
  id: string;
  name: string;
  role: string; // "Product Design, Design"
  unidade: string; // "São Paulo · Morumbi"
  /* Campos pra filter sidebar · matches Figma "Hierarquia, Líderes, Cargos,
     Nível de cargo, Áreas, Unidades, Regionais, Diretorias, Células, Turnos,
     Tempo de casa, Tempo de cargo". */
  hierarquia: string;
  lider: string;
  cargo: string;
  nivelCargo: string;
  area: string;
  regional: string;
  diretoria: string;
  celula: string;
  turno: string;
  tempoCasa: string; // bucket: '< 1 ano' | '1-3 anos' | '3-5 anos' | '> 5 anos'
  tempoCargo: string; // tempo no cargo atual · mesmos buckets
  avatarInitials: string;
  avatarColor?: string;
}

/** Dimensões de segmentação organizacional filtráveis. */
export type SegmentDimension =
  | 'hierarquia'
  | 'lider'
  | 'cargo'
  | 'nivelCargo'
  | 'area'
  | 'unidade'
  | 'regional'
  | 'diretoria'
  | 'celula'
  | 'turno'
  | 'tempoCasa'
  | 'tempoCargo';

/** Metadados de cada dimensão (label PT-BR + singular) · fonte única pra montar
 *  os controles de filtro em qualquer módulo, na ordem canônica do Figma. */
export const SEGMENT_DIMENSIONS: { id: SegmentDimension; label: string; singular: string }[] = [
  { id: 'hierarquia', label: 'Hierarquia', singular: 'hierarquia' },
  { id: 'lider', label: 'Líderes', singular: 'líder' },
  { id: 'cargo', label: 'Cargos', singular: 'cargo' },
  { id: 'nivelCargo', label: 'Nível de cargo', singular: 'nível' },
  { id: 'area', label: 'Áreas', singular: 'área' },
  { id: 'unidade', label: 'Unidades', singular: 'unidade' },
  { id: 'regional', label: 'Regionais', singular: 'regional' },
  { id: 'diretoria', label: 'Diretorias', singular: 'diretoria' },
  { id: 'celula', label: 'Células', singular: 'célula' },
  { id: 'turno', label: 'Turnos', singular: 'turno' },
  { id: 'tempoCasa', label: 'Tempo de casa', singular: 'tempo de casa' },
  { id: 'tempoCargo', label: 'Tempo de cargo', singular: 'tempo de cargo' },
];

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
const TEMPO_CARGO = TEMPO_CASA;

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

/** Perfil visual de um líder (filtro "Líderes" · foto + iniciais). */
export interface LeaderOption {
  name: string
  avatarUrl: string
  initials: string
  color: string
}

/** Metadados dos líderes do mock · fotos locais do kit de avatares. */
export function getLeaderOptions(): LeaderOption[] {
  return LIDERES.map((name, i) => ({
    name,
    avatarUrl: `/assets/images/smartapps/jornada/avatars/avatar-${String(i % 20).padStart(2, "0")}.png`,
    initials: initialsFor(name),
    color: AVATAR_COLORS[i % AVATAR_COLORS.length],
  }))
}

export function getLeaderOption(name: string): LeaderOption | undefined {
  return getLeaderOptions().find((l) => l.name === name)
}

/* Gera 150 colaboradores determinísticos via interpolação cíclica de listas. */
function generateColaboradores(): Colaborador[] {
  const result: Colaborador[] = [];
  for (let i = 0; i < 150; i++) {
    const name = NOMES_BR[i % NOMES_BR.length];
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
      // Offset pra não espelhar sempre o mesmo bucket de tempo de casa.
      tempoCargo: TEMPO_CARGO[(i + 2) % TEMPO_CARGO.length],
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
export function getFilterDomains(): Record<SegmentDimension, string[]> {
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
    tempoCargo: TEMPO_CARGO,
  };
}
