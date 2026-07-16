import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@smartleader/ui';
import { type Candidate, formatCandidateDate } from '../../../data/candidates';
import { TRACKING_STAGES } from '../../../data/tracking-stages';
import { buildCandidateHistory } from '../../../data/candidate-history';
import { useDismissable } from '../../../hooks/useDismissable';
import { ExpandableText } from './sections/ExpandableText';
import styles from './HistoricoTab.module.css';

interface DropdownOption {
  value: string;
  label: string;
}

/* Ordenação · só as duas opções pedidas. */
const SORT_OPTIONS: DropdownOption[] = [
  { value: 'recent', label: 'Mais recente' },
  { value: 'oldest', label: 'Mais antigas' },
];

/* Filtro de etapas da vaga · "Tudo" + as 6 etapas de TRACKING_STAGES. */
const STAGE_FILTER_OPTIONS: DropdownOption[] = [
  { value: 'tudo', label: 'Tudo' },
  ...TRACKING_STAGES.map((s) => ({ value: s.id, label: s.label })),
];

const STAGE_LABELS: Record<string, string> = Object.fromEntries(
  TRACKING_STAGES.map((s) => [s.id, s.label]),
);

const MENU_WIDTH = 220;

/* Dropdown compacto (gatilho + menu portalizado) · espelha o padrão de menu do
   drawer (portal acima do overlay + useDismissable + reposição no scroll). */
function InlineDropdown({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: string;
  options: DropdownOption[];
  onChange: (v: string) => void;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    setPos(null);
  };
  useDismissable(menuRef, triggerRef, open, close);

  useEffect(() => {
    if (!open) return;
    function update() {
      const node = triggerRef.current;
      if (!node) return;
      const r = node.getBoundingClientRect();
      const width = Math.max(MENU_WIDTH, r.width);
      setPos({ top: r.bottom + 4, left: Math.max(8, r.right - width) });
    }
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open]);

  const current = options.find((o) => o.value === value);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        data-open={open || undefined}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span className={styles.triggerLabel}>{current?.label ?? ''}</span>
        <Icon name="chevron-down" size={16} />
      </button>
      {open &&
        pos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            className={styles.menu}
            style={{ top: pos.top, left: pos.left, minWidth: MENU_WIDTH }}
            role="menu"
          >
            {options.map((o) => (
              <button
                key={o.value}
                type="button"
                role="menuitemradio"
                aria-checked={o.value === value}
                className={styles.menuItem}
                data-active={o.value === value || undefined}
                onClick={() => {
                  onChange(o.value);
                  close();
                }}
              >
                <span className={styles.menuItemLabel}>{o.label}</span>
                {o.value === value && <Icon name="check" size={16} />}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}

export interface HistoricoTabProps {
  candidate: Candidate;
}

/* Tab "Histórico" do drawer (Figma 171-6102) · timeline de eventos do candidato
   com filtro por etapa ("Tudo") e ordenação (recente/antigas). */
export function HistoricoTab({ candidate }: HistoricoTabProps) {
  const events = useMemo(() => buildCandidateHistory(candidate), [candidate]);
  const [stageFilter, setStageFilter] = useState('tudo');
  const [sort, setSort] = useState('recent');

  const visible = useMemo(() => {
    const list = events.filter((e) => stageFilter === 'tudo' || e.stageId === stageFilter);
    return [...list].sort((a, b) =>
      sort === 'recent' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date),
    );
  }, [events, stageFilter, sort]);

  return (
    <div className={styles.historico}>
      <div className={styles.head}>
        <h3 className={styles.title}>Histórico</h3>
        <div className={styles.filters}>
          <InlineDropdown
            value={stageFilter}
            options={STAGE_FILTER_OPTIONS}
            onChange={setStageFilter}
            ariaLabel="Filtrar por etapa"
          />
          <InlineDropdown
            value={sort}
            options={SORT_OPTIONS}
            onChange={setSort}
            ariaLabel="Ordenar"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <span className={styles.emptyHint}>Nenhum evento nesta etapa.</span>
      ) : (
        <div className={styles.timeline}>
          {visible.map((e, i) => (
            <div key={e.id} className={styles.event}>
              <div className={styles.marker} aria-hidden="true">
                <span className={styles.dot} />
              </div>
              {i < visible.length - 1 && <span className={styles.line} aria-hidden="true" />}
              <div className={styles.eventBody}>
                <span className={styles.eventTitle}>{STAGE_LABELS[e.stageId] ?? e.stageId}</span>
                <span className={styles.eventMeta}>
                  {`${e.actor} ${e.action} · ${formatCandidateDate(e.date)}`}
                </span>
                {e.note && (
                  <div className={styles.eventNote}>
                    <ExpandableText text={e.note} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
