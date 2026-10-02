/* Domain types for the Hierarchy module · persona-based org chart visibility.
   Lote model mirrors the product spec (visibility batches). The full OrgNode
   lives only in the mock "server"; the client receives redacted DTOs. */

export type Persona = 'admin' | 'leader' | 'collaborator';

export interface Metrics {
  /** Metas · percentage 0-100. */
  goals: number;
  /** Competências · percentage 0-100. */
  competencies: number;
  /** Média · percentage 0-100. */
  average: number;
}

/** Lote 1 · Básicos · all personas (email/phone gated by contact flags). */
export interface Lote1Basics {
  email: string;
  phone: string;
  role: string;
  level: string;
  area: string;
  directLeaderName: string | null;
  leadsPeople: boolean;
}

/** Lote 2 · Complementares · Gestor (inTeam, or external w/ Flag 2) + Admin. */
export interface Lote2Complementary {
  unit: string;
  board: string;
  regional: string;
  cell: string;
  shift: string;
  coLeaders: string[];
  admission: string;
}

/** Lote 3 · Operacionais · Gestor (inTeam, or external w/ Flag 2) + Admin. */
export interface Lote3Operational {
  registration: string;
  customFields: { label: string; value: string }[];
}

/** Lote Sensível · Restritos · never sent to the client modal, any persona. */
export interface LoteSensitive {
  document: string;
  birthDate: string;
  maritalStatus: string;
  education: string;
}

/** Full record · server-side only. Never serialized whole to the client. */
export interface OrgNode {
  id: string;
  name: string;
  avatarUrl?: string;
  managerId: string | null;
  isCeo: boolean;
  /** Removed from the tree on offboarding · kept here only to prove filtering. */
  terminated: boolean;
  basics: Lote1Basics;
  complementary: Lote2Complementary;
  operational: Lote3Operational;
  sensitive: LoteSensitive;
  metrics: Metrics;
}

export interface Viewer {
  persona: Persona;
  /** The node the viewer maps to · null for admin (org-wide, centered on CEO). */
  nodeId: string | null;
}

/** Per-persona contact selectors configured in the Admin panel. */
export interface ContactFlags {
  phone: { leader: boolean; collaborator: boolean };
  email: { leader: boolean; collaborator: boolean };
}

export interface VisibilityFlags {
  /** Flag 1 · Gestores visualizam toda a hierarquia (nós fora do escopo do líder). */
  leaderSeesExternal: boolean;
  /** Flag 2 · Gestores visualizam dados de perfis de toda a empresa (requires Flag 1). */
  leaderOpensExternal: boolean;
  /** Module gate · Colaborador access to the hierarchy. When OFF the org chart
      item is hidden from the collaborator menu entirely. Not one of the card's
      four flags · a separate navigation gate. Default OFF. */
  collaboratorModuleEnabled: boolean;
  /** Flag 3 · Colaboradores visualizam toda a hierarquia (nós fora do escopo). */
  collaboratorSeesExternal: boolean;
  /** Flag 4 · Colaboradores visualizam dados de perfis de toda a empresa · abre
      o profile card (Lote 1) de nós externos acessíveis via expansão (requires Flag 3). */
  collaboratorOpensExternal: boolean;
  contact: ContactFlags;
}

/** Resolution output for a single node, computed by the mock backend. */
export interface NodeVisibility {
  rendered: boolean;
  clickable: boolean;
  showMetrics: boolean;
  inScope: boolean;
  lotes: { basics: boolean; complementary: boolean; operational: boolean };
  contact: { email: boolean; phone: boolean };
  canViewFullProfile: boolean;
}

/** Card-level DTO · node is always rendered with avatar/name/role. */
export interface AuthorizedNodeCard {
  id: string;
  name: string;
  avatarUrl?: string;
  role: string;
  area: string;
  unit: string | null;
  isCeo: boolean;
  isSelf: boolean;
  clickable: boolean;
  inScope: boolean;
  childrenCount: number;
  metrics: Metrics | null;
}

/** Modal-level DTO (Profile Card) · only authorized lotes, never sensitive. */
export interface AuthorizedProfile {
  id: string;
  name: string;
  avatarUrl?: string;
  role: string;
  basics: {
    level: string;
    area: string;
    directLeaderName: string | null;
    leadsPeople: boolean;
    email: string | null;
    phone: string | null;
  };
  complementary: Lote2Complementary | null;
  operational: Lote3Operational | null;
  metrics: Metrics | null;
  canViewFullProfile: boolean;
}
