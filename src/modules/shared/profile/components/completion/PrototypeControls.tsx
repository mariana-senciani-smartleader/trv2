import { Button, DropdownMenu, Icon } from '@smartleader/ui';
import type { CompletionStateId, FloatLayoutId } from '../../data/profileCompletion';
import { COMPLETION_STATES, FLOAT_LAYOUTS } from '../../data/profileCompletion';
import styles from './PrototypeControls.module.css';

export interface PrototypeControlsProps {
  floatLayout: FloatLayoutId;
  onFloatLayoutChange: (id: FloatLayoutId) => void;
  state: CompletionStateId;
  onStateChange: (id: CompletionStateId) => void;
}

/** Check à esquerda do item selecionado · espaço reservado nos demais. */
function itemIcon(selected: boolean) {
  return selected ? (
    <Icon name="check" variant="single" size={16} strokeWidth={2.5} />
  ) : (
    <span className={styles.iconSpacer} />
  );
}

/**
 * Controles do protótipo · **não vão para produção**.
 *
 * Na rodada 2 o card já está escolhido, então o controle de estilo virou
 * **layout do float** (lateral ou inferior) · é o que vai a gate. O de estado
 * continua com 0%, 50% e 100%.
 */
export function PrototypeControls({
  floatLayout,
  onFloatLayoutChange,
  state,
  onStateChange,
}: PrototypeControlsProps) {
  const currentLayout = FLOAT_LAYOUTS.find((l) => l.id === floatLayout);
  const currentState = COMPLETION_STATES.find((s) => s.id === state);

  return (
    <div className={styles.panel}>
      <span className={styles.tag}>Protótipo</span>

      <DropdownMenu
        placement="bottom-start"
        trigger={
          <Button
            size="sm"
            variant="secondary"
            iconTrailing={<Icon name="chevron-down" variant="single" size={16} strokeWidth={2} />}
          >
            Float: {currentLayout?.label}
          </Button>
        }
        items={FLOAT_LAYOUTS.map((l) => ({
          id: l.id,
          label: l.label,
          icon: itemIcon(l.id === floatLayout),
          onSelect: () => onFloatLayoutChange(l.id),
        }))}
      />

      <DropdownMenu
        placement="bottom-start"
        trigger={
          <Button
            size="sm"
            variant="secondary"
            iconTrailing={<Icon name="chevron-down" variant="single" size={16} strokeWidth={2} />}
          >
            Estado: {currentState?.label}
          </Button>
        }
        items={COMPLETION_STATES.map((s) => ({
          id: s.id,
          label: `${s.label} · ${s.hint}`,
          icon: itemIcon(s.id === state),
          onSelect: () => onStateChange(s.id),
        }))}
      />
    </div>
  );
}

export default PrototypeControls;
