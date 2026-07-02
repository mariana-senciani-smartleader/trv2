import { useEffect, type RefObject } from 'react';

/**
 * Wires ESC + click-outside to dismiss a floating element. Pass the
 * floating element ref AND the anchor ref (so clicks on the anchor don't
 * count as outside · the anchor toggles itself).
 */
export function useDismissable(
  panelRef: RefObject<HTMLElement | null>,
  anchorRef: RefObject<HTMLElement | null> | null,
  open: boolean,
  onDismiss: () => void,
) {
  useEffect(() => {
    if (!open) return;

    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onDismiss();
      }
    }

    function handleClick(e: MouseEvent) {
      const target = e.target as Node;
      const panel = panelRef.current;
      const anchor = anchorRef?.current ?? null;
      if (panel && panel.contains(target)) return;
      if (anchor && anchor.contains(target)) return;
      onDismiss();
    }

    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClick);
    };
  }, [panelRef, anchorRef, open, onDismiss]);
}
