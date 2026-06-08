import { useEffect, useId, useRef, useState } from 'react';
import { MoreVertical } from 'lucide-react';
import styles from '../styles/dropdown.module.css';

export interface MetasDropdownItem {
  label: string;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}

interface MetasDropdownMenuProps {
  items: MetasDropdownItem[];
  ariaLabel?: string;
  /** `subtle` (default) · ícone discreto pras linhas. `solid` · ícone escuro/proeminente
   *  pra toolbars onde o menu é uma ação primária ao lado de botões. */
  tone?: 'subtle' | 'solid';
}

export default function MetasDropdownMenu({
  items,
  ariaLabel = 'Mais ações',
  tone = 'subtle',
}: MetasDropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        type="button"
        className={`${styles.trigger} ${tone === 'solid' ? styles.triggerSolid : ''}`.trim()}
        onClick={event => {
          event.stopPropagation();
          setOpen(prev => !prev);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={ariaLabel}
      >
        <MoreVertical size={16} strokeWidth={2} aria-hidden="true" />
      </button>
      {open && (
        <ul className={styles.menu} role="menu" id={menuId}>
          {items.map((item, index) => (
            <li key={`${item.label}-${index}`} role="presentation">
              <button
                type="button"
                role="menuitem"
                className={`${styles.item} ${item.danger ? styles.itemDanger : ''}`}
                disabled={item.disabled}
                onClick={event => {
                  event.stopPropagation();
                  setOpen(false);
                  item.onClick();
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
