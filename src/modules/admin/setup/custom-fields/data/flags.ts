/* --- Acesso por perfil ----------------------------------------------------
 * As quatro chaves de bloquear/visível da produção viram um nível por perfil. O backend
 * continua com as quatro colunas; o nível é só a leitura combinada delas
 * (ver `accessLevel` / `accessFlags` em rules/customFields.ts). */

export type AccessRole = 'leader' | 'collaborator';
export type AccessLevel = 'none' | 'view' | 'edit';

const ACCESS_LEVEL_LABELS: Record<AccessLevel, string> = {
  none: 'Nenhum',
  view: 'Apenas ver',
  edit: 'Ver e editar',
};

export const ACCESS_LEVEL_OPTIONS = (['none', 'view', 'edit'] as const).map((level) => ({
  value: level,
  label: ACCESS_LEVEL_LABELS[level],
}));

export const ACCESS_ROLES: { role: AccessRole; header: string; help: string }[] = [
  {
    role: 'leader',
    header: 'Líder',
    help: 'Acesso do líder ao campo no perfil dos liderados. Nenhum: o campo não aparece. Apenas ver: vê o valor sem alterar. Ver e editar: vê e altera o valor.',
  },
  {
    role: 'collaborator',
    header: 'Colaborador',
    help: 'Acesso do colaborador ao campo no próprio perfil. Nenhum: o campo não aparece. Apenas ver: vê o valor sem alterar. Ver e editar: vê e altera o valor.',
  },
];

export const FILTER_COLUMN = {
  header: 'Disponível em filtro',
  help: 'Ligado, o campo vira opção de segmentação no Filtro Smart.',
};
