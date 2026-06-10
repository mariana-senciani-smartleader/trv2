import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

/**
 * MultiSelectField · multiselect com chips + search + checkboxes.
 *
 * Cópia local do `MultiselectField` que vive no exemplo "Áreas de atuação"
 * do NutBook (`sml-ui/apps/nutbook/src/manifest/actions.tsx`). Promoção
 * formal a Tier 1 do `@smartleader/ui` fica como follow-up.
 *
 * UX:
 * - Click no trigger abre o panel (input ganha foco).
 * - Digite → filtra opções por label.
 * - Cada opção é um checkbox · click toggle.
 * - "Selecionar todos" (visíveis pelo filtro) com estado indeterminate.
 * - Chips selecionados aparecem dentro do trigger · X close remove.
 * - Backspace no input vazio remove o último chip.
 * - Esc / click fora fecha o panel.
 */

export interface MultiSelectOption {
  value: string;
  label: string;
}

export interface MultiSelectFieldProps {
  id: string;
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  iconLeading?: ReactNode;
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  placeholder?: string;
  disabled?: boolean;
  onChange?: (values: string[]) => void;
}

/* Panel ancorado abaixo do trigger · sombra de 3 camadas casa com Modal. */
const dropdownPanelStyle: CSSProperties = {
  position: 'absolute',
  top: 'calc(100% + 2px)',
  left: 0,
  right: 0,
  zIndex: 50,
  margin: 0,
  padding: 6,
  listStyle: 'none',
  background: 'var(--sl-bg-primary)',
  border: '1px solid var(--sl-border-secondary)',
  borderRadius: 'var(--sl-radius-md)',
  boxShadow:
    '0 12px 16px 0 rgba(10, 13, 18, 0.08), 0 4px 6px 0 rgba(10, 13, 18, 0.03), 0 2px 2px 0 rgba(10, 13, 18, 0.04)',
  maxHeight: 280,
  overflowY: 'auto',
};

const dropdownOptionStyle = (opts: {
  selected: boolean;
  highlighted: boolean;
  disabled: boolean;
}): CSSProperties => ({
  display: 'flex',
  width: '100%',
  alignItems: 'center',
  gap: 10,
  padding: '8px 10px',
  background: opts.highlighted
    ? 'var(--sl-bg-secondary)'
    : opts.selected
      ? 'var(--sl-brand-50)'
      : 'transparent',
  border: 'none',
  borderRadius: 'var(--sl-radius-sm)',
  cursor: opts.disabled ? 'not-allowed' : 'pointer',
  font: 'inherit',
  fontSize: 14,
  color: opts.disabled ? 'var(--sl-gray-500)' : 'var(--sl-text-primary)',
  textAlign: 'left',
  opacity: opts.disabled ? 0.6 : 1,
});

/* Garante que o panel cabe abaixo do trigger · rola o scrollable ancestral
   ou window quando faltar espaço. */
function ensureDropdownFits(trigger: HTMLElement, panelHeight = 280): void {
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
  const buffer = 16;
  const needed = panelHeight + buffer + 6;
  const spaceBelow = containerBottom - triggerRect.bottom;
  if (spaceBelow >= needed) return;
  const shortfall = needed - spaceBelow;
  if (parent) {
    parent.scrollBy({ top: shortfall, behavior: 'smooth' });
  } else {
    window.scrollBy({ top: shortfall, behavior: 'smooth' });
  }
}

