import { useState } from 'react';
import { Badge, Button, Icon, Select, Sheet, type SelectOption } from '@smartleader/ui';
import {
  MONTH_NAMES,
  countActiveFilters,
  defaultPeriod,
  filterYearOptions,
  formatPeriodLabel,
  withEndMonth,
  withStartMonth,
} from '../rules';
import type { TurnoverPeriod } from '../types';
import styles from './PeriodFilter.module.css';

const MONTH_OPTIONS: SelectOption[] = MONTH_NAMES.map((name, i) => ({
  value: String(i + 1),
  label: name,
}));

interface PeriodFilterProps {
  period: TurnoverPeriod;
  today: Date;
  onApply: (period: TurnoverPeriod) => void;
}

/**
 * Chip do período + "Filtro Smart" · a gaveta edita um rascunho e só aplica
 * no "Aplicar", como o filtro do legado. Por ora só o período: os demais
 * recortes (hierarquia, áreas, unidades...) são do Filtro Smart da Equipe,
 * que o Nutshell ainda não tem (PORT.md §7).
 */
export function PeriodFilter({ period, today, onApply }: PeriodFilterProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(period);
  const activeCount = countActiveFilters(period, today);
  const yearOptions: SelectOption[] = filterYearOptions(today).map((y) => ({
    value: String(y),
    label: String(y),
  }));

  const openSheet = () => {
    setDraft(period);
    setOpen(true);
  };

  const apply = () => {
    onApply(draft);
    setOpen(false);
  };

  return (
    <div className={styles.root}>
      <Badge size="md" color="brand" type="pill-color" iconLeading={<Icon name="calendar" size={14} />} icon="icon-leading">
        Período: {formatPeriodLabel(period)}
      </Badge>
      <Button
        variant="secondary"
        size="md"
        iconLeading={<Icon name="filter-lines" size={20} />}
        iconTrailing={
          activeCount > 0 ? (
            <Badge size="sm" color="brand" type="pill-color" aria-label={`${activeCount} filtros ativos`}>
              {String(activeCount).padStart(2, '0')}
            </Badge>
          ) : undefined
        }
        onClick={openSheet}
      >
        Filtro Smart
      </Button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        side="right"
        size="sm"
        title="Filtro Smart"
        description="Escolha o período que o dashboard de Turnover analisa."
        actions={
          <>
            <Button variant="secondary" size="md" onClick={() => setDraft(defaultPeriod(today))}>
              Limpar
            </Button>
            <Button variant="primary" size="md" onClick={apply}>
              Aplicar
            </Button>
          </>
        }
      >
        <div className={styles.fields}>
          <Select
            id="turnover-filter-year"
            label="Ano"
            searchable={false}
            options={yearOptions}
            value={String(draft.year)}
            onChange={(value) => setDraft({ ...draft, year: Number(value) })}
          />
          <div className={styles.monthRow}>
            <Select
              id="turnover-filter-start-month"
              label="De"
              searchable={false}
              options={MONTH_OPTIONS}
              value={String(draft.startMonth)}
              onChange={(value) => setDraft(withStartMonth(draft, Number(value)))}
            />
            <Select
              id="turnover-filter-end-month"
              label="Até"
              searchable={false}
              options={MONTH_OPTIONS}
              value={String(draft.endMonth)}
              onChange={(value) => setDraft(withEndMonth(draft, Number(value)))}
            />
          </div>
        </div>
      </Sheet>
    </div>
  );
}
