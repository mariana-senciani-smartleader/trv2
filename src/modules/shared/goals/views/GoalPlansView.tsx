import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowUpRight,
  Clock,
  Circle,
  Check,
  Download,
  FileCheck,
  ListFilter,
  MoreVertical,
  Scale,
  Search,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import { Button, Input, Pagination, Select, Tag } from '@smartleader/ui';

import { GoalsShell } from '../components/GoalsShell';
import {
  PLAN_STATUS_COUNTS,
  PLAN_STATUS_LABEL,
  PLAN_STATUS_LABEL_PLURAL,
  TOTAL_PLANS,
  listPeople,
} from '../data/goal-plans';
import { PAGE_SIZE, rowsLabel } from '../lib/table';
import type { AppraisalStatus, PlanPerson, PlanStatus } from '../types';
import styles from '../styles/plan.module.css';

/* Ordem da barra e da legenda · é a do print, não a do enum. */
const STATUS_ORDER: PlanStatus[] = [
  'approved',
  'awaiting-validation',
  'returned',
  'started',
  'not-started',
];

const STATUS_COLOR: Record<PlanStatus, string> = {
  approved: 'var(--sl-success-500)',
  'awaiting-validation': 'var(--sl-warning-500)',
  returned: 'var(--sl-error-500)',
  started: 'var(--sl-brand-600)',
  'not-started': 'var(--sl-gray-300)',
};

const YEAR_OPTIONS = [
  { value: '2026', label: '2026' },
  { value: '2025', label: '2025' },
  { value: '2024', label: '2024' },
];

const STATUS_TAG: Record<PlanStatus, { color: 'success' | 'error' | 'warning' | 'brand' | 'gray'; icon: ReactNode }> = {
  approved: { color: 'success', icon: <Check size={13} /> },
  'awaiting-validation': { color: 'warning', icon: <Clock size={13} /> },
  returned: { color: 'error', icon: <Clock size={13} /> },
  started: { color: 'brand', icon: <Circle size={13} /> },
  'not-started': { color: 'gray', icon: <Circle size={13} /> },
};

function PlanStatusTag({ status }: { status: PlanStatus }) {
  const { color, icon } = STATUS_TAG[status];
  return (
    <Tag size="sm" color={color} leadingIcon={icon}>
      {PLAN_STATUS_LABEL[status]}
    </Tag>
  );
}

/* A apuração é uma AÇÃO (leva pra tela de apuração), por isso é botão e não
   selo · o `primary-outline` é o CTA repetido por linha, exatamente o caso que
   a doc do DS descreve pra essa variante. */
function AppraisalCell({ status }: { status: AppraisalStatus }) {
  if (status === 'none') return null;
  const label =
    status === 'approved' ? 'Aprovado' : status === 'validate' ? 'Validar' : 'Pendente';
  const variant = status === 'pending' ? 'secondary' : 'primary-outline';
  return (
    <Button size="sm" variant={variant} iconTrailing={<ArrowUpRight size={14} />}>
      {label}
    </Button>
  );
}

function PersonAvatar({ person }: { person: PlanPerson }) {
  if (person.avatarUrl) {
    return <img className={styles.avatar} src={person.avatarUrl} alt="" />;
  }
  return (
    <div
      className={`${styles.avatar} ${styles.avatarFallback}`}
      style={{ background: person.avatarColor ?? 'var(--sl-gray-500)' }}
      aria-hidden
    >
      {person.name.charAt(0).toUpperCase()}
    </div>
  );
}

