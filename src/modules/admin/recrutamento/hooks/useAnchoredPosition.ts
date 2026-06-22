import { useEffect, useState, type RefObject } from 'react';

export interface AnchoredPosition {
  top: number;
  left: number;
  anchorWidth: number;
  anchorBottom: number;
}

/**
 * Positions a fixed popover below an anchor element, aligned to its left edge.
 * Re-computes on `open` toggle and on window resize/scroll. Returns null until
 * the anchor has been measured.
 */
export function useAnchoredPosition(
  anchorRef: RefObject<HTMLElement | null>,
  open: boolean,
  options: { gap?: number; align?: 'start' | 'end' } = {},
): AnchoredPosition | null {
  const { gap = 8, align = 'start' } = options;
  const [pos, setPos] = useState<AnchoredPosition | null>(null);

  useEffect(() => {
    if (!open) return;
    const el = anchorRef.current;
    if (!el) return;

    function update() {
      const node = anchorRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      setPos({
        top: rect.bottom + gap,
        left: align === 'start' ? rect.left : rect.right,
        anchorWidth: rect.width,
        anchorBottom: rect.bottom,
      });
    }

    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [anchorRef, open, gap, align]);

  return pos;
}
