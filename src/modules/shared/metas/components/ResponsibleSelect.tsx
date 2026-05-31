import { useEffect, useRef, useState } from 'react';
import { User } from 'lucide-react';
import { Input } from '@smartleader/ui';
import { isKnownCollaborator, searchCollaborators } from '../logic/collaborators';
import styles from '../styles/select.module.css';

interface ResponsibleSelectProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  autoFocus?: boolean;
}

/**
 * Combobox de Responsável · não é edição livre. Digitar filtra a lista de
 * colaboradores por substring (sem acento/caixa); o valor só é commitado ao
 * escolher uma opção. Ao sair do campo (blur) com texto que não bate em ninguém,
 * reverte pro último valor válido.
 */
export default function ResponsibleSelect({
  value,
  onChange,
  label = 'Responsável',
  required,
  placeholder = 'Buscar colaborador...',
  hint,
  autoFocus,
}: ResponsibleSelectProps) {
  // query inicia no valor (default/edição já vêm no mount · o form remonta por
  // `key` ao trocar de registro, então não precisa sincronizar via effect).
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery(value);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open, value]);

  const matches = searchCollaborators(query);

  const commit = (name: string) => {
    onChange(name);
    setQuery(name);
    setOpen(false);
  };

  const handleBlur = () => {
    // Commit se o texto bate exatamente num colaborador; senão reverte.
    if (isKnownCollaborator(query)) {
      const exact = matches.find(m => m.toLowerCase() === query.trim().toLowerCase());
      commit(exact ?? query.trim());
    } else {
      setQuery(value);
      setOpen(false);
    }
  };

  return (
    <div className={styles.root} ref={rootRef}>
      <Input
        label={label}
        required={required}
        iconLeading={<User size={16} />}
        hint={hint}
        placeholder={placeholder}
        value={query}
        autoFocus={autoFocus}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        onChange={e => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={handleBlur}
        onKeyDown={e => {
          if (e.key === 'Enter' && open && matches.length > 0) {
            e.preventDefault();
            commit(matches[0]);
          } else if (e.key === 'Escape') {
            setQuery(value);
            setOpen(false);
          }
        }}
      />
      {open && matches.length > 0 && (
        <ul className={styles.menu} role="listbox">
          {matches.map(name => (
            <li key={name} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={name === value}
                className={styles.option}
                // mousedown antes do blur · preventDefault mantém o foco e evita
                // que o handleBlur reverta antes do clique selecionar.
                onMouseDown={e => e.preventDefault()}
                onClick={() => commit(name)}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
