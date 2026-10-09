import type { IconName } from '@smartleader/ui';
import type { ProfileRole } from '../../../../contexts/ProfileContext';

/** Contrato do Smart Filter da lista de Metas · categorias, tipos e helpers
 *  compartilhados entre o Sheet, a view e o módulo. Fica fora do `.tsx` do
 *  componente pra não quebrar o Fast Refresh (arquivo de componente só exporta
 *  componentes). */

/** Um lote de importação com metas criadas · registrado pela Lista a cada carga. */
export interface ImportBatch {
  /** Id do lote · é o `importId` carimbado em cada meta criada. */
  id: string;
  /** Data e hora do lote · rótulo legível. */
  stamp: string;
  fileName: string;
  /** Quantas metas entraram por ele. */
  count: number;
}

export type FilterCategoryId =
  | 'start-month'
  | 'end-month'
  | 'fiscal-year'
  | 'group-by'
  | 'goal-type'
  | 'sectionals'
  | 'subsidiaries'
  | 'boards'
  | 'departments'
  | 'job-roles'
  | 'job-levels'
  | 'leaders'
  | 'team'
  | 'confidence'
  | 'acceptance'
  | 'mass-import';

/** Quem vê a categoria · mesma regra do filtro de produção. */
type FilterAudience = 'everyone' | 'admin-leader' | 'admin';

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterCategory {
  id: FilterCategoryId;
  label: string;
  icon: IconName;
  /** `single` = uma opção (rádio) · `multi` = várias (checkbox). */
  mode: 'single' | 'multi';
  audience: FilterAudience;
  options: FilterOption[];
  /** Valor inicial de categoria `single` · não conta como filtro aplicado. */
  defaultValue?: string;
  /** Parâmetro de URL · o filtro inteiro mora na query da Lista. */
  param: string;
}

/** Seleção por categoria · ausente ou vazio = sem filtro (ou o padrão, em
 *  categoria `single`). */
export type GoalFilters = Partial<Record<FilterCategoryId, string[]>>;

export const EMPTY_FILTERS: GoalFilters = {};

/* --- Opções ----------------------------------------------------------------
 * Fonte: o filtro de Metas em produção (ng-app, branch `stage`,
 * `components/goal/modals/SmartFilterModal.vue`) e o endpoint que o alimenta
 * (api-smartleader, `Goal/GoalFiltersController.php`). As listas fixas
 * (meses, agrupar por, filtrar por, equipe, confiança, aceite) são as de lá. As
 * que vêm da base do cliente (regionais, unidades, diretorias, áreas, cargos,
 * níveis, líderes) são mock no cenário da Atlântica. */

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const toOptions = (labels: string[]): FilterOption[] =>
  labels.map((label) => ({
    value: label
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, ''),
    label,
  }));

const MONTH_OPTIONS: FilterOption[] = MONTHS.map((label, i) => ({ value: String(i + 1), label }));

