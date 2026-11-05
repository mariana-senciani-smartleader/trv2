import type { AccessLevel, AccessRole } from '../../../../shared/custom-fields/access';

/* --- Acesso por perfil ----------------------------------------------------
 * As quatro chaves de bloquear/visível da produção viram um nível por perfil. O backend
 * continua com as quatro colunas; o nível é só a leitura combinada delas
 * (ver `shared/custom-fields/access.ts`). */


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

/* O rótulo é um só, daqui, porque o mesmo controle aparece na coluna da tabela
   e no interruptor do editor · com duas strings eles divergiram ("Disponível em
   filtro" contra "Disponível no Filtro Smart"). */
export const FILTER_COLUMN = {
  header: 'Disponível no Filtro Smart',
  help: 'Ligado, o campo vira opção de segmentação no Filtro Smart.',
};