export function MultiSelectField({
  id,
  label,
  required,
  hint,
  error,
  iconLeading,
  options,
  value,
  defaultValue,
  placeholder = 'Selecione um ou mais',
  disabled,
  onChange,
}: MultiSelectFieldProps) {
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState<string[]>(defaultValue ?? []);
  const selected = isControlled ? (value ?? []) : internal;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const isDestructive = !!error;
  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(search.trim().toLowerCase()),
  );

  /* Fecha no click fora · só monta listener quando aberto. */
  useEffect(() => {
    if (!open) return;
    function handleDocClick(e: MouseEvent) {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch('');
      }
    }
    document.addEventListener('mousedown', handleDocClick);
    return () => document.removeEventListener('mousedown', handleDocClick);
  }, [open]);

  /* Auto-focus do input de busca ao abrir. */
  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  /* Scroll pra caber o panel se faltar espaço abaixo. */
  useEffect(() => {
    if (open && triggerRef.current) ensureDropdownFits(triggerRef.current);
  }, [open]);

  function commit(next: string[]) {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  }

  function toggle(val: string) {
    if (selected.includes(val)) {
      commit(selected.filter((v) => v !== val));
    } else {
      commit([...selected, val]);
    }
  }

  function remove(val: string) {
    commit(selected.filter((v) => v !== val));
  }

  function toggleAll() {
    const filteredValues = filtered.map((o) => o.value);
    const allSelected = filteredValues.every((v) => selected.includes(v));
    if (allSelected) {
      commit(selected.filter((v) => !filteredValues.includes(v)));
    } else {
      commit(Array.from(new Set([...selected, ...filteredValues])));
    }
  }

  function handleSearchKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      setSearch('');
    } else if (e.key === 'Backspace' && search === '' && selected.length > 0) {
      e.preventDefault();
      remove(selected[selected.length - 1]);
    }
  }

  const selectedOptions = selected
    .map((v) => options.find((o) => o.value === v))
    .filter((o): o is MultiSelectOption => Boolean(o));

  const filteredSelectedCount = filtered.reduce(
    (n, o) => n + (selected.includes(o.value) ? 1 : 0),
    0,
  );
  const allFilteredSelected =
    filtered.length > 0 && filteredSelectedCount === filtered.length;
  const someFilteredSelected =
    filteredSelectedCount > 0 && !allFilteredSelected;

  return (
    <div
      ref={containerRef}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        width: '100%',
        position: 'relative',
      }}
    >
      {label && (
        <label
          htmlFor={id}
          style={{
            display: 'flex',
            gap: 2,
            alignItems: 'baseline',
            fontSize: 14,
            fontWeight: 500,
            color: 'var(--sl-text-secondary)',
          }}
        >
          <span>{label}</span>
          {required && (
            <span aria-hidden style={{ color: 'var(--sl-brand-600)' }}>
              *
            </span>
          )}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        <div
          ref={triggerRef}
          onClick={() => {
            if (disabled) return;
            if (!open) setOpen(true);
            searchRef.current?.focus();
          }}
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 6,
            width: '100%',
            minHeight: 40,
            padding: '6px 38px 6px 14px',
            background: disabled ? 'var(--sl-gray-100)' : 'var(--sl-bg-primary)',
            border: `1px solid ${
              isDestructive
                ? 'var(--sl-error-300)'
                : open
                  ? 'var(--sl-brand-300)'
                  : 'var(--sl-border-primary)'
            }`,
            borderRadius: 'var(--sl-radius-md)',
            boxShadow: disabled
              ? 'none'
              : isDestructive
                ? '0 0 0 4px var(--sl-error-100), 0 1px 2px 0 rgba(10,13,18,0.05)'
                : open
                  ? '0 0 0 4px var(--sl-brand-100), 0 1px 2px 0 rgba(10,13,18,0.05)'
                  : '0 1px 2px 0 rgba(10,13,18,0.05)',
            cursor: disabled ? 'not-allowed' : 'text',
            boxSizing: 'border-box',
            transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
          }}
        >
          {iconLeading && (
            <span
              aria-hidden
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                flexShrink: 0,
                color: 'var(--sl-text-tertiary)',
              }}
            >
              {iconLeading}
            </span>
          )}
          {selectedOptions.map((o) => (
            <span
              key={o.value}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 4px 2px 8px',
                background: 'var(--sl-brand-50)',
                border: '1px solid var(--sl-brand-200)',
                borderRadius: 'var(--sl-radius-sm)',
                fontSize: 13,
                fontWeight: 500,
                color: 'var(--sl-brand-700)',
                lineHeight: 1.4,
              }}
            >
              {o.label}
              <button
                type="button"
                aria-label={`Remover ${o.label}`}
                disabled={disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!disabled) remove(o.value);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 18,
                  height: 18,
                  padding: 0,
                  background: 'transparent',
                  border: 'none',
                  borderRadius: 'var(--sl-radius-xs)',
                  color: 'var(--sl-brand-700)',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.12s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--sl-brand-100)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <X size={12} strokeWidth={2.4} aria-hidden />
              </button>
            </span>
          ))}
          <input
            ref={searchRef}
            id={id}
            type="text"
            value={search}
            disabled={disabled}
            placeholder={selectedOptions.length === 0 ? placeholder : ''}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-invalid={isDestructive}
            onChange={(e) => {
              setSearch(e.target.value);
              if (!open) setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleSearchKey}
            style={{
              flex: 1,
              minWidth: 80,
              height: 26,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              padding: 0,
              fontFamily: 'var(--sl-font-family-body)',
              fontSize: 14,
              color: disabled ? 'var(--sl-gray-500)' : 'var(--sl-text-primary)',
            }}
          />
          <ChevronDown
            size={16}
            aria-hidden
            style={{
              position: 'absolute',
              top: '50%',
              right: 14,
              transform: `translateY(-50%) rotate(${open ? 180 : 0}deg)`,
              color: disabled ? 'var(--sl-gray-500)' : 'var(--sl-text-tertiary)',
              transition: 'transform 0.15s ease',
              pointerEvents: 'none',
            }}
          />
        </div>
        {open && !disabled && (
          <ul
            role="listbox"
            aria-multiselectable
            aria-labelledby={label ? id : undefined}
            style={dropdownPanelStyle}
          >
            {filtered.length === 0 && (
              <li
                style={{
                  padding: '12px 10px',
                  fontSize: 14,
                  color: 'var(--sl-text-tertiary)',
                  textAlign: 'center',
                }}
              >
                Nenhum resultado para &quot;{search}&quot;
              </li>
            )}
            {filtered.length > 0 && (
              <>
                <li>
                  <button
                    type="button"
                    role="option"
                    aria-selected={allFilteredSelected}
                    onClick={toggleAll}
                    style={{
                      ...dropdownOptionStyle({
                        selected: false,
                        highlighted: false,
                        disabled: false,
                      }),
                      fontWeight: 600,
                    }}
                  >
                    <span
                      aria-hidden
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 16,
                        height: 16,
                        flexShrink: 0,
                        background:
                          allFilteredSelected || someFilteredSelected
                            ? 'var(--sl-brand-600)'
                            : 'var(--sl-bg-primary)',
                        border: `1px solid ${
                          allFilteredSelected || someFilteredSelected
                            ? 'var(--sl-brand-600)'
                            : 'var(--sl-border-primary)'
                        }`,
                        borderRadius: 'var(--sl-radius-xs)',
                        transition:
                          'background-color 0.12s ease, border-color 0.12s ease',
                      }}
                    >
                      {allFilteredSelected && (
                        <Check size={12} strokeWidth={3} style={{ color: '#fff' }} />
                      )}
                      {someFilteredSelected && (
                        <span
                          style={{
                            width: 8,
                            height: 2,
                            background: '#fff',
                            borderRadius: 1,
                          }}
                        />
                      )}
                    </span>
                    <span style={{ flex: 1 }}>
                      {allFilteredSelected ? 'Desselecionar todos' : 'Selecionar todos'}
                      {search && ` (${filtered.length} filtrados)`}
                    </span>
                  </button>
                </li>
                <li
                  role="separator"
                  aria-hidden
                  style={{
                    margin: '4px 6px',
                    height: 1,
                    background: 'var(--sl-border-secondary)',
                  }}
                />
              </>
            )}
            {filtered.map((o) => {
              const isSelected = selected.includes(o.value);
              return (
                <li key={o.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => toggle(o.value)}
                    style={dropdownOptionStyle({
                      selected: isSelected,
                      highlighted: false,
                      disabled: false,
                    })}
                  >
                    <span
                      aria-hidden
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 16,
                        height: 16,
                        flexShrink: 0,
                        background: isSelected
                          ? 'var(--sl-brand-600)'
                          : 'var(--sl-bg-primary)',
                        border: `1px solid ${
                          isSelected ? 'var(--sl-brand-600)' : 'var(--sl-border-primary)'
                        }`,
                        borderRadius: 'var(--sl-radius-xs)',
                        transition:
                          'background-color 0.12s ease, border-color 0.12s ease',
                      }}
                    >
                      {isSelected && (
                        <Check size={12} strokeWidth={3} style={{ color: '#fff' }} />
                      )}
                    </span>
                    <span style={{ flex: 1 }}>{o.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {error && (
        <span style={{ fontSize: 14, color: 'var(--sl-error-600)' }} role="alert">
          {error}
        </span>
      )}
      {!error && hint && (
        <span style={{ fontSize: 14, color: 'var(--sl-text-tertiary)' }}>
          {hint}
        </span>
      )}
    </div>
  );
}