export const FILTER_CATEGORIES: FilterCategory[] = [
  {
    id: 'start-month',
    label: 'Início',
    icon: 'calendar',
    mode: 'single',
    audience: 'everyone',
    options: MONTH_OPTIONS,
    defaultValue: '1',
    param: 'start',
  },
  {
    id: 'end-month',
    label: 'Término',
    icon: 'calendar',
    mode: 'single',
    audience: 'everyone',
    options: MONTH_OPTIONS,
    defaultValue: '12',
    param: 'end',
  },
  {
    id: 'fiscal-year',
    label: 'Ano fiscal',
    icon: 'calendar-date',
    mode: 'single',
    audience: 'everyone',
    options: ['2024', '2025', '2026', '2027'].map((y) => ({ value: y, label: y })),
    defaultValue: '2026',
    param: 'year',
  },
  {
    id: 'group-by',
    label: 'Agrupar por',
    icon: 'layers-three-01',
    mode: 'single',
    audience: 'everyone',
    options: [
      { value: 'none', label: 'Nenhum' },
      { value: 'objective', label: 'Objetivo estratégico' },
      { value: 'bscType', label: 'Perspectiva BSC' },
      { value: 'responsibleGoal', label: 'Responsável' },
    ],
    defaultValue: 'none',
    param: 'group',
  },
  {
    id: 'goal-type',
    label: 'Filtrar por',
    icon: 'target-04',
    mode: 'single',
    audience: 'everyone',
    options: [
      { value: 'all', label: 'Todas' },
      { value: '5', label: 'Metas Organizacionais' },
      { value: '6', label: 'Metas Individuais' },
      { value: '1', label: 'Metas Estratégicas' },
      { value: 'overdue', label: 'Metas em Atraso' },
      { value: '2', label: 'Metas Pontuais' },
      { value: '7', label: 'Metas Cronogramas' },
      { value: '4', label: 'Metas Favoritas' },
      { value: '3', label: 'Metas Alcançadas' },
      { value: '8', label: 'Metas Não Apuradas' },
    ],
    defaultValue: 'all',
    param: 'type',
  },
  {
    id: 'sectionals',
    label: 'Regionais',
    icon: 'map-01',
    mode: 'multi',
    audience: 'admin-leader',
    options: toOptions(['Regional Nordeste', 'Regional Sudeste', 'Regional Sul']),
    param: 'sectional',
  },
  {
    id: 'subsidiaries',
    label: 'Unidades',
    icon: 'building-07',
    mode: 'multi',
    audience: 'admin-leader',
    options: toOptions([
      'Hotel Atlântica Barra',
      'Hotel Atlântica Copacabana',
      'Hotel Atlântica Salvador',
      'Hotel Atlântica Recife',
      'Hotel Atlântica Florianópolis',
    ]),
    param: 'subsidiary',
  },
  {
    id: 'boards',
    label: 'Diretorias',
    icon: 'building-02',
    mode: 'multi',
    audience: 'admin-leader',
    options: toOptions(['Diretoria Comercial', 'Diretoria de Operações', 'Diretoria Financeira', 'Diretoria de Pessoas']),
    param: 'board',
  },
  {
    id: 'departments',
    label: 'Áreas',
    icon: 'dataflow-03',
    mode: 'multi',
    audience: 'admin-leader',
    options: toOptions(['Hospedagem', 'Alimentos e Bebidas', 'Eventos', 'Governança', 'Manutenção', 'Vendas']),
    param: 'department',
  },
  {
    id: 'job-roles',
    label: 'Cargos',
    icon: 'briefcase-01',
    mode: 'multi',
    audience: 'admin-leader',
    options: toOptions([
      'Gerente Geral',
      'Gerente de A&B',
      'Gerente de Hospedagem',
      'Coordenador de Recepção',
      'Executivo de Vendas',
    ]),
    param: 'role',
  },
  {
    id: 'job-levels',
    label: 'Níveis de Cargos',
    icon: 'bar-chart-10',
    mode: 'multi',
    audience: 'admin-leader',
    options: toOptions(['Estratégico', 'Tático', 'Operacional']),
    param: 'level',
  },
  {
    id: 'leaders',
    label: 'Líderes',
    icon: 'users-01',
    mode: 'multi',
    audience: 'admin-leader',
    options: toOptions([
      'Ana Pereira da Silva',
      'João Carlos Menezes',
      'Marcos Antônio Oliveira',
      'Paula Regina Fonseca',
      'Sônia Maria Albuquerque',
    ]),
    param: 'leader',
  },
  {
    id: 'team',
    label: 'Equipe',
    icon: 'users-02',
    mode: 'single',
    audience: 'admin',
    options: [
      { value: 'all', label: 'Todos' },
      { value: 'coleds', label: 'Coliderados' },
      { value: 'directTeam', label: 'Equipe Direta' },
      { value: 'indirectTeam', label: 'Equipe Indireta' },
    ],
    defaultValue: 'all',
    param: 'team',
  },
  {
    id: 'confidence',
    label: 'Nível de Confiança',
    icon: 'thumbs-up',
    mode: 'multi',
    audience: 'admin-leader',
    options: [
      { value: 'high', label: 'Confiança Alta' },
      { value: 'average', label: 'Confiança Média' },
      { value: 'low', label: 'Confiança Baixa' },
      { value: 'none', label: 'Sem Confiança' },
    ],
    param: 'confidence',
  },
  {
    /* Em produção só aparece quando o cliente exige aceite com assinatura
       (`request_goal_acceptance_with_signature`) · aqui fica sempre visível. */
    id: 'acceptance',
    label: 'Aceite',
    icon: 'edit-05',
    mode: 'single',
    audience: 'everyone',
    options: [
      { value: 'any', label: 'Todos' },
      { value: 'pending', label: 'Pendente de assinatura' },
      { value: 'refused', label: 'Rejeitado' },
      { value: 'accepted', label: 'Aprovado' },
    ],
    defaultValue: 'any',
    param: 'acceptance',
  },
];

