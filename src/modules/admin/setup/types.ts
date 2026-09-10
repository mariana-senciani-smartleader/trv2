import type { IconName } from '@smartleader/ui';

/* --- Navegação interna ------------------------------------------------------ */

export interface SetupNavLeaf {
  /** Id da folha · precisa existir em SUB_SLUGS.setup (src/config/navigation/routes.ts). */
  id: string;
  label: string;
  badge?: string;
}

export interface SetupNavGroup {
  id: string;
  label: string;
  children: SetupNavLeaf[];
}

/* --- Permissões ------------------------------------------------------------- */

/** Abas do modal Configurar Permissões. */
export type PermissionTabId = 'evaluations' | 'collaborators';

/** Nível de permissão graduado · usado nas configurações de avaliação. */
export type PermissionLevel = 'allowed' | 'own-only' | 'denied';

/** Toggle simples (permitido / não permitido). */
export interface BooleanPermissionItem {
  key: string;
  control: 'toggle';
  title: string;
  description: string;
  icon: IconName;
}

/** Select de três níveis. */
export interface LevelPermissionItem {
  key: string;
  control: 'level';
  title: string;
  description: string;
  icon: IconName;
}

export type PermissionItem = BooleanPermissionItem | LevelPermissionItem;

/**
 * Uma aba do modal · com duas abas de uma lista cada, o nível de "seção" que
 * existia entre grupo e item não paga o próprio custo.
 */
export interface PermissionTab {
  id: PermissionTabId;
  label: string;
  /** Aviso fixo acima da lista · ressalva que vale pra aba inteira. */
  notice?: string;
  items: PermissionItem[];
}

/**
 * Estado das permissões · chave do item → valor. O tipo do valor acompanha o
 * `control` do item na definição (`data/permissionTabs.ts`).
 */
export interface PermissionSettings {
  toggles: Record<string, boolean>;
  levels: Record<string, PermissionLevel>;
}

/* --- Administradores -------------------------------------------------------- */

export interface AdminRow {
  id: string;
  name: string;
  username: string;
  email: string;
  /** Módulos sem acesso · vazio quando o admin vê tudo. */
  blockedModules: string[];
  /** Conta a que o admin está vinculado · vazio quando é conta própria. */
  linkedTo: string;
  isPrimary: boolean;
}
