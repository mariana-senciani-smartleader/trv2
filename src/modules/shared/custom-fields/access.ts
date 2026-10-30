import type { CustomField, CustomFieldFlag } from './types';

/* Acesso por perfil · as quatro colunas de bloquear/visível da produção lidas
   como um nível por perfil. Usado no Setup (seletores Líder/Colaborador) e no
   onboarding (quais campos o colaborador preenche). */

export type AccessRole = 'leader' | 'collaborator';
export type AccessLevel = 'none' | 'view' | 'edit';

const ROLE_FLAGS: Record<AccessRole, { visible: CustomFieldFlag; blocked: CustomFieldFlag }> = {
  leader: { visible: 'visibleLeader', blocked: 'blockedLeader' },
  collaborator: { visible: 'visibleCollaborator', blocked: 'blockedCollaborator' },
};

export function isAccessLevel(value: string): value is AccessLevel {
  return value === 'none' || value === 'view' || value === 'edit';
}

/** Nível de acesso lido das chaves · sem visibilidade, o bloqueio não importa. */
export function accessLevel(flags: Record<CustomFieldFlag, boolean>, role: AccessRole): AccessLevel {
  const { visible, blocked } = ROLE_FLAGS[role];
  if (!flags[visible]) return 'none';
  return flags[blocked] ? 'view' : 'edit';
}

/** Chaves que o nível escolhido grava · Nenhum zera também o bloqueio. */
export function accessFlags(role: AccessRole, level: AccessLevel): Partial<Record<CustomFieldFlag, boolean>> {
  const { visible, blocked } = ROLE_FLAGS[role];
  return { [visible]: level !== 'none', [blocked]: level === 'view' };
}

/** Campos que o colaborador preenche no onboarding · os que ele pode ver e editar. */
export function editableByCollaborator(fields: CustomField[]): CustomField[] {
  return fields.filter((field) => accessLevel(field, 'collaborator') === 'edit');
}

/** Quem abre o perfil · o administrador sempre vê e edita todos os campos. */
export type ProfileViewer = AccessRole | 'admin';

export function viewerAccess(field: CustomField, viewer: ProfileViewer): AccessLevel {
  return viewer === 'admin' ? 'edit' : accessLevel(field, viewer);
}