const BATCH_PARAM = 'batch';

/** "Metas em massa" · opções dinâmicas, vêm dos lotes importados na sessão. */
export function massImportCategory(batches: ImportBatch[]): FilterCategory {
  return {
    id: 'mass-import',
    label: 'Metas em massa',
    icon: 'upload-01',
    mode: 'multi',
    audience: 'admin',
    options: batches.map((b) => ({
      value: b.id,
      label: `${b.stamp} · ${b.fileName} · ${b.count} ${b.count === 1 ? 'meta' : 'metas'}`,
    })),
    param: BATCH_PARAM,
  };
}

const AUDIENCE_OF: Record<FilterAudience, ProfileRole[]> = {
  everyone: ['superadmin', 'admin', 'leader', 'collaborator'],
  'admin-leader': ['superadmin', 'admin', 'leader'],
  admin: ['superadmin', 'admin'],
};

/** Categorias que o perfil vê, na ordem do filtro de produção, com "Metas em
 *  massa" no fim. */
export function categoriesFor(profile: ProfileRole, batches: ImportBatch[]): FilterCategory[] {
  return [...FILTER_CATEGORIES, massImportCategory(batches)].filter((c) =>
    AUDIENCE_OF[c.audience].includes(profile),
  );
}

/** Seleção efetiva · em `single`, cai no padrão quando nada foi escolhido. */
export function selectionOf(filters: GoalFilters, category: FilterCategory): string[] {
  const picked = filters[category.id] ?? [];
  if (category.mode === 'single' && picked.length === 0 && category.defaultValue) {
    return [category.defaultValue];
  }
  return picked;
}

/** A categoria está fora do padrão? `single` diferente do default, `multi` com
 *  alguma opção marcada. */
export function isCategoryActive(filters: GoalFilters, category: FilterCategory): boolean {
  const picked = filters[category.id] ?? [];
  if (picked.length === 0) return false;
  return category.mode === 'multi' || picked[0] !== category.defaultValue;
}

/** Quantas categorias estão aplicadas · alimenta o contador do botão. */
export function activeFilterCount(filters: GoalFilters, categories: FilterCategory[]): number {
  return categories.filter((c) => isCategoryActive(filters, c)).length;
}

/** Só o que difere do padrão vai pra URL · `?batch=<id>&leader=<slug>`. O filtro
 *  mora na URL (invariante #16): o link copiado abre a Lista já recortada. */
export function filtersFromParams(params: URLSearchParams, categories: FilterCategory[]): GoalFilters {
  const filters: GoalFilters = {};
  categories.forEach((c) => {
    const values = params.getAll(c.param);
    if (values.length > 0) filters[c.id] = c.mode === 'single' ? values.slice(0, 1) : values;
  });
  return filters;
}

export function paramsFromFilters(filters: GoalFilters, categories: FilterCategory[]): URLSearchParams {
  const params = new URLSearchParams();
  categories.forEach((c) => {
    if (!isCategoryActive(filters, c)) return;
    (filters[c.id] ?? []).forEach((value) => params.append(c.param, value));
  });
  return params;
}
