import type { PermissionGroup, PermissionLevel, PermissionSettings } from '../types';

/** Opções do select de nível · ordem do produto (mais permissivo → menos). */
export const PERMISSION_LEVEL_OPTIONS: { value: PermissionLevel; label: string }[] = [
  { value: 'allowed', label: 'Permitido' },
  { value: 'own-only', label: 'Somente criação própria' },
  { value: 'denied', label: 'Não permitido' },
];

/**
 * Definição declarativa do modal Configurar Permissões · cada grupo do group
 * button tem seções, cada seção tem itens, cada item declara seu controle
 * (`toggle` ou `level`), ícone e copy.
 */
export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: 'user-group',
    label: 'Grupo de usuários',
    sections: [
      {
        id: 'collaborators',
        title: 'Colaboradores',
        items: [
          {
            key: 'create-collaborator',
            control: 'toggle',
            title: 'Cadastrar colaborador',
            description: 'Permite cadastrar novos colaboradores.',
            icon: 'user-plus-01',
          },
          {
            key: 'edit-collaborator',
            control: 'toggle',
            title: 'Alterar colaborador',
            description: 'Permite alterar os dados dos colaboradores.',
            icon: 'edit-02',
          },
          {
            key: 'deactivate-collaborator',
            control: 'toggle',
            title: 'Inativar colaborador',
            description: 'Permite inativar colaboradores.',
            icon: 'x-circle',
          },
          {
            key: 'reactivate-collaborator',
            control: 'toggle',
            title: 'Reativar colaborador',
            description: 'Permite reativar colaboradores inativos.',
            icon: 'refresh-cw-01',
          },
          {
            key: 'reset-collaborator-password',
            control: 'toggle',
            title: 'Trocar senha de colaborador',
            description: 'Permite redefinir a senha dos colaboradores.',
            icon: 'lock-01',
          },
          {
            key: 'impersonate-collaborator',
            control: 'toggle',
            title: 'Impersonar colaborador',
            description: 'Permite acessar o sistema como o colaborador.',
            icon: 'user-01',
          },
          {
            key: 'send-welcome-email',
            control: 'toggle',
            title: 'Enviar boas-vindas',
            description: 'Permite enviar o e-mail de boas-vindas.',
            icon: 'send-01',
          },
          {
            key: 'change-leadership',
            control: 'toggle',
            title: 'Alterar liderança',
            description: 'Permite alterar a liderança do colaborador.',
            icon: 'switch-horizontal-01',
          },
        ],
      },
    ],
  },
  {
    id: 'common-admin',
    label: 'Administrador Comum',
    notice:
      'Admins com restrição de unidade visualizam e podem agir apenas sobre os registros acessíveis pela sua unidade, independentemente das permissões configuradas.',
    sections: [
      {
        id: 'evaluations',
        title: 'Avaliações',
        items: [
          {
            key: 'create-evaluations',
            control: 'toggle',
            title: 'Criar avaliações',
            description: 'Permite criar novas avaliações.',
            icon: 'file-plus-02',
          },
          {
            key: 'edit-evaluations',
            control: 'level',
            title: 'Editar avaliações',
            description: 'Define quais avaliações o administrador pode editar.',
            icon: 'edit-02',
          },
          {
            key: 'delete-evaluations',
            control: 'level',
            title: 'Excluir avaliações',
            description: 'Define quais avaliações o administrador pode excluir.',
            icon: 'trash-01',
          },
          {
            key: 'manage-nominations',
            control: 'level',
            title: 'Gerenciar indicações',
            description: 'Define em quais avaliações pode indicar avaliadores.',
            icon: 'user-plus-01',
          },
          {
            key: 'manage-evaluator-tree',
            control: 'level',
            title: 'Gerenciar árvore de avaliadores/avaliados',
            description: 'Define em quais avaliações pode montar a árvore.',
            icon: 'git-branch-01',
          },
        ],
      },
    ],
  },
];

/** Todo toggle começa ligado e todo nível em "Permitido" (default do produto). */
export const DEFAULT_PERMISSION_SETTINGS: PermissionSettings = {
  toggles: Object.fromEntries(
    PERMISSION_GROUPS.flatMap((group) =>
      group.sections.flatMap((section) =>
        section.items.filter((item) => item.control === 'toggle').map((item) => [item.key, true]),
      ),
    ),
  ),
  levels: Object.fromEntries(
    PERMISSION_GROUPS.flatMap((group) =>
      group.sections.flatMap((section) =>
        section.items
          .filter((item) => item.control === 'level')
          .map((item) => [item.key, 'allowed' as PermissionLevel]),
      ),
    ),
  ),
};
