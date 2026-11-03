import type { SetupLeafId } from '../../../config/navigation/routes';

/**
 * Menu do Setup · espelho do `setup.js` do ng-app (SmartLayoutSideMenu), com
 * Escolaridade entrando depois de Níveis de Cargo. O slug de cada folha mora no
 * registry (`SETUP_SUB_SLUGS` em routes.ts) e o tipo `SetupLeafId` garante que
 * nenhum item fica sem. Só Escolaridade tem tela no Nutshell; o resto abre o
 * aviso de tela ainda não migrada (`PendingSetupPage`).
 */
export interface SetupMenuItem {
  id: SetupLeafId;
  label: string;
  /** Selo "Novo" ao lado do rótulo, como no legado. */
  isNew?: boolean;
}

export interface SetupMenuGroup {
  id: string;
  label: string;
  items: SetupMenuItem[];
}

export const SETUP_MODULE_ID = 'setup';

export const SETUP_MENU: SetupMenuGroup[] = [
  {
    id: 'setup-general',
    label: 'Configurações Gerais',
    items: [
      { id: 'setup-admins', label: 'Administradores' },
      { id: 'setup-user-permissions', label: 'Permissões de Usuários' },
      { id: 'setup-inactive-users', label: 'Usuários Inativos' },
      { id: 'setup-time-zone', label: 'Fuso Horário' },
      { id: 'setup-birthday-alert', label: 'Alerta de Aniversariantes' },
      { id: 'setup-user-activity', label: 'Atividade de Usuários' },
      { id: 'setup-appearance', label: 'Aparência' },
      { id: 'setup-organization-defaults', label: 'Padrões da Organização', isNew: true },
      { id: 'setup-customize', label: 'Personalizar' },
      { id: 'setup-hierarchy-visibility', label: 'Visualização Hierárquica' },
      { id: 'setup-areas', label: 'Áreas' },
      { id: 'setup-job-titles', label: 'Cargos' },
      { id: 'setup-job-levels', label: 'Níveis de Cargo' },
      { id: 'setup-education', label: 'Escolaridade', isNew: true },
      { id: 'setup-units', label: 'Unidades' },
      { id: 'setup-boards', label: 'Diretorias' },
      { id: 'setup-regions', label: 'Regionais' },
      { id: 'setup-cells', label: 'Células' },
      { id: 'setup-work-shifts', label: 'Turnos' },
      { id: 'setup-suggestions', label: 'Sugestões' },
    ],
  },
  {
    id: 'setup-strategy',
    label: 'Estratégia',
    items: [
      { id: 'setup-mission', label: 'Missão, Visão e Valores' },
      { id: 'setup-strategic-objectives', label: 'Objetivos Estratégicos' },
      { id: 'setup-employee-results', label: 'Resultado dos Colaboradores' },
    ],
  },
  {
    id: 'setup-advanced',
    label: 'Configurações Avançadas',
    items: [
      { id: 'setup-team-management', label: 'Gestão de Equipe' },
      { id: 'setup-custom-fields', label: 'Campos Personalizados' },
      { id: 'setup-color-range', label: 'Range de Cores' },
      { id: 'setup-fiscal-year', label: 'Ano Fiscal' },
      { id: 'setup-terms-of-use', label: 'Termo de Uso' },
      { id: 'setup-account-security', label: 'Segurança de Contas' },
      { id: 'setup-welcome-email', label: 'E-mail de Boas-Vindas' },
    ],
  },
];

/**
 * Folha que `/setup` abre · a única do Setup já no Nutshell. Quando
 * Administradores (#86) entrar, passa a ser `setup-admins` (primeiro item).
 */
export const SETUP_DEFAULT_LEAF: SetupLeafId = 'setup-education';

/** Grupo da folha · o menu abre nele. */
export function groupOfLeaf(leafId: string | null): string | null {
  if (!leafId) return null;
  return SETUP_MENU.find((group) => group.items.some((item) => item.id === leafId))?.id ?? null;
}
