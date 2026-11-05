import { Icon } from '@smartleader/ui';
import styles from './multi-select-filter.module.css';

interface SelectCheckBoxProps {
  checked: boolean;
  /** Estado "mixed" (traço) · usado no master "Selecionar todos" parcial. */
  indeterminate?: boolean;
}

/**
 * Box de checkbox dos seletores tipo MultiSelect do Metas (VisibilityFilter e
 * KrEditRolesSelect). Replica o box do MultiSelect do DS (16px, brand-600 marcado).
 * O DS não usa o componente Checkbox no MultiSelect (acopla box↔texto), por isso o
 * box é próprio. Decorativo · o `<button>`/label ao redor carrega o estado e a ação.
 */
export default function SelectCheckBox({ checked, indeterminate }: SelectCheckBoxProps) {
  const on = checked || indeterminate;
  return (
    <span className={`${styles.box} ${on ? styles.boxChecked : ''}`.trim()} aria-hidden="true">
      {indeterminate ? (
        <Icon name="minus" size={12} strokeWidth={3} />
      ) : checked ? (
        <Icon name="check" size={12} strokeWidth={3} />
      ) : null}
    </span>
  );
}
