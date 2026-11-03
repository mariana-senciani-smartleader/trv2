/**
 * Menu do Setup · espelho do `setup.js` do ng-app (SmartLayoutSideMenu), com
 * Escolaridade entrando depois de Níveis de Cargo. Cada item vira
 * `/setup/<slug>`; só Escolaridade tem tela no Nutshell, o resto abre o aviso
 * de tela ainda não migrada (`PendingSetupPage`).
 */
export interface SetupMenuItem {
  slug: string;
  label: string;
  /** Selo "Novo" ao lado do rótulo, como no legado. */
  isNew?: boolean;
}

export interface SetupMenuGroup {
  id: string;
  label: string;
  items: SetupMenuItem[];
}

export const SETUP_MENU: SetupMenuGroup[] = [
  {
    id: 'general',
    label: 'Configurações Gerais',
    items: [
      { slug: 'admins', label: 'Administradores' },
      { slug: 'user-permissions', label: 'Permissões de Usuários' },
      { slug: 'inactive-users', label: 'Usuários Inativos' },
      { slug: 'time-zone', label: 'Fuso Horário' },
      { slug: 'birthday-alert', label: 'Alerta de Aniversariantes' },
      { slug: 'user-activity', label: 'Atividade de Usuários' },
      { slug: 'appearance', label: 'Aparência' },
      { slug: 'organization-defaults', label: 'Padrões da Organização', isNew: true },
      { slug: 'customize', label: 'Personalizar' },
      { slug: 'hierarchy-visibility', label: 'Visualização Hierárquica' },
      { slug: 'areas', label: 'Áreas' },
      { slug: 'job-titles', label: 'Cargos' },
      { slug: 'job-levels', label: 'Níveis de Cargo' },
      { slug: 'education', label: 'Escolaridade', isNew: true },
      { slug: 'units', label: 'Unidades' },
      { slug: 'boards', label: 'Diretorias' },
      { slug: 'regions', label: 'Regionais' },
      { slug: 'cells', label: 'Células' },
      { slug: 'work-shifts', label: 'Turnos' },
      { slug: 'suggestions', label: 'Sugestões' },
    ],
  },
  {
    id: 'strategy',
    label: 'Estratégia',
    items: [
      { slug: 'mission', label: 'Missão, Visão e Valores' },
      { slug: 'strategic-objectives', label: 'Objetivos Estratégicos' },
      { slug: 'employee-results', label: 'Resultado dos Colaboradores' },
    ],
  },
  {
    id: 'advanced',
    label: 'Configurações Avançadas',
    items: [
      { slug: 'team-management', label: 'Gestão de Equipe' },
      { slug: 'custom-fields', label: 'Campos Personalizados' },
      { slug: 'color-range', label: 'Range de Cores' },
      { slug: 'fiscal-year', label: 'Ano Fiscal' },
      { slug: 'terms-of-use', label: 'Termo de Uso' },
      { slug: 'account-security', label: 'Segurança de Contas' },
      { slug: 'welcome-email', label: 'E-mail de Boas-Vindas' },
    ],
  },
];

/** Tela que `/setup` abre · a única do Setup já no Nutshell. */
export const DEFAULT_SETUP_SLUG = 'education';

export function findSetupItem(slug: string | undefined): SetupMenuItem | null {
  if (!slug) return null;
  for (const group of SETUP_MENU) {
    const item = group.items.find((candidate) => candidate.slug === slug);
    if (item) return item;
  }
  return null;
}

export function groupOfSlug(slug: string | undefined): string | null {
  if (!slug) return null;
  return SETUP_MENU.find((group) => group.items.some((item) => item.slug === slug))?.id ?? null;
}
