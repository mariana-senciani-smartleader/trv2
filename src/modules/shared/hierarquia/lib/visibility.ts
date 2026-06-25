import type {
  AuthorizedNodeCard,
  AuthorizedProfile,
  NodeVisibility,
  OrgNode,
  VisibilityFlags,
  Viewer,
} from '../types';
import { childCount, collaboratorScopeIds, subtreeIds } from './orgTree';

/* Mock backend authorization. The client never filters sensitive data itself:
   these builders emit only the payload a given viewer is allowed to see, per
   the Lote model. Lote Sensível is never included for any persona. */

const HIDDEN: NodeVisibility = {
  rendered: false,
  clickable: false,
  showMetrics: false,
  inScope: false,
  lotes: { basics: false, complementary: false, operational: false },
  contact: { email: false, phone: false },
  canViewFullProfile: false,
};

const ALL_LOTES = { basics: true, complementary: true, operational: true };
const NO_LOTES = { basics: false, complementary: false, operational: false };

/** Precomputed scope for a viewer · built once per render and reused. */
export interface ViewerScope {
  /** Leader: own subtree. Collaborator: self + peers + manager. Admin: all. */
  isInScope: (nodeId: string) => boolean;
}

export function buildViewerScope(viewer: Viewer): ViewerScope {
  if (viewer.persona === 'admin' || !viewer.nodeId) {
    return { isInScope: () => true };
  }
  if (viewer.persona === 'leader') {
    const scope = subtreeIds(viewer.nodeId);
    return { isInScope: (id) => scope.has(id) };
  }
  const scope = collaboratorScopeIds(viewer.nodeId);
  return { isInScope: (id) => scope.has(id) };
}

export function resolveNode(
  viewer: Viewer,
  flags: VisibilityFlags,
  inScope: boolean,
): NodeVisibility {
  if (viewer.persona === 'admin') {
    return {
      rendered: true,
      clickable: true,
      showMetrics: true,
      inScope: true,
      lotes: ALL_LOTES,
      contact: { email: true, phone: true },
      canViewFullProfile: true,
    };
  }

  if (viewer.persona === 'leader') {
    const contact = {
      email: flags.contact.email.leader,
      phone: flags.contact.phone.leader,
    };
    if (inScope) {
      return {
        rendered: true,
        clickable: true,
        showMetrics: true,
        inScope: true,
        lotes: ALL_LOTES,
        contact,
        canViewFullProfile: true,
      };
    }
    if (!flags.leaderSeesExternal) return HIDDEN;
    if (!flags.leaderOpensExternal) {
      return {
        rendered: true,
        clickable: false,
        showMetrics: false,
        inScope: false,
        lotes: NO_LOTES,
        contact: { email: false, phone: false },
        canViewFullProfile: false,
      };
    }
    return {
      rendered: true,
      clickable: true,
      showMetrics: true,
      inScope: false,
      lotes: ALL_LOTES,
      contact,
      canViewFullProfile: true,
    };
  }

  // collaborator
  if (!flags.collaboratorModuleEnabled) return HIDDEN;
  if (inScope) {
    return {
      rendered: true,
      clickable: true,
      showMetrics: false,
      inScope: true,
      lotes: { basics: true, complementary: false, operational: false },
      contact: {
        email: flags.contact.email.collaborator,
        phone: flags.contact.phone.collaborator,
      },
      canViewFullProfile: false,
    };
  }
  return {
    ...HIDDEN,
    rendered: flags.collaboratorSeesExternal,
  };
}

export function getAuthorizedCard(
  viewer: Viewer,
  node: OrgNode,
  flags: VisibilityFlags,
  scope: ViewerScope,
): AuthorizedNodeCard {
  const vis = resolveNode(viewer, flags, scope.isInScope(node.id));
  return {
    id: node.id,
    name: node.name,
    avatarUrl: node.avatarUrl,
    role: node.basics.role,
    area: vis.lotes.basics ? node.basics.area : '',
    unit: vis.lotes.complementary ? node.complementary.unit : null,
    isCeo: node.isCeo,
    isSelf: node.id === viewer.nodeId,
    clickable: vis.clickable,
    inScope: vis.inScope,
    childrenCount: childCount(node.id),
    metrics: vis.showMetrics ? node.metrics : null,
  };
}

/** Modal DTO · returns null when the viewer is not allowed to open the node. */
export function getAuthorizedProfile(
  viewer: Viewer,
  node: OrgNode,
  flags: VisibilityFlags,
  scope: ViewerScope,
): AuthorizedProfile | null {
  const vis = resolveNode(viewer, flags, scope.isInScope(node.id));
  if (!vis.clickable) return null;
  return {
    id: node.id,
    name: node.name,
    avatarUrl: node.avatarUrl,
    role: node.basics.role,
    basics: {
      level: node.basics.level,
      area: node.basics.area,
      directLeaderName: node.basics.directLeaderName,
      leadsPeople: node.basics.leadsPeople,
      email: vis.contact.email ? node.basics.email : null,
      phone: vis.contact.phone ? node.basics.phone : null,
    },
    complementary: vis.lotes.complementary ? node.complementary : null,
    operational: vis.lotes.operational ? node.operational : null,
    metrics: vis.showMetrics ? node.metrics : null,
    canViewFullProfile: vis.canViewFullProfile,
  };
}

export interface NodeViewLog {
  viewerId: string;
  viewedId: string;
  timestamp: string;
}

const viewLog: NodeViewLog[] = [];

/** LGPD · records who opened whose profile card and when (mock/stub). */
export function logNodeView(viewerId: string, viewedId: string): void {
  const entry: NodeViewLog = {
    viewerId,
    viewedId,
    timestamp: new Date().toISOString(),
  };
  viewLog.push(entry);
  if (import.meta.env.DEV) {
    console.info('[hierarquia] node view', entry);
  }
}

export function getViewLog(): readonly NodeViewLog[] {
  return viewLog;
}
