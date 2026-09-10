import type { EvaluationSettings, PermissionLevel, SettingSection } from '../types';

/** Opções do select de nível · ordem do produto (mais permissivo → menos). */
export const PERMISSION_LEVEL_OPTIONS: { value: PermissionLevel; label: string }[] = [
  { value: 'allowed', label: 'Permitido' },
  { value: 'own-only', label: 'Somente criação própria' },
  { value: 'denied', label: 'Não permitido' },
];

/**
 * Definição declarativa do drawer de Configurações do ciclo avaliativo · cada
 * item declara seu controle (`toggle` ou `level`), ícone e copy. Item novo é uma
 * entrada aqui, sem condicional na UI.
 */
export const SETTING_SECTIONS: SettingSection[] = [
  {
    id: 'display',
    items: [
      {
        key: 'show-performance-scale',
        control: 'toggle',
        title: 'Exibir escala de desempenho nos indicadores de avaliação',
        description:
          'Exibe a escala de desempenho nos indicadores de avaliação. Afeta os indicadores em relatórios de avaliações, matrizes e perfil individual.',
      },
    ],
  },
  {
    id: 'common-admin',
    title: 'Permissões do Administrador Comum',
    description:
      'Admins com restrição de unidade visualizam e podem agir apenas sobre os registros acessíveis pela sua unidade, independentemente das permissões configuradas.',
    items: [
      {
        key: 'create-evaluations',
        control: 'toggle',
        title: 'Criar avaliações',
        description: 'Permite criar novas avaliações.',
      },
      {
        key: 'edit-evaluations',
        control: 'level',
        title: 'Editar avaliações',
        description: 'Define quais avaliações o administrador pode editar.',
      },
      {
        key: 'delete-evaluations',
        control: 'level',
        title: 'Excluir avaliações',
        description: 'Define quais avaliações o administrador pode excluir.',
      },
      {
        key: 'manage-nominations',
        control: 'level',
        title: 'Gerenciar indicações',
        description: 'Define em quais avaliações pode indicar avaliadores.',
      },
      {
        key: 'manage-evaluator-tree',
        control: 'level',
        title: 'Gerenciar árvore de avaliadores/avaliados',
        description: 'Define em quais avaliações pode montar a árvore.',
      },
    ],
  },
];

/** Todo toggle começa ligado e todo nível em "Permitido" (default do produto). */
export const DEFAULT_EVALUATION_SETTINGS: EvaluationSettings = {
  toggles: Object.fromEntries(
    SETTING_SECTIONS.flatMap((section) =>
      section.items.filter((item) => item.control === 'toggle').map((item) => [item.key, true]),
    ),
  ),
  levels: Object.fromEntries(
    SETTING_SECTIONS.flatMap((section) =>
      section.items
        .filter((item) => item.control === 'level')
        .map((item) => [item.key, 'allowed' as PermissionLevel]),
    ),
  ),
};
