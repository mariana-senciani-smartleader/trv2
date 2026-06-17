import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, X } from 'lucide-react';
import styles from '../styles/select.module.css';

export interface MetasSelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** Renderiza um divider sutil acima desta option (separa grupos visualmente). */
  separatorBefore?: boolean;
  /** Quando presente, renderiza um X à direita da option (ex: excluir unidade
   *  customizada). Clicar não seleciona · fecha o menu e dispara onRemove. */
  onRemove?: () => void;
  /** aria-label do botão de remover. */
  removeLabel?: string;
  /** Ícone decorativo na extremidade direita da linha (ex: "+" da ação "Outro").
   *  Não é interativo · a própria option já dispara a ação ao ser clicada. */
  trailingIcon?: ReactNode;
}

interface MetasSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: MetasSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  triggerText?: ReactNode;
}

export default function MetasSelect({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  ariaLabel,
  triggerText,
}: MetasSelectProps) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<{ top: number; left: number; width: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  /* Menu portalado pra document.body · ancorado ao trigger (recalcula em
     scroll/resize). Escapa o `overflow: hidden` do Modal sem ser cortado. */
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      const r = rootRef.current?.getBoundingClientRect();
      if (r) setAnchor({ top: r.bottom + 4, left: r.left, width: r.width });
    };
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      const t = event.target as Node;
      if (rootRef.current?.contains(t)) return;
      if (menuRef.current?.contains(t)) return;
      setOpen(false);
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

  const selected = options.find(o => o.value === value);
  const displayLabel = triggerText ?? selected?.label;

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => !disabled && setOpen(prev => !prev)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
      >
        {displayLabel != null && displayLabel !== '' ? (
          <span>{displayLabel}</span>
        ) : (
          <span className={styles.placeholder}>{placeholder ?? 'Selecione'}</span>
        )}
        <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
      </button>
      {open && anchor && createPortal(
        <ul
          ref={menuRef}
          className={styles.menu}
          role="listbox"
          id={listboxId}
          style={{
            position: 'fixed',
            top: anchor.top,
            left: anchor.left,
            width: anchor.width,
            right: 'auto',
            zIndex: 200,
          }}
        >
          {options.map(option => (
            <Fragment key={option.value}>
              {option.separatorBefore && (
                <li className={styles.separator} role="separator" aria-hidden="true" />
              )}
              <li
                role="presentation"
                className={option.onRemove ? styles.optionRow : undefined}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={option.value === value}
                  className={styles.option}
                  disabled={option.disabled}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  {option.label}
                  {option.trailingIcon && (
                    <span className={styles.optionTrailing} aria-hidden="true">
                      {option.trailingIcon}
                    </span>
                  )}
                </button>
                {option.onRemove && (
                  <button
                    type="button"
                    className={styles.optionRemove}
                    aria-label={option.removeLabel ?? 'Excluir'}
                    onClick={e => {
                      e.stopPropagation();
                      setOpen(false);
                      option.onRemove?.();
                    }}
                  >
                    <X size={14} strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
              </li>
            </Fragment>
          ))}
        </ul>,
        document.body,
      )}
    </div>
  );
}
