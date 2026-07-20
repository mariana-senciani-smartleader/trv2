import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Icon } from '@smartleader/ui';
import type { VisibilityFlags, Viewer } from '../types';
import { ORG_BY_ID, ORG_NODES } from '../data/mockOrg';
import { getAuthorizedCard, resolveNode, type ViewerScope } from '../lib/visibility';
import OrgNodeCard from './OrgNodeCard';
import styles from './OrgChart.module.css';

const MIN_SCALE = 0.4;
const MAX_SCALE = 1.6;
const ZOOM_STEP = 0.15;

export interface FocusRequest {
  id: string;
  nonce: number;
}

interface OrgChartProps {
  viewer: Viewer;
  flags: VisibilityFlags;
  scope: ViewerScope;
  rootId: string;
  expandedIds: Set<string>;
  loadingIds: Set<string>;
  highlightId: string | null;
  focusRequest: FocusRequest | null;
  onToggleExpand: (id: string) => void;
  onOpenNode: (id: string) => void;
}

export default function OrgChart({
  viewer,
  flags,
  scope,
  rootId,
  expandedIds,
  loadingIds,
  highlightId,
  focusRequest,
  onToggleExpand,
  onOpenNode,
}: OrgChartProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [scale, setScale] = useState(0.85);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const panState = useRef<{ active: boolean; startX: number; startY: number; baseX: number; baseY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    baseX: 0,
    baseY: 0,
  });

  const registerRef = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) nodeRefs.current.set(id, el);
    else nodeRefs.current.delete(id);
  }, []);

  const centerOnNode = useCallback((id: string) => {
    const el = nodeRefs.current.get(id);
    const viewport = viewportRef.current;
    if (!el || !viewport) return;
    const nodeRect = el.getBoundingClientRect();
    const vpRect = viewport.getBoundingClientRect();
    const dx = (vpRect.left + vpRect.width / 2) - (nodeRect.left + nodeRect.width / 2);
    const dy = (vpRect.top + vpRect.height * 0.32) - (nodeRect.top + nodeRect.height / 2);
    setTranslate((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
  }, []);

  /* Center on the viewer's own node once the tree first paints. */
  const didInitialCenter = useRef(false);
  useLayoutEffect(() => {
    if (didInitialCenter.current) return;
    const target = viewer.nodeId ?? rootId;
    if (nodeRefs.current.has(target)) {
      centerOnNode(target);
      didInitialCenter.current = true;
    }
  });

  useEffect(() => {
    if (focusRequest) centerOnNode(focusRequest.id);
  }, [focusRequest, centerOnNode]);

  function zoomBy(delta: number) {
    setScale((prev) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev + delta)));
  }

  /* Native non-passive wheel listener · React registers onWheel as passive,
     which would make preventDefault throw a console warning. */
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    function onWheel(e: WheelEvent) {
      if (!e.ctrlKey && Math.abs(e.deltaY) < 4) return;
      e.preventDefault();
      const direction = e.deltaY > 0 ? -1 : 1;
      setScale((prev) =>
        Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev + direction * ZOOM_STEP * 0.6)),
      );
    }
    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => vp.removeEventListener('wheel', onWheel);
  }, []);

  function handlePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    /* Only start panning from the canvas background, not from a card. */
    if ((e.target as HTMLElement).closest(`.${styles.nodeAnchor}`)) return;
    panState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: translate.x,
      baseY: translate.y,
    };
    viewportRef.current?.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!panState.current.active) return;
    setTranslate({
      x: panState.current.baseX + (e.clientX - panState.current.startX),
      y: panState.current.baseY + (e.clientY - panState.current.startY),
    });
  }

  function endPan(e: ReactPointerEvent<HTMLDivElement>) {
    if (panState.current.active) {
      panState.current.active = false;
      viewportRef.current?.releasePointerCapture(e.pointerId);
    }
  }

  function renderBranch(id: string) {
    const node = ORG_BY_ID.get(id);
    if (!node) return null;
    const vis = resolveNode(viewer, flags, scope.isInScope(id));
    if (!vis.rendered) return null;

    const card = getAuthorizedCard(viewer, node, flags, scope);
    const expanded = expandedIds.has(id);
    const childNodes = expanded
      ? ORG_NODES
          .filter((n) => n.managerId === id)
          .filter((n) => resolveNode(viewer, flags, scope.isInScope(n.id)).rendered)
      : [];

    return (
      <li key={id} className={styles.branch}>
        <div className={styles.nodeAnchor} ref={(el) => registerRef(id, el)}>
          <OrgNodeCard
            card={card}
            expanded={expanded}
            loadingChildren={loadingIds.has(id)}
            highlighted={highlightId === id}
            onOpen={onOpenNode}
            onToggleExpand={onToggleExpand}
          />
        </div>
        {expanded && childNodes.length > 0 && (
          <ul className={styles.children}>{childNodes.map((c) => renderBranch(c.id))}</ul>
        )}
      </li>
    );
  }

  return (
    <div className={styles.canvas}>
      <div
        ref={viewportRef}
        className={styles.viewport}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPan}
        onPointerCancel={endPan}
      >
        <div
          className={styles.inner}
          style={{ transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})` }}
        >
          <ul className={`${styles.tree} ${styles.children}`}>{renderBranch(rootId)}</ul>
        </div>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.controlBtn} aria-label="Aproximar" onClick={() => zoomBy(ZOOM_STEP)}>
          <Icon name="plus" variant="single" size={18} strokeWidth={2} />
        </button>
        <button type="button" className={styles.controlBtn} aria-label="Afastar" onClick={() => zoomBy(-ZOOM_STEP)}>
          <Icon name="minus" variant="single" size={18} strokeWidth={2} />
        </button>
        <button
          type="button"
          className={styles.controlBtn}
          aria-label="Centralizar em mim"
          onClick={() => centerOnNode(viewer.nodeId ?? rootId)}
        >
          <Icon name="marker-pin-01" variant="single" size={18} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
