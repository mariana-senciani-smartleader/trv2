import { ChevronDown } from 'lucide-react';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import BR from 'country-flag-icons/react/3x2/BR';
import ES from 'country-flag-icons/react/3x2/ES';
import US from 'country-flag-icons/react/3x2/US';
import { useLanguage } from '../../../../hooks/useLanguage';
import {
  LOGIN_COPY,
  resolveLoginLocale,
  type LoginLocale,
} from '../login-copy';
import styles from './LanguageSwitcher.module.css';

const FLAG_STYLE: CSSProperties = {
  width: 21,
  height: 14,
  borderRadius: 3,
  display: 'block',
};

const OPTIONS: { id: LoginLocale; flag: ReactNode }[] = [
  { id: 'pt-BR', flag: <BR style={FLAG_STYLE} title="Brasil" /> },
  { id: 'en-US', flag: <US style={FLAG_STYLE} title="United States" /> },
  { id: 'es-ES', flag: <ES style={FLAG_STYLE} title="España" /> },
];

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const locale = resolveLoginLocale(language);
  const copy = LOGIN_COPY[locale];
  const selected = OPTIONS.find((option) => option.id === locale) ?? OPTIONS[0];
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div className={styles.root} ref={rootRef}>
      <span className={styles.visuallyHidden} id={`${listId}-label`}>
        {copy.languageLabel}
      </span>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${listId}-label`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={styles.flag}>{selected.flag}</span>
        <span className={styles.label}>{copy.languages[selected.id]}</span>
        <ChevronDown className={styles.chevron} size={16} aria-hidden />
      </button>

      {open ? (
        <ul
          id={listId}
          className={styles.menu}
          role="listbox"
          aria-labelledby={`${listId}-label`}
        >
          {OPTIONS.map((option) => {
            const isSelected = option.id === locale;
            return (
              <li key={option.id} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`${styles.option} ${isSelected ? styles.optionSelected : ''}`}
                  onClick={() => {
                    setLanguage(option.id);
                    setOpen(false);
                  }}
                >
                  <span className={styles.flag}>{option.flag}</span>
                  <span className={styles.label}>{copy.languages[option.id]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
