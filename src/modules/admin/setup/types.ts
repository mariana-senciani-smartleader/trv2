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

/** Grupos do "group button" do modal Configurar Permissões. */
export type PermissionGroupId = 'user-group' | 'common-admin';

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

export interface PermissionSection {
  id: string;
  title: string;
  items: PermissionItem[];
}

export interface PermissionGroup {
  id: PermissionGroupId;
  label: string;
  /** Aviso fixo abaixo do group button · ressalva que vale pro grupo inteiro. */
  notice?: string;
  sections: PermissionSection[];
}

/**
 * Estado das permissões · chave do item → valor. O tipo do valor acompanha o
 * `control` do item na definição (`data/permissionSections.ts`).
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
