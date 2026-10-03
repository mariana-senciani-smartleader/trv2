import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Icon, Modal } from '@smartleader/ui';
import { useProfile } from '../../../../hooks/useProfile';
import type { AuthorizedProfile, Persona } from '../types';
import { CEO_ID, ORG_BY_ID, getViewerForPersona } from '../data/mockOrg';
import { ancestorIdsOf, subtreeIds } from '../lib/orgTree';
import {
  buildViewerScope,
  getAuthorizedProfile,
  logNodeView,
  resolveNode,
} from '../lib/visibility';
import { useVisibilityFlags } from '../context/VisibilityFlagsContext';
import HierarchyToolbar, { type SearchItem } from './HierarchyToolbar';
import OrgChart, { type FocusRequest } from './OrgChart';
import NodeProfileModal from './NodeProfileModal';
import VisibilityFlagsPanel from '../admin/VisibilityFlagsPanel';
import styles from './HierarchyView.module.css';

const LOAD_DELAY_MS = 450;

function toPersona(profile: string): Persona {
  if (profile === 'leader') return 'leader';
  if (profile === 'collaborator') return 'collaborator';
  return 'admin';
}

const HEADINGS: Record<Persona, { title: string; subtitle: string }> = {
  admin: { title: 'Organograma', subtitle: 'Estrutura completa da organização' },
  leader: { title: 'Organograma', subtitle: 'Seu time e a estrutura ao redor' },
  collaborator: { title: 'Minha hierarquia', subtitle: 'Sua posição, seus pares e seu líder direto' },
};

export default function HierarchyView() {
  const { currentProfile } = useProfile();
  const { flags } = useVisibilityFlags();
  const persona = toPersona(currentProfile);

  const viewer = useMemo(() => getViewerForPersona(persona), [persona]);
  const scope = useMemo(() => buildViewerScope(viewer), [viewer]);

  const rootId = useMemo(() => {
    if (viewer.persona === 'admin' || !viewer.nodeId) return CEO_ID;
    return ORG_BY_ID.get(viewer.nodeId)?.managerId ?? viewer.nodeId;
  }, [viewer]);

  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const set = new Set<string>([rootId]);
    if (viewer.nodeId) set.add(viewer.nodeId);
    return set;
  });
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);
  const [profile, setProfile] = useState<AuthorizedProfile | null>(null);
  const [configOpen, setConfigOpen] = useState(false);

  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  /* Refs mirror the latest sets so the toggle callback stays stable (no deps)
     while still branching on current state. */
  const expandedIdsRef = useRef(expandedIds);
  const loadingIdsRef = useRef(loadingIds);
  useEffect(() => {
    expandedIdsRef.current = expandedIds;
  }, [expandedIds]);
  useEffect(() => {
    loadingIdsRef.current = loadingIds;
  }, [loadingIds]);

  const searchItems = useMemo<SearchItem[]>(() => {
    const ids = subtreeIds(rootId);
    const items: SearchItem[] = [];
    for (const id of ids) {
      const node = ORG_BY_ID.get(id);
      if (!node) continue;
      if (!resolveNode(viewer, flags, scope.isInScope(id)).rendered) continue;
      items.push({
        id: node.id,
        name: node.name,
        role: node.basics.role,
        area: node.basics.area,
        level: node.basics.level,
        avatarUrl: node.avatarUrl,
      });
    }
    return items;
  }, [rootId, viewer, flags, scope]);

  const handleToggleExpand = useCallback((id: string) => {
    if (expandedIdsRef.current.has(id)) {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      return;
    }
    if (loadingIdsRef.current.has(id)) return;
    setLoadingIds((prev) => new Set(prev).add(id));
    const timer = window.setTimeout(() => {
      setExpandedIds((prev) => new Set(prev).add(id));
      setLoadingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, LOAD_DELAY_MS);
    timers.current.push(timer);
  }, []);

  const handleSearchSelect = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      for (const ancestor of ancestorIdsOf(id)) next.add(ancestor);
      next.add(id);
      return next;
    });
    setFocusRequest({ id, nonce: Date.now() });
  }, []);

  const handleOpenNode = useCallback(
    (id: string) => {
      const node = ORG_BY_ID.get(id);
      if (!node) return;
      const authorized = getAuthorizedProfile(viewer, node, flags, scope);
      if (!authorized) return;
      setProfile(authorized);
      logNodeView(viewer.nodeId ?? 'admin', id);
    },
    [viewer, flags, scope],
  );

  const heading = HEADINGS[persona];
  const collaboratorLocked = persona === 'collaborator' && !flags.collaboratorModuleEnabled;

  return (
    <div className={styles.view}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{heading.title}</h1>
          <p className={styles.subtitle}>{heading.subtitle}</p>
        </div>
        {persona === 'admin' && (
          <Button
            variant="secondary"
            iconLeading={<Icon name="settings-01" variant="single" size={18} strokeWidth={1.75} />}
            onClick={() => setConfigOpen(true)}
          >
            Configurar visibilidade
          </Button>
        )}
      </header>

      {collaboratorLocked ? (
        <div className={styles.locked}>
          <span className={styles.lockedIcon}>
            <Icon name="lock-03" variant="duo" size={28} />
          </span>
          <p className={styles.lockedTitle}>Organograma indisponível</p>
          <p className={styles.lockedText}>
            O acesso à hierarquia ainda não foi habilitado para colaboradores. Fale com o RH ou com um administrador.
          </p>
        </div>
      ) : (
        <>
          <div className={styles.toolbar}>
            <HierarchyToolbar items={searchItems} onSelect={handleSearchSelect} />
          </div>
          <OrgChart
            viewer={viewer}
            flags={flags}
            scope={scope}
            rootId={rootId}
            expandedIds={expandedIds}
            loadingIds={loadingIds}
            highlightId={focusRequest?.id ?? null}
            focusRequest={focusRequest}
            onToggleExpand={handleToggleExpand}
            onOpenNode={handleOpenNode}
          />
        </>
      )}

      <NodeProfileModal profile={profile} open={profile !== null} onClose={() => setProfile(null)} />

      {persona === 'admin' && (
        <Modal
          open={configOpen}
          onClose={() => setConfigOpen(false)}
          size="xl"
          maxHeight="viewport"
          title="Configurações de visibilidade"
          subtitle="Defina o que cada persona enxerga no organograma"
          featuredIcon={<Icon name="eye" variant="single" size={22} strokeWidth={1.75} />}
        >
          <VisibilityFlagsPanel />
        </Modal>
      )}
    </div>
  );
}
