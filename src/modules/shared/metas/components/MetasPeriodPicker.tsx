import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, Input } from '@smartleader/ui';

/**
 * Seletor de período (date range) · portado do DatePicker/CalendarView do NutBook
 * (Figma DS 4.0 · Date picker menu · dual dates). Campo Input com calendário
 * trailing + popover de dois meses com seleção em dois cliques e Cancelar/Aplicar.
 *
 * Candidato a virar componente do @smartleader/ui · por ora vive local no Nutshell.
 */

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

const DAY_LABELS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const MONTH_LABELS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatLongDate(d: Date | null): string {
  if (!d) return '';
  return d
    .toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
    .replace(/\./g, '');
}

interface MonthCell {
  date: Date;
  outside: boolean;
}

function buildMonthGrid(year: number, month: number): MonthCell[] {
  const firstDay = new Date(year, month, 1);
  /* Seg=0 ... Dom=6 (display Brasil começa na segunda, por Figma). */
  const startWeekDay = (firstDay.getDay() + 6) % 7;
  const daysInThisMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const cells: MonthCell[] = [];
  for (let i = startWeekDay - 1; i >= 0; i--) {
    cells.push({ date: new Date(year, month - 1, daysInPrevMonth - i), outside: true });
  }
  for (let d = 1; d <= daysInThisMonth; d++) {
    cells.push({ date: new Date(year, month, d), outside: false });
  }
  while (cells.length < 42) {
    const last = cells[cells.length - 1].date;
    const next = new Date(last);
    next.setDate(last.getDate() + 1);
    cells.push({ date: next, outside: true });
  }
  return cells;
}

const navButtonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 32,
  height: 32,
  background: 'transparent',
  border: 'none',
  borderRadius: 6,
  cursor: 'pointer',
  color: 'var(--sl-text-secondary)',
};

/* Portalado pra document.body · `fixed` ancorado no campo (top/left inline).
   z-index acima do overlay do Modal (100) pra escapar o `overflow: hidden`. */
const calendarPopoverStyle: CSSProperties = {
  position: 'fixed',
  zIndex: 200,
  background: 'var(--sl-bg-primary)',
  border: '1px solid var(--sl-border-secondary)',
  borderRadius: 16,
  boxShadow:
    '0 20px 24px -4px rgba(10,13,18,0.08), 0 8px 8px -4px rgba(10,13,18,0.03)',
  padding: 24,
};

const calendarFooterStyle: CSSProperties = {
  display: 'flex',
  gap: 8,
  marginTop: 16,
  borderTop: '1px solid var(--sl-border-secondary)',
  paddingTop: 16,
};

interface CalendarViewProps {
  viewMonth: Date;
  onNavigate: (delta: number) => void;
  selectedStart: Date | null;
  selectedEnd: Date | null;
  hoverEnd: Date | null;
  onSelectDate: (date: Date) => void;
  onHoverDate: (date: Date | null) => void;
}

