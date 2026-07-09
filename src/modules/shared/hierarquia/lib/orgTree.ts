import { ORG_BY_ID, ORG_NODES } from '../data/mockOrg';

/* Pure tree helpers over the active org (terminated nodes already removed). */

export function childCount(nodeId: string): number {
  let count = 0;
  for (const n of ORG_NODES) if (n.managerId === nodeId) count += 1;
  return count;
}

export function childIdsOf(nodeId: string): string[] {
  return ORG_NODES.filter((n) => n.managerId === nodeId).map((n) => n.id);
}

/** Ordered ancestors from direct manager up to the root. */
export function ancestorIdsOf(nodeId: string): string[] {
  const chain: string[] = [];
  let current = ORG_BY_ID.get(nodeId)?.managerId ?? null;
  while (current) {
    chain.push(current);
    current = ORG_BY_ID.get(current)?.managerId ?? null;
  }
  return chain;
}

/** Subtree ids rooted at `rootId`, including the root itself. */
export function subtreeIds(rootId: string): Set<string> {
  const ids = new Set<string>([rootId]);
  const stack = [rootId];
  while (stack.length) {
    const id = stack.pop() as string;
    for (const childId of childIdsOf(id)) {
      if (!ids.has(childId)) {
        ids.add(childId);
        stack.push(childId);
      }
    }
  }
  return ids;
}

/** Collaborator scope · self + peers (same manager) + the direct manager. */
export function collaboratorScopeIds(selfId: string): Set<string> {
  const ids = new Set<string>([selfId]);
  const self = ORG_BY_ID.get(selfId);
  if (!self) return ids;
  if (self.managerId) {
    ids.add(self.managerId);
    for (const peer of ORG_NODES) {
      if (peer.managerId === self.managerId) ids.add(peer.id);
    }
  }
  return ids;
}
