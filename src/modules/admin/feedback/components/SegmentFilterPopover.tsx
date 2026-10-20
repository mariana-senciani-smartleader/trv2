import { useState } from 'react';
import { Badge, Button, Checkbox, Icon, Popover, SmartFilter, SmartFilterSection } from '@smartleader/ui';
import {
  EMPTY_SEGMENTS,
  SEGMENT_FIELDS,
  SEGMENT_FIELD_LABELS,
  countSelectedSegments,
  type SegmentField,
  type SegmentSelection,
} from '../rules';
import styles from './SegmentFilterPopover.module.css';

/* Largura do painel · cabe o maior cargo do mock numa linha. */
const PANEL_WIDTH = 340;

interface SegmentFilterPopoverProps {
  options: Record<SegmentField, string[]>;
  value: SegmentSelection;
  onApply: (segments: SegmentSelection) => void;
}

/**
 * Filtro Smart do relatório · botão + painel no `Popover` do DS (portal, posição,
 * clique fora e Esc são dele). O contador de valores aplicados vai num `Badge` no
 * fim do botão, como no Filtro Smart do Turnover.
 */
export function SegmentFilterPopover({ options, value, onApply }: SegmentFilterPopoverProps) {
  const [open, setOpen] = useState(false);
  const applied = countSelectedSegments(value);

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      placement="bottom-start"
      maxWidth={PANEL_WIDTH}
      trigger={
        <Button
          variant="secondary"
          iconLeading={<Icon name="filter-lines" size={20} />}
          iconTrailing={
            applied > 0 ? (
              <Badge
                size="sm"
                color="brand"
                type="pill-color"
                aria-label={applied === 1 ? '1 filtro aplicado' : `${applied} filtros aplicados`}
              >
                {String(applied).padStart(2, '0')}
              </Badge>
            ) : undefined
          }
          aria-haspopup="dialog"
        >
          Filtro Smart
        </Button>
      }
    >
      {/* Monta a cada abertura · o rascunho nasce do filtro aplicado, sem efeito pra sincronizar. */}
      {open && (
        <SegmentFilterBody
          options={options}
          value={value}
          onApply={(segments) => {
            onApply(segments);
            setOpen(false);
          }}
        />
      )}
    </Popover>
  );
}

/** O rascunho só vira filtro no "Aplicar". */
function SegmentFilterBody({ options, value, onApply }: SegmentFilterPopoverProps) {
  const [draft, setDraft] = useState<SegmentSelection>(value);

  function toggle(field: SegmentField, option: string, checked: boolean) {
    setDraft((current) => ({
      ...current,
      [field]: checked ? [...current[field], option] : current[field].filter((item) => item !== option),
    }));
  }

  return (
    <div className={styles.body} role="dialog" aria-label="Filtro Smart">
      <SmartFilter
        title="Filtro Smart"
        description="Recorta as pendências pelos dados de quem precisa assinar."
        clearLabel="Limpar"
        applyLabel="Aplicar"
        onClear={() => setDraft(EMPTY_SEGMENTS)}
        onApply={() => onApply(draft)}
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
    </div>
  );
}
