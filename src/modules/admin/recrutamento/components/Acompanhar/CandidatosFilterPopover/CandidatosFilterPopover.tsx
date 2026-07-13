import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Checkbox } from '@smartleader/ui';
import { useDismissable } from '../../../hooks/useDismissable';
import styles from './CandidatosFilterPopover.module.css';

export interface CandidatosFilterPopoverProps {
  open: boolean;
  /** Botão "Filtros" · âncora de posição + alvo ignorado pelo click-fora. */
  anchorRef: RefObject<HTMLElement | null>;
  favorite: boolean;
  referral: boolean;
  onToggleFavorite: () => void;
  onToggleReferral: () => void;
  onClear: () => void;
  onClose: () => void;
}

const WIDTH = 264;

/* Popover de filtros da tela de candidatos · toggles "Favoritos" e "Indicados".
   Portalizado pra document.body (escapa do overflow do card) · posição fixa
   ancorada no botão "Filtros" · fecha em click-fora/Esc (useDismissable). */
export function CandidatosFilterPopover({
  open,
  anchorRef,
  favorite,
  referral,
  onToggleFavorite,
  onToggleReferral,
  onClear,
  onClose,
}: CandidatosFilterPopoverProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useDismissable(panelRef, anchorRef, open, onClose);

  useEffect(() => {
    if (!open) return;
    function update() {
      const node = anchorRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      setPos({ top: rect.bottom + 6, left: rect.left });
    }
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open, anchorRef]);

  if (!open || !pos || typeof document === 'undefined') return null;
  const anyActive = favorite || referral;

  return createPortal(
    <div
      ref={panelRef}
      className={styles.popover}
      style={{ top: pos.top, left: pos.left, width: WIDTH }}
      role="dialog"
      aria-label="Filtros de candidatos"
    >
      <span className={styles.title}>Filtros</span>
      <button type="button" className={styles.row} onClick={onToggleFavorite} aria-pressed={favorite}>
        <span className={styles.check} aria-hidden="true">
          <Checkbox checked={favorite} onChange={() => {}} />
        </span>
        <span className={styles.rowLabel}>Apenas favoritos</span>
      </button>
      <button type="button" className={styles.row} onClick={onToggleReferral} aria-pressed={referral}>
        <span className={styles.check} aria-hidden="true">
          <Checkbox checked={referral} onChange={() => {}} />
        </span>
        <span className={styles.rowLabel}>Apenas indicados</span>
      </button>
      {anyActive && (
        <button type="button" className={styles.clear} onClick={onClear}>
          Limpar filtros
        </button>
      )}
    </div>,
    document.body,
  );
}