function CalendarView({
  viewMonth,
  onNavigate,
  selectedStart,
  selectedEnd,
  hoverEnd,
  onSelectDate,
  onHoverDate,
}: CalendarViewProps) {
  const today = new Date();
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const cells = buildMonthGrid(year, month);
  const monthLabel = `${MONTH_LABELS[month]} ${year}`;

  const effectiveEnd = selectedEnd ?? hoverEnd ?? null;
  const rangeStart =
    selectedStart && effectiveEnd
      ? selectedStart.getTime() <= effectiveEnd.getTime()
        ? selectedStart
        : effectiveEnd
      : selectedStart;
  const rangeStop =
    selectedStart && effectiveEnd
      ? selectedStart.getTime() <= effectiveEnd.getTime()
        ? effectiveEnd
        : selectedStart
      : null;

  function isInRange(d: Date): boolean {
    if (!rangeStart || !rangeStop) return false;
    return d.getTime() >= rangeStart.getTime() && d.getTime() <= rangeStop.getTime();
  }

  return (
    <div style={{ width: 280 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}
      >
        <button type="button" onClick={() => onNavigate(-1)} style={navButtonStyle} aria-label="Mês anterior">
          <ChevronLeft size={16} />
        </button>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--sl-text-secondary)' }}>
          {monthLabel}
        </span>
        <button type="button" onClick={() => onNavigate(1)} style={navButtonStyle} aria-label="Próximo mês">
          <ChevronRight size={16} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 36px)', marginBottom: 4 }}>
        {DAY_LABELS.map(d => (
          <div
            key={d}
            style={{
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 13,
              fontWeight: 500,
              color: 'var(--sl-text-secondary)',
            }}
          >
            {d}
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 36px)' }}>
        {cells.map(({ date, outside }, i) => {
          const isToday = isSameDay(date, today);
          const isStart = !!rangeStart && isSameDay(date, rangeStart);
          const isStop = !!rangeStop && isSameDay(date, rangeStop);
          const inRange = isInRange(date);
          const isRangeEdge = isStart || isStop;

          let stripBg = 'transparent';
          let stripRadius = '0';
          if (inRange && !isRangeEdge) {
            stripBg = 'var(--sl-brand-50)';
          } else if (isStart && rangeStop) {
            stripBg = 'var(--sl-brand-50)';
            stripRadius = '18px 0 0 18px';
          } else if (isStop && rangeStart && !isStart) {
            stripBg = 'var(--sl-brand-50)';
            stripRadius = '0 18px 18px 0';
          }

          const showFilled = isRangeEdge;
          const textColor = outside
            ? 'var(--sl-text-quaternary)'
            : showFilled
            ? 'var(--sl-color-white)'
            : 'var(--sl-text-secondary)';

          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelectDate(date)}
              onMouseEnter={() => onHoverDate(date)}
              onMouseLeave={() => onHoverDate(null)}
              style={{
                position: 'relative',
                width: 36,
                height: 36,
                padding: 0,
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span
                aria-hidden
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: stripBg,
                  borderRadius: stripRadius,
                  pointerEvents: 'none',
                }}
              />
              {showFilled && (
                <span
                  aria-hidden
                  style={{
                    position: 'absolute',
                    top: 2,
                    left: 2,
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: 'var(--sl-brand-600)',
                    pointerEvents: 'none',
                  }}
                />
              )}
              {isToday && !showFilled && (
                <span
                  aria-hidden
                  style={{
                    position: 'absolute',
                    bottom: 5,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 4,
                    height: 4,
                    borderRadius: '50%',
                    background: 'var(--sl-brand-600)',
                    pointerEvents: 'none',
                  }}
                />
              )}
              <span
                style={{
                  position: 'relative',
                  fontSize: 14,
                  fontWeight: showFilled || isToday ? 500 : 400,
                  color: textColor,
                }}
              >
                {date.getDate()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface MetasPeriodPickerProps {
  label?: string;
  required?: boolean;
  value: DateRange;
  onChange: (v: DateRange) => void;
  hint?: string;
  error?: string;
  disabled?: boolean;
}

export default function MetasPeriodPicker({
  label = 'Período',
  required,
  value,
  onChange,
  hint,
  error,
  disabled,
}: MetasPeriodPickerProps) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => value.start ?? new Date());
  const [draft, setDraft] = useState<DateRange>(value);
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [anchor, setAnchor] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  /* Ancora o popover (portalado) ao campo · recalcula em scroll/resize. */
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      const r = triggerRef.current?.getBoundingClientRect();
      if (r) setAnchor({ top: r.bottom + 6, left: r.left });
    };
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleDocClick(e: MouseEvent) {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t)) return;
      if (popoverRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener('mousedown', handleDocClick);
    return () => document.removeEventListener('mousedown', handleDocClick);
  }, [open]);

  function handleSelect(d: Date) {
    /* Dois cliques: 1º define o início, 2º o fim. 3º reinicia. */
    if (!draft.start || (draft.start && draft.end)) {
      setDraft({ start: d, end: null });
      setHoverDate(null);
      return;
    }
    if (d.getTime() < draft.start.getTime()) {
      setDraft({ start: d, end: draft.start });
    } else {
      setDraft({ start: draft.start, end: d });
    }
    setHoverDate(null);
  }

  const nextMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1);

  const display =
    value.start && value.end
      ? `${formatLongDate(value.start)} – ${formatLongDate(value.end)}`
      : value.start
      ? `${formatLongDate(value.start)} – ?`
      : '';

  return (
    <div ref={triggerRef} style={{ position: 'relative' }}>
      <Input
        label={label}
        required={required}
        readOnly
        placeholder="Selecione um período"
        iconTrailing={<Calendar size={16} />}
        value={display}
        onClick={() => !disabled && setOpen(true)}
        hint={hint}
        error={error}
        disabled={disabled}
        style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
      />
      {open && anchor && createPortal(
        <div
          ref={popoverRef}
          style={{ ...calendarPopoverStyle, top: anchor.top, left: anchor.left }}
        >
          <div style={{ display: 'flex', gap: 24 }}>
            <CalendarView
              viewMonth={viewMonth}
              onNavigate={delta =>
                setViewMonth(m => new Date(m.getFullYear(), m.getMonth() + delta, 1))
              }
              selectedStart={draft.start}
              selectedEnd={draft.end}
              hoverEnd={hoverDate}
              onSelectDate={handleSelect}
              onHoverDate={setHoverDate}
            />
            <CalendarView
              viewMonth={nextMonth}
              onNavigate={delta =>
                setViewMonth(m => new Date(m.getFullYear(), m.getMonth() + delta, 1))
              }
              selectedStart={draft.start}
              selectedEnd={draft.end}
              hoverEnd={hoverDate}
              onSelectDate={handleSelect}
              onHoverDate={setHoverDate}
            />
          </div>
          <div style={calendarFooterStyle}>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setDraft(value);
                setHoverDate(null);
                setOpen(false);
              }}
              style={{ flex: 1 }}
            >
              Cancelar
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                onChange(draft);
                setHoverDate(null);
                setOpen(false);
              }}
              disabled={!draft.start || !draft.end}
              style={{ flex: 1 }}
            >
              Aplicar
            </Button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
