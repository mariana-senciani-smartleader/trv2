import type { ReactNode } from 'react';
import styles from './Chip.module.css';

export interface ChipProps {
  /** Texto/conteúdo do chip. */
  children: ReactNode;
  /** Estado selected · controla visual (cor + border). */
  selected?: boolean;
  /** Toggle handler. Recebe o próximo estado de selected. */
  onToggle?: (next: boolean) => void;
  /** Disabled · não responde a click + visual cinza. */
  disabled?: boolean;
}

/* Chip toggle · pill com border. Usado pra etapas no card de facilitador.
   Implementação simples · `aria-pressed` pra a11y · matches o pattern do
   RadioGroup card. Poderia ser promovido pro sml-ui Tier 1 em phase futura. */
export function Chip({ children, selected, onToggle, disabled }: ChipProps) {
  return (
    <button
      type="button"
      className={styles.chip}
      data-selected={selected || undefined}
      aria-pressed={selected}
      disabled={disabled}
      onClick={() => onToggle?.(!selected)}
    >
      {children}
    </button>
  );
}
