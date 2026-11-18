import type { SiaVariable } from '@smartleader/ui';
import styles from './VariableChips.module.css';

export interface VariableChipsProps {
  variables: readonly SiaVariable[];
  onInsert: (key: string) => void;
}

/**
 * Fila de chips que inserem a variável no cursor do editor.
 *
 * Caminho redundante de propósito: quem já sabe digita `{` e usa o popup; quem
 * não sabe descobre pela UI.
 */
export function VariableChips({ variables, onInsert }: VariableChipsProps) {
  return (
    <div className={styles.row}>
      <span className={styles.hint}>Inserir variável</span>
      {variables.map((variable) => (
        <button
          key={variable.key}
          type="button"
          className={styles.chip}
          title={variable.description}
          /* preventDefault no mousedown preserva a seleção do ProseMirror · sem
             isso o editor perde o foco antes do clique e a variável cai no
             começo do documento. */
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onInsert(variable.key)}
        >
          {variable.label}
        </button>
      ))}
    </div>
  );
}
