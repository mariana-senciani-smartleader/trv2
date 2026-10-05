import { useEffect, useRef, useState, type RefObject } from 'react';
import { Icon } from '@smartleader/ui';
import { useDismissable } from '../../hooks/useDismissable';
import styles from './RowActionsMenu.module.css';

export interface RowActionsMenuProps {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  /** Vaga já esteve ativa (status !== rascunho) · mostra "Acompanhar vaga". Default true. */
  watchable?: boolean;
  onWatch: () => void;
  onEdit: () => void;
  onCopyExternal: () => void;
  onCopyInternal: () => void;
  /** Alterna congelar/descongelar · o parent decide pela vaga aberta. */
  onFreeze: () => void;
  /** Vaga aberta está congelada · troca o item pra "Descongelar vaga". */
  frozen?: boolean;
  onDelete: () => void;
}

interface AnchorPos {
  top: number;
  left: number;
}

const MENU_WIDTH = 200;
const GAP = 4;

export function RowActionsMenu({
  open,
  anchorRef,
  onClose,
  watchable = true,
  onWatch,
  onEdit,
  onCopyExternal,
  onCopyInternal,
  onFreeze,
  frozen,
  onDelete,
}: RowActionsMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<AnchorPos | null>(null);

  useDismissable(panelRef, anchorRef, open, onClose);

  useEffect(() => {
    if (!open) return;
    function update() {
      const node = anchorRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      /* Alinha pela direita do botão · menu cresce pra esquerda. */
      const left = Math.max(8, rect.right - MENU_WIDTH);
      const top = rect.bottom + GAP;
      setPos({ top, left });
    }
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [anchorRef, open]);

  if (!open || !pos) return null;

  function withClose(action: () => void) {
    return () => {
      action();
      onClose();
    };
  }

  return (
    <div
      ref={panelRef}
      className={styles.menu}
      style={{ top: pos.top, left: pos.left }}
      role="menu"
    >
      <div className={styles.options}>
        {watchable && (
          <button
            type="button"
            className={styles.option}
            role="menuitem"
            onClick={withClose(onWatch)}
          >
            <span className={styles.optionIcon} aria-hidden="true">
              <Icon name="briefcase-01" size={18} />
            </span>
            Acompanhar vaga
          </button>
        )}
        <button
          type="button"
          className={styles.option}
          role="menuitem"
          onClick={withClose(onEdit)}
        >
          <span className={styles.optionIcon} aria-hidden="true">
            <Icon name="edit-01" size={18} />
          </span>
          Editar
        </button>
        <button
          type="button"
          className={styles.option}
          role="menuitem"
          onClick={withClose(onCopyExternal)}
        >
          <span className={styles.optionIcon} aria-hidden="true">
            <Icon name="link-03" size={18} />
          </span>
          Copiar link externo
        </button>
        <button
          type="button"
          className={styles.option}
          role="menuitem"
          onClick={withClose(onCopyInternal)}
        >
          <span className={styles.optionIcon} aria-hidden="true">
            <Icon name="link-02" size={18} />
          </span>
          Copiar link interno
        </button>
        <button
          type="button"
          className={styles.option}
          role="menuitem"
          onClick={withClose(onFreeze)}
        >
          <span className={styles.optionIcon} aria-hidden="true">
            <Icon name="snowflake-01" size={18} />
          </span>
          {frozen ? 'Descongelar vaga' : 'Congelar vaga'}
        </button>
      </div>
      <div className={styles.divider} role="separator" />
      <div className={styles.options}>
        <button
          type="button"
          className={styles.option}
          data-destructive="true"
          role="menuitem"
          onClick={withClose(onDelete)}
        >
          <span className={styles.optionIcon} aria-hidden="true">
            <Icon name="trash-03" size={18} />
          </span>
          Excluir
        </button>
      </div>
    </div>
  );
}
