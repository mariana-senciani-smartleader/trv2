import { useState } from 'react';
import { Button, EmptyState, Icon, Input, SegmentedControl, Select, type SegmentedOption } from '@smartleader/ui';
import { GoalsSubHeader } from '../components/GoalsSubHeader';
/* `.body` e `.panel` são a casca das abas do módulo · a mesma que a Lista e o
   placeholder usam, pra as três telas ficarem com o mesmo recuo dentro do
   SubHeader. Aqui fica só o que é da timeline. */
import shell from './GoalsListView.module.css';
import styles from './GoalsCyclesView.module.css';

/* Aba "Ciclos" do módulo Metas · replica a tela "Ciclo de Metas" (timeline/Gantt).
   Entry point da Configuração do Ciclo de Metas (card 86agk3ba8): o drawer vem do
   PR #76 e é ligado aqui quando ele entrar. Dados mockados p/ o protótipo. */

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
  year: string;
  status: 'ativos' | 'encerrados';
}

const CYCLES: GanttCycle[] = [
  { id: 'ciclo-2026', name: 'Ciclo metas 2026', startMonth: 3, endMonth: 5, tone: 'neutral', row: 0, year: '2026', status: 'encerrados' },
  { id: 'teste-andressa', name: 'Teste Andressa', startMonth: 6, endMonth: 10, tone: 'accent', row: 1, year: '2026', status: 'ativos' },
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

/* Ícone com `title` · vira o nome acessível da opção enquanto o SegmentedControl
   não aceita aria-label por opção (.sml-ui-pending/2026-10-02-segmented-control-option-aria-label.md). */
const VIEW_OPTIONS: SegmentedOption<ViewMode>[] = [
  { value: 'grid', label: <Icon name="grid-01" variant="single" size={18} strokeWidth={1.67} title="Visualização em grade" /> },
  { value: 'list', label: <Icon name="rows-01" variant="single" size={18} strokeWidth={1.67} title="Visualização em lista" /> },
];

export function GoalsCyclesView() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('todos');
  const [year, setYear] = useState('2026');
  const [view, setView] = useState<ViewMode>('grid');

  const visibleCycles = CYCLES.filter(
    c =>
      c.year === year &&
      (status === 'todos' || c.status === status) &&
      c.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className={shell.body}>
      <GoalsSubHeader>
        <div className={shell.panel}>
          <h2 className={styles.title}>Ciclo de Metas</h2>

          <div className={styles.toolbar}>
            <div className={styles.toolbarFilters}>
              <div className={styles.search}>
                <Input
                  id="ciclos-search"
                  aria-label="Pesquisar ciclo de metas"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Pesquisar ciclo de metas"
                  iconLeading={<Icon name="search-md" variant="single" size={20} strokeWidth={1.67} />}
                />
              </div>
              <Select
                id="ciclos-status"
                ariaLabel="Status do ciclo"
                options={STATUS_OPTIONS}
                value={status}
                onChange={setStatus}
              />
              <Select
                id="ciclos-year"
                ariaLabel="Ano"
                options={YEAR_OPTIONS}
                value={year}
                onChange={setYear}
              />
            </div>

            <div className={styles.toolbarActions}>
              <Button variant="secondary" size="md">
                Regras Padrões
              </Button>
              <Button
                variant="primary"
                size="md"
                iconLeading={<Icon name="plus" variant="single" size={16} strokeWidth={2} />}
              >
                Novo Ciclo
              </Button>
              <SegmentedControl
                options={VIEW_OPTIONS}
                value={view}
                onChange={setView}
                ariaLabel="Modo de visualização"
              />
            </div>
          </div>

          {visibleCycles.length === 0 ? (
            <EmptyState
              icon={<Icon name="search-md" size={24} />}
              title="Nenhum ciclo encontrado"
              subtitle="Ajuste a busca, o status ou o ano para ver outros ciclos."
            />
          ) : view === 'grid' ? (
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
                      <div
                        key={cycle.id}
                        className={`${styles.bar} ${cycle.tone === 'accent' ? styles.barAccent : styles.barNeutral}`.trim()}
                        style={{
                          left: `calc(${cycle.startMonth} * var(--gantt-col) + var(--sl-spacing-sm))`,
                          width: `calc(${span} * var(--gantt-col) - var(--sl-spacing-lg))`,
                          top: `calc(${cycle.row} * var(--gantt-row) + var(--sl-spacing-md))`,
                        }}
                        title={cycle.name}
                      >
                        <span className={styles.barLabel}>{cycle.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <ul className={styles.list}>
              {visibleCycles.map(cycle => (
                <li key={cycle.id}>
                  <div className={styles.listRow}>
                    <span className={styles.listName}>{cycle.name}</span>
                    <span className={styles.listPeriod}>
                      {MONTHS[cycle.startMonth]} · {MONTHS[cycle.endMonth]} de {year}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </GoalsSubHeader>
    </div>
  );
}
