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
import { ChevronDown, Plus, X } from 'lucide-react';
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
  /** Ação custom ao clicar (em vez de selecionar o value). Usada pela option
   *  sintética de "Criar" no modo searchable. */
  onSelect?: () => void;
}

interface MetasSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: MetasSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  triggerText?: ReactNode;
  /** Combobox com busca · troca o trigger por um input que filtra as options. */
  searchable?: boolean;
  /** Quando o texto buscado não bate em nenhuma option, oferece "Criar «texto»"
   *  no fim da lista. Só aplica no modo searchable. */
  onCreate?: (query: string) => void;
  /** Rótulo da option de criar · default `Criar "texto"`. */
  createLabel?: (query: string) => ReactNode;
  /** Limite de caracteres do input de busca (modo searchable) · limita também o
   *  texto que vira "Criar «texto»". */
  maxLength?: number;
}

/** Normaliza pra busca: minúsculas e sem acentos (remove marcas combinantes). */
function normalize(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

const CREATE_VALUE = '__metas_select_create__';

export default function MetasSelect({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  ariaLabel,
  triggerText,
  searchable,
  onCreate,
  createLabel,
  maxLength,
}: MetasSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [anchor, setAnchor] = useState<{ top: number; left: number; width: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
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
      setQuery('');
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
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

  /* Texto pesquisável de uma option · usa o label quando string, senão o value. */
  const optionText = (o: MetasSelectOption) => (typeof o.label === 'string' ? o.label : o.value);

  const trimmedQuery = query.trim();
  const filtered =
    searchable && trimmedQuery
      ? options.filter(o => normalize(optionText(o)).includes(normalize(trimmedQuery)))
      : options;
  /* "Criar «texto»" só quando há busca sem match exato e o consumidor permite. */
  const showCreate =
    Boolean(searchable && onCreate && trimmedQuery) &&
    !options.some(o => normalize(optionText(o)) === normalize(trimmedQuery));
  const displayedOptions: MetasSelectOption[] = showCreate
    ? [
        ...filtered,
        {
          value: CREATE_VALUE,
          label: createLabel ? createLabel(trimmedQuery) : `Criar "${trimmedQuery}"`,
          separatorBefore: filtered.length > 0,
          trailingIcon: <Plus size={16} strokeWidth={2} aria-hidden="true" />,
          onSelect: () => onCreate?.(trimmedQuery),
        },
      ]
    : filtered;

  const selectOption = (option: MetasSelectOption) => {
    if (option.onSelect) option.onSelect();
    else onChange(option.value);
    setQuery('');
    setOpen(false);
  };

  return (
    <div className={styles.root} ref={rootRef}>
      {searchable ? (
        <div
          className={disabled ? `${styles.trigger} ${styles.triggerDisabled}` : styles.trigger}
          onClick={() => {
            if (disabled) return;
            setOpen(true);
            inputRef.current?.focus();
          }}
        >
          <input
            ref={inputRef}
            type="text"
            className={styles.searchInput}
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-label={ariaLabel}
            disabled={disabled}
            maxLength={maxLength}
            placeholder={placeholder ?? 'Selecione'}
            value={open ? query : value}
            onChange={e => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => {
              setOpen(true);
              setQuery('');
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' && open && displayedOptions.length > 0) {
                e.preventDefault();
                selectOption(displayedOptions[0]);
              }
            }}
          />
          <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
        </div>
      ) : (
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
      )}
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
          {displayedOptions.map(option => (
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
                  onClick={() => selectOption(option)}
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
                      setQuery('');
                      option.onRemove?.();
                    }}
                  >
                    <X size={14} strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
              </li>
            </Fragment>
          ))}
          {displayedOptions.length === 0 && (
            <li className={styles.emptyState} role="presentation">
              Nenhum resultado
            </li>
          )}
        </ul>,
        document.body,
      )}
    </div>
  );
}