function PersonRow({ person }: { person: PlanPerson }) {
  const navigate = useNavigate();
  const notStarted = person.planStatus === 'not-started';
  const weight = person.goals.reduce((sum, g) => sum + g.weightPercent, 0);

  return (
    <div
      className={`${styles.row} ${notStarted ? styles.rowMuted : ''}`.trim()}
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/goals/plan/${person.id}`)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(`/goals/plan/${person.id}`);
        }
      }}
    >
      <PersonAvatar person={person} />

      <div className={styles.identity}>
        <div className={styles.nameLine}>
          <span className={styles.name}>{person.name}</span>
          {person.isNew && (
            <Tag size="sm" color="brand">
              Novo
            </Tag>
          )}
        </div>
        <div className={styles.metaLine}>
          <span>{person.role}</span>
          <span className={styles.metaSep}>•</span>
          <span className={styles.metaItem}>
            <Target size={14} /> {person.goals.length} metas
          </span>
          <span className={styles.metaSep}>•</span>
          <span className={styles.metaItem}>
            <Scale size={14} /> Peso: {weight.toFixed(2)}%
          </span>
        </div>
      </div>

      <div className={styles.cell}>
        <AppraisalCell status={person.appraisalStatus} />
      </div>
      <div className={styles.cell}>
        <PlanStatusTag status={person.planStatus} />
      </div>

      <div className={styles.rowActions}>
        <Button
          size="sm"
          variant="tertiary"
          iconOnly
          aria-label={`Ações do plano de ${person.name}`}
          onClick={(e) => e.stopPropagation()}
        >
          <MoreVertical size={18} />
        </Button>
      </div>
    </div>
  );
}

function PlanOverview({ year, onYearChange }: { year: string; onYearChange: (v: string) => void }) {
  return (
    <section className={styles.overview}>
      <header className={styles.overviewHead}>
        <div>
          <h2 className={styles.overviewTitle}>Visão geral</h2>
          <p className={styles.overviewNote}>
            Estes dados são referentes à contratação do plano de metas.
          </p>
        </div>
        <div style={{ width: 120 }}>
          <Select
            id="plan-overview-year"
            ariaLabel="Ano do plano"
            value={year}
            options={YEAR_OPTIONS}
            onChange={onYearChange}
          />
        </div>
      </header>

      <div className={styles.overviewBody}>
        <div className={styles.totalRow}>
          <div className={styles.totalIcon}>
            <FileCheck size={22} strokeWidth={1.6} />
          </div>
          <div>
            <p className={styles.totalValue}>{TOTAL_PLANS}</p>
            <p className={styles.totalLabel}>Planos totais</p>
          </div>
        </div>

        <div className={styles.bar} role="img" aria-label="Distribuição dos planos por estado">
          {STATUS_ORDER.map((status) => (
            <div
              key={status}
              className={styles.barSegment}
              style={{
                flexGrow: PLAN_STATUS_COUNTS[status],
                background: STATUS_COLOR[status],
              }}
              title={`${PLAN_STATUS_COUNTS[status]} ${PLAN_STATUS_LABEL_PLURAL[status]}`}
            />
          ))}
        </div>

        <div className={styles.legend}>
          {STATUS_ORDER.map((status) => (
            <span key={status} className={styles.legendItem}>
              <span className={styles.legendDot} style={{ background: STATUS_COLOR[status] }} />
              <span className={styles.legendCount}>{PLAN_STATUS_COUNTS[status]}</span>
              {PLAN_STATUS_LABEL_PLURAL[status]}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GoalPlansView() {
  const [year, setYear] = useState('2025');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const people = listPeople();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return people;
    return people.filter((p) => p.name.toLowerCase().includes(q));
  }, [people, query]);

  /* Página presa ao total · filtrar até sobrar menos páginas que a atual
     deixaria a lista vazia com o rodapé dizendo que há registros. */
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const firstRow = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(firstRow, firstRow + PAGE_SIZE);

  return (
    <GoalsShell planTabs>
      <PlanOverview year={year} onYearChange={setYear} />

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Input
            placeholder="Pesquisar colaborador"
            iconLeading={<Search size={18} />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button variant="secondary">Filtrar por status</Button>
        <Button variant="secondary">Filtrar por plano</Button>
        <Button variant="secondary" iconLeading={<ListFilter size={16} />}>
          Filtro Smart
        </Button>
        <span className={styles.toolbarSpacer} />
        <Button variant="secondary" iconLeading={<SlidersHorizontal size={16} />}>
          Gerenciar
        </Button>
        <Button variant="secondary" iconLeading={<Download size={16} />}>
          Exportar
        </Button>
      </div>

      <div className={styles.columnHeads} aria-hidden>
        <span className={styles.columnHead}>Apuração:</span>
        <span className={styles.columnHead}>Plano:</span>
      </div>

      <div className={styles.rows}>
        {visible.map((person) => (
          <PersonRow key={person.id} person={person} />
        ))}
      </div>

      <div className={styles.pagination}>
        <Pagination
          page={currentPage}
          totalPages={pageCount}
          onPageChange={setPage}
          variant="aligned-right"
          resultsLabel={rowsLabel(firstRow, visible.length, filtered.length)}
        />
      </div>
    </GoalsShell>
  );
}
