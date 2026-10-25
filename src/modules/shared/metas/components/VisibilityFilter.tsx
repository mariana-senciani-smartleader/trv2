import { Icon } from '@smartleader/ui';
import { useEffect, useRef, useState } from 'react';
import { ListChecks } from 'lucide-react';
import SelectCheckBox from './SelectCheckBox';
import styles from './multi-select-filter.module.css';

export interface VisibilityState {
  myOkrsOnly: boolean;
  showClosed: boolean;
  showDeleted: boolean;
}

interface VisibilityFilterProps {
  value: VisibilityState;
  onChange: (next: VisibilityState) => void;
}

/**
 * Seletor "Visibilidade" (B/Nova). Visual do MultiSelect do DS (caixa com chips
 * inline + dropdown de checkboxes + "Selecionar/Desselecionar todos"), mas com um
 * rótulo de base FIXO "Padrão" (sem X) que fica no lugar quando "Meus OKRs" não
 * está marcado · os reveals (Encerrados/Excluídos) entram como chips removíveis ao
 * lado. O MultiSelect do DS não permite chip não-removível nem texto junto dos
 * chips, por isso o controle é próprio (sem override de estilo do pacote).
 */
export default function VisibilityFilter({ value, onChange }: VisibilityFilterProps) {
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

  const allSelected = value.myOkrsOnly && value.showClosed && value.showDeleted;
  const anySelected = value.myOkrsOnly || value.showClosed || value.showDeleted;

  const toggleAll = () =>
    onChange(
      allSelected
        ? { myOkrsOnly: false, showClosed: false, showDeleted: false }
        : { myOkrsOnly: true, showClosed: true, showDeleted: true },
    );

  const removeChip = (patch: Partial<VisibilityState>) => (event: React.MouseEvent) => {
    event.stopPropagation();
    onChange({ ...value, ...patch });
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
          {value.myOkrsOnly ? (
            <span className={styles.chip}>
              Meus OKRs
              <button
                type="button"
                className={styles.chipRemove}
                aria-label="Remover Meus OKRs"
                onClick={removeChip({ myOkrsOnly: false })}
              >
                <Icon name="x-close" size={12} strokeWidth={2.4} aria-hidden="true" />
              </button>
            </span>
          ) : (
            <span className={styles.baseLabel}>Padrão</span>
          )}
          {value.showClosed && (
            <span className={styles.chip}>
              Encerrados
              <button
                type="button"
                className={styles.chipRemove}
                aria-label="Remover Encerrados"
                onClick={removeChip({ showClosed: false })}
              >
                <Icon name="x-close" size={12} strokeWidth={2.4} aria-hidden="true" />
              </button>
            </span>
          )}
          {value.showDeleted && (
            <span className={styles.chip}>
              Excluídos
              <button
                type="button"
                className={styles.chipRemove}
                aria-label="Remover Excluídos"
                onClick={removeChip({ showDeleted: false })}
              >
                <Icon name="x-close" size={12} strokeWidth={2.4} aria-hidden="true" />
              </button>
            </span>
          )}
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
          <button
            type="button"
            className={styles.option}
            onClick={() => onChange({ ...value, myOkrsOnly: !value.myOkrsOnly })}
          >
            <SelectCheckBox checked={value.myOkrsOnly} />
            Meus OKRs
          </button>
          <button
            type="button"
            className={styles.option}
            onClick={() => onChange({ ...value, showClosed: !value.showClosed })}
          >
            <SelectCheckBox checked={value.showClosed} />
            Encerrados
          </button>
          <button
            type="button"
            className={styles.option}
            onClick={() => onChange({ ...value, showDeleted: !value.showDeleted })}
          >
            <SelectCheckBox checked={value.showDeleted} />
            Excluídos
          </button>
        </div>
      )}
    </div>
  );
}
