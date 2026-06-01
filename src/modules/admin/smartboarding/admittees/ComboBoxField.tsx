import { useEffect, useMemo, useRef, useState } from 'react';
import { Input } from '@smartleader/ui';
import { ChevronDown, Plus, Check } from 'lucide-react';
import styles from './ComboBoxField.module.css';

/**
 * ComboBoxField · single-select creatable com busca.
 *
 * Stopgap local até o `@smartleader/ui` ganhar Combobox/Select Tier 1 (gap P0
 * do DS4). Usa o próprio `Input` do DS como campo (visual idêntico aos demais
 * campos do form) + um dropdown próprio: filtra as opções existentes conforme
 * digita e oferece "Criar" quando o texto não casa com nenhuma opção. O valor
 * é texto livre · escolher uma sugestão só preenche o campo.
 */
export interface ComboBoxFieldProps {
  label?: string;
  value: string;
  options: ReadonlyArray<string>;
  placeholder?: string;
  onChange: (value: string) => void;
}

/* Rola o ancestral scrollable (ou window) pra caber o panel quando falta
   espaço abaixo · mesmo comportamento do MultiSelectField dentro do modal. */
function ensureDropdownFits(trigger: HTMLElement, panelHeight = 260): void {
  let parent: HTMLElement | null = trigger.parentElement;
  while (parent) {
    const overflowY = getComputedStyle(parent).overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') break;
    parent = parent.parentElement;
  }
  const triggerRect = trigger.getBoundingClientRect();
  const containerBottom = parent
    ? parent.getBoundingClientRect().bottom
    : window.innerHeight;
  const needed = panelHeight + 22;
  const spaceBelow = containerBottom - triggerRect.bottom;
  if (spaceBelow >= needed) return;
  const shortfall = needed - spaceBelow;
  if (parent) parent.scrollBy({ top: shortfall, behavior: 'smooth' });
  else window.scrollBy({ top: shortfall, behavior: 'smooth' });
}

export function ComboBoxField({
  label,
  value,
  options,
  placeholder,
  onChange,
}: ComboBoxFieldProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const query = value.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      query === ''
        ? options
        : options.filter((o) => o.toLowerCase().includes(query)),
    [options, query],
  );
  const exactMatch = options.some((o) => o.toLowerCase() === query);
  const canCreate = value.trim() !== '' && !exactMatch;

  /* Fecha no click fora. */
  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  /* Rola pra caber o panel ao abrir. */
  useEffect(() => {
    if (open && containerRef.current) ensureDropdownFits(containerRef.current);
  }, [open]);

  function choose(next: string) {
    onChange(next);
    setOpen(false);
  }

  return (
    <div className={styles.wrapper} ref={containerRef}>
      <Input
        label={label}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        iconTrailing={
          <ChevronDown
            size={16}
            strokeWidth={2}
            className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
          />
        }
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
        }}
      />

      {open && (filtered.length > 0 || canCreate) && (
        <ul className={styles.panel} role="listbox">
          {filtered.map((opt) => {
            const selected = opt.toLowerCase() === query;
            return (
              <li key={opt}>
                <button
                  type="button"
                  className={`${styles.option} ${selected ? styles.optionSelected : ''}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    choose(opt);
                  }}
                >
                  <span>{opt}</span>
                  {selected && <Check size={14} strokeWidth={2.4} />}
                </button>
              </li>
            );
          })}
          {canCreate && (
            <li>
              <button
                type="button"
                className={`${styles.option} ${styles.createOption}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(value.trim());
                }}
              >
                <Plus size={14} strokeWidth={2.4} />
                <span>
                  Criar &ldquo;{value.trim()}&rdquo;
                </span>
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
