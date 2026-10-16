import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Checkbox, SmartFilter, SmartFilterSection, useAnchoredPosition, useEscapeKey } from '@smartleader/ui';
import { EMPTY_SEGMENTS, SEGMENT_FIELDS, SEGMENT_FIELD_LABELS, type SegmentField, type SegmentSelection } from '../rules';
import styles from './SegmentFilterPopover.module.css';

/* Largura do painel do Filtro Smart · cabe o maior cargo do mock numa linha. */
const PANEL_WIDTH = 340;
const VIEWPORT_GUTTER = 8;

/* O useAnchoredPosition do pacote é de dropdown: largura = trigger. Aqui o painel
   é mais largo que o botão, então a largura e o `left` saem daqui · alinhado pela
   borda esquerda do trigger e preso ao viewport. */
function panelPosition(anchored: CSSProperties | null): CSSProperties {
  if (!anchored || typeof anchored.left !== 'number') return { visibility: 'hidden' };
  const maxLeft = window.innerWidth - PANEL_WIDTH - VIEWPORT_GUTTER;
  const left = Math.max(VIEWPORT_GUTTER, Math.min(anchored.left, maxLeft));
  return { ...anchored, left, width: PANEL_WIDTH };
}

interface SegmentFilterPopoverProps {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  options: Record<SegmentField, string[]>;
  value: SegmentSelection;
  onApply: (segments: SegmentSelection) => void;
  onClose: () => void;
}

/** Filtro Smart do relatório · o rascunho só vira filtro no "Aplicar". */
export function SegmentFilterPopover(props: SegmentFilterPopoverProps) {
  if (!props.open) return null;
  /* Monta a cada abertura · o rascunho nasce do filtro aplicado, sem efeito pra sincronizar. */
  return <SegmentFilterBody {...props} />;
}

function SegmentFilterBody({ anchorRef, options, value, onApply, onClose }: SegmentFilterPopoverProps) {
  const [draft, setDraft] = useState<SegmentSelection>(value);
  const panelRef = useRef<HTMLDivElement>(null);
  const anchored = useAnchoredPosition(anchorRef, true, { gap: 8, estimatedHeight: 520 });
  useEscapeKey(onClose, true);

  /* Clique fora fecha · o trigger fica de fora pra não reabrir no mesmo clique. */
  useEffect(() => {
    function handle(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onClose();
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [anchorRef, onClose]);

  function toggle(field: SegmentField, option: string, checked: boolean) {
    setDraft((current) => ({
      ...current,
      [field]: checked ? [...current[field], option] : current[field].filter((item) => item !== option),
    }));
  }

  return createPortal(
    <div ref={panelRef} className={styles.panel} style={panelPosition(anchored)} role="dialog" aria-label="Filtro Smart">
      <SmartFilter
        title="Filtro Smart"
        description="Recorta as pendências pelos dados de quem precisa assinar."
        clearLabel="Limpar"
        applyLabel="Aplicar"
        onClear={() => setDraft(EMPTY_SEGMENTS)}
        onApply={() => {
          onApply(draft);
          onClose();
        }}
      >
        {SEGMENT_FIELDS.map((field) => {
          const selected = draft[field];
          const title = SEGMENT_FIELD_LABELS[field];
          return (
            <SmartFilterSection
              key={field}
              title={selected.length > 0 ? `${title} · ${selected.length}` : title}
              defaultOpen={selected.length > 0}
            >
              <div className={styles.options}>
                {options[field].map((option) => (
                  <Checkbox
                    key={option}
                    checked={selected.includes(option)}
                    onChange={(checked) => toggle(field, option, checked)}
                  >
                    {option}
                  </Checkbox>
                ))}
              </div>
            </SmartFilterSection>
          );
        })}
      </SmartFilter>
    </div>,
    document.body,
  );
}
