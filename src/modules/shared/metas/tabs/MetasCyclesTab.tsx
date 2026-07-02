import { useEffect, useRef, useState } from 'react';
import { Button, Icon, Input, Notification, Select } from '@smartleader/ui';
import CycleConfigDrawer from '../components/cycleConfig/CycleConfigDrawer';
import styles from '../components/cycleConfig/ciclos.module.css';
import metaStyles from '../styles/metas.module.css';

const TOAST_DURATION_MS = 3000;

/* Sub-tab "Ciclos" do módulo Metas · replica a tela "Ciclo de Metas" (timeline/Gantt).
   Entry point da Configuração do Ciclo de Metas (card 86agk3ba8): clicar num ciclo
   ou em "Regras Padrões" abre o drawer. Dados mockados p/ o protótipo. */

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

interface GanttCycle {
  id: string;
  name: string;
  /** Índice do mês de início (0 = Janeiro). */
  startMonth: number;
  /** Índice do mês de fim (inclusivo). */
  endMonth: number;
  tone: 'neutral' | 'accent';
  row: number;
}

const CYCLES: GanttCycle[] = [
  { id: 'ciclo-2026', name: 'Ciclo metas 2026', startMonth: 3, endMonth: 5, tone: 'neutral', row: 0 },
  { id: 'teste-andressa', name: 'Teste Andressa', startMonth: 6, endMonth: 10, tone: 'accent', row: 1 },
];

const TOTAL_ROWS = 3;
/** Hoje simulado (2026-07-02) · linha entre Junho e Julho. */
const TODAY_MONTH_INDEX = 6;

const STATUS_OPTIONS = [
  { value: 'ativos', label: 'Ativos' },
  { value: 'encerrados', label: 'Encerrados' },
  { value: 'todos', label: 'Todos' },
];

const YEAR_OPTIONS = [
  { value: '2026', label: '2026' },
  { value: '2025', label: '2025' },
];

type ViewMode = 'grid' | 'list';

export default function MetasCyclesTab() {
  const [configOpen, setConfigOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('ativos');
  const [year, setYear] = useState('2026');
  const [view, setView] = useState<ViewMode>('grid');
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const toastTimer = useRef<number | null>(null);

  // Auto-dismiss do toast (timer em handler, não setState direto no effect).
  useEffect(() => {
    if (!toast) return;
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, [toast]);

  const visibleCycles = CYCLES.filter(c =>
    c.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className={styles.panel}>
      <h2 className={styles.title}>Ciclo de Metas</h2>

      <div className={styles.toolbar}>
        <div className={styles.toolbarFilters}>
          <div className={styles.search}>
            <Input
              id="ciclos-search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Pesquisar ciclo de metas"
              iconLeading={<Icon name="search-md" variant="single" size={20} strokeWidth={1.67} />}
            />
          </div>
          <Select
            id="ciclos-status"
            options={STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
          />
          <Select id="ciclos-year" options={YEAR_OPTIONS} value={year} onChange={setYear} />
        </div>

        <div className={styles.toolbarActions}>
          <Button variant="secondary" size="md" onClick={() => setConfigOpen(true)}>
            Regras Padrões
          </Button>
          <Button
            variant="primary"
            size="md"
            iconLeading={<Icon name="plus" variant="single" size={16} strokeWidth={2} />}
            onClick={() => setConfigOpen(true)}
          >
            Novo Ciclo
          </Button>
          <div className={styles.viewToggle} role="group" aria-label="Modo de visualização">
            <button
              type="button"
              className={`${styles.viewButton} ${view === 'grid' ? styles.viewButtonActive : ''}`.trim()}
              aria-pressed={view === 'grid'}
              aria-label="Visualização em grade"
              onClick={() => setView('grid')}
            >
              <Icon name="grid-01" variant="single" size={18} strokeWidth={1.67} />
            </button>
            <button
              type="button"
              className={`${styles.viewButton} ${view === 'list' ? styles.viewButtonActive : ''}`.trim()}
              aria-pressed={view === 'list'}
              aria-label="Visualização em lista"
              onClick={() => setView('list')}
            >
              <Icon name="rows-01" variant="single" size={18} strokeWidth={1.67} />
            </button>
          </div>
        </div>
      </div>

      {view === 'grid' ? (
        <div className={styles.timeline}>
          <div className={styles.track}>
            <div className={styles.trackHeader}>
              {MONTHS.map(month => (
                <span key={month} className={styles.month}>
                  {month}
                </span>
              ))}
            </div>

            <div className={styles.trackBody} style={{ height: `calc(${TOTAL_ROWS} * var(--gantt-row))` }}>
              {/* Linha do "hoje" · entre Junho e Julho. */}
              <span
                className={styles.todayLine}
                style={{ left: `calc(${TODAY_MONTH_INDEX} * var(--gantt-col))` }}
                aria-hidden="true"
              />

              {visibleCycles.map(cycle => {
                const span = cycle.endMonth - cycle.startMonth + 1;
                return (
                  <button
                    key={cycle.id}
                    type="button"
                    className={`${styles.bar} ${cycle.tone === 'accent' ? styles.barAccent : styles.barNeutral}`.trim()}
                    style={{
                      left: `calc(${cycle.startMonth} * var(--gantt-col) + 6px)`,
                      width: `calc(${span} * var(--gantt-col) - 12px)`,
                      top: `calc(${cycle.row} * var(--gantt-row) + 8px)`,
                    }}
                    title={cycle.name}
                    onClick={() => setConfigOpen(true)}
                  >
                    <span className={styles.barLabel}>{cycle.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <ul className={styles.list}>
          {visibleCycles.map(cycle => (
            <li key={cycle.id}>
              <button type="button" className={styles.listRow} onClick={() => setConfigOpen(true)}>
                <span className={styles.listName}>{cycle.name}</span>
                <span className={styles.listPeriod}>
                  {MONTHS[cycle.startMonth]} · {MONTHS[cycle.endMonth]} de {year}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <CycleConfigDrawer
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        onSave={() => setToast({ id: Date.now(), message: 'Configurações do ciclo de metas salvas.' })}
      />

      {toast && (
        <div className={metaStyles.toastWrap}>
          <Notification
            type="icon"
            color="success"
            title="Sucesso"
            description={toast.message}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}
