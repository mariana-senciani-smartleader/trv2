import { Icon } from '@smartleader/ui';
import { useEffect, useRef, useState } from 'react';
import { ListChecks } from 'lucide-react';
import type { KrEditRole } from '../logic/visibility';
import SelectCheckBox from './SelectCheckBox';
import styles from './multi-select-filter.module.css';

interface KrEditRolesSelectProps {
  /** Papéis que podem editar KR. "admin" é implícito/fixo · sempre editor. */
  value: KrEditRole[];
  onChange: (roles: KrEditRole[]) => void;
}

/** Papéis opcionais (o Administrador da conta é fixo, fora desta lista).
 *  Ordem por ALCANCE decrescente · administração delegada, gestão, execução. */
const OPTIONAL_ROLES: { value: Exclude<KrEditRole, 'admin'>; label: string }[] = [
  { value: 'admin-unit', label: 'Administrador comum' },
  { value: 'leader', label: 'Gestor' },
  { value: 'collaborator', label: 'Colaborador' },
];

/**
 * Seletor "Quem pode editar KRs" (Configurações). Caixa com chips inline + dropdown,
 * com "Administrador" como rótulo de base FIXO (sem X · sempre editor, não desmarcável)
 * e Gestor/Colaborador como chips removíveis. O dropdown replica 1:1 o option-row do
 * MultiSelect do DS (box 16px próprio, texto sm, gap 10px) · o DS não usa o componente
 * Checkbox aqui, por isso desenhamos o box (mesmo motivo do controle próprio).
 */
export default function KrEditRolesSelect({ value, onChange }: KrEditRolesSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const has = (role: KrEditRole) => value.includes(role);

  // Admin é sempre garantido · toda mudança normaliza pra mantê-lo na lista.
  const setRole = (role: Exclude<KrEditRole, 'admin'>, on: boolean) => {
    const next = new Set<KrEditRole>(value);
    next.add('admin');
    if (on) next.add(role);
    else next.delete(role);
    onChange(Array.from(next));
  };

  const allSelected = OPTIONAL_ROLES.every(r => has(r.value));
  const anySelected = OPTIONAL_ROLES.some(r => has(r.value));

  const toggleAll = () =>
    onChange(allSelected ? ['admin'] : ['admin', ...OPTIONAL_ROLES.map(r => r.value)]);

  const removeChip = (role: Exclude<KrEditRole, 'admin'>) => (event: React.MouseEvent) => {
    event.stopPropagation();
    setRole(role, false);
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <div
        role="button"
        tabIndex={0}
        className={styles.control}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpen(o => !o);
          }
        }}
      >
        <ListChecks size={16} strokeWidth={2} className={styles.leadingIcon} aria-hidden="true" />
        <div className={styles.chips}>
          <span className={styles.baseLabel}>Administrador</span>
          {OPTIONAL_ROLES.filter(r => has(r.value)).map(r => (
            <span key={r.value} className={styles.chip}>
              {r.label}
              <button
                type="button"
                className={styles.chipRemove}
                aria-label={`Remover ${r.label}`}
                onClick={removeChip(r.value)}
              >
                <Icon name="x-close" size={12} strokeWidth={2.4} aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
        <Icon name="chevron-down" size={16} strokeWidth={2} className={styles.chevron} aria-hidden="true" />
      </div>
      {open && (
        <div className={styles.panel} role="menu">
          <button
            type="button"
            className={`${styles.option} ${styles.selectAllOption}`}
            onClick={toggleAll}
          >
            <SelectCheckBox checked={allSelected} indeterminate={anySelected && !allSelected} />
            {allSelected ? 'Desselecionar todos' : 'Selecionar todos'}
          </button>
          <div className={styles.separator} aria-hidden="true" />
          {OPTIONAL_ROLES.map(r => (
            <button
              key={r.value}
              type="button"
              className={styles.option}
              onClick={() => setRole(r.value, !has(r.value))}
            >
              <SelectCheckBox checked={has(r.value)} />
              {r.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
