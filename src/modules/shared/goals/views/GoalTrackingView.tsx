import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  ChevronDown,
  Download,
  Globe,
  ListFilter,
  Minus,
  Pencil,
  Scale,
  Search,
  Sparkles,
  Star,
  Target,
  Trophy,
  TrendingUp,
} from 'lucide-react';
import { Button, Input, Pagination, Select } from '@smartleader/ui';

import { GoalsShell } from '../components/GoalsShell';
import { TRACKING_SUMMARY, listTrackedGoals } from '../data/goal-tracking';
import { PAGE_SIZE, rowsLabel } from '../lib/table';
import { MONTH_SHORT, decimal2, farolFor, percent6, savedPercent } from '../rules';
import type { Farol, MonthlyAppraisal, TrackedGoal } from '../types';
import styles from '../styles/tracking.module.css';

const SORT_OPTIONS = [
  { value: 'created', label: 'Data de criação' },
  { value: 'name', label: 'Descrição' },
  { value: 'owner', label: 'Responsável' },
];

const FAROL_CLASS: Record<Farol, string> = {
  below: styles.farolBelow,
  within: styles.farolWithin,
  above: styles.farolAbove,
};

function FarolMark({ farol }: { farol: Farol }) {
  const Icon = farol === 'below' ? ArrowDown : farol === 'above' ? ArrowUp : Minus;
  return (
    <span className={`${styles.farol} ${FAROL_CLASS[farol]}`}>
      <Icon size={13} strokeWidth={2.4} />
    </span>
  );
}

/* A grade mostra o que foi APURADO · lê a estatística do servidor, não
   recalcula. Mês sem apuração fica vazio, e não com um número inventado. */
function MonthCell({ month, goal }: { month: MonthlyAppraisal; goal: TrackedGoal }) {
  const percent = savedPercent(month);
  const farol = farolFor(percent, goal);
  if (percent === null || farol === null) return <td className={styles.monthCell} />;
  return (
    <td className={styles.monthCell}>
      <span className={styles.monthValue}>
        <FarolMark farol={farol} />
        {decimal2(percent)}%
      </span>
    </td>
  );
}

interface TrackedGoalCardProps {
  goal: TrackedGoal;
  onAppraise: () => void;
}

function TrackedGoalCard({ goal, onAppraise }: TrackedGoalCardProps) {
  const [showMore, setShowMore] = useState(false);

  return (
    <article className={styles.goalCard}>
      <div className={styles.scroller}>
        <table className={styles.grid}>
          <thead className={styles.gridHead}>
            <tr>
              <th className={styles.descriptionHead}>
                <span className={styles.headWithStar}>
                  Descrição
                  <Star size={14} />
                </span>
              </th>
              {MONTH_SHORT.map((m) => (
                <th key={m}>{m}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className={styles.descriptionCell}>
                <div className={styles.descriptionInner}>
                  <span className={styles.goalIcon}>
                    <Trophy size={20} strokeWidth={1.8} />
                  </span>
                  <div className={styles.goalMain}>
                    <p className={styles.goalTitle}>{goal.title}</p>
                    <p className={styles.goalOwner}>Responsável: {goal.ownerName}</p>
                    {goal.state === 'closed' && (
                      <p className={styles.goalClosed}>
                        Encerrada · não recebe apuração após o mês de referência
                      </p>
                    )}
                    {/* `primary-outline` é a variante que o DS reserva pro CTA
                        repetido por linha · no print legado ele aparece vermelho,
                        que aqui significaria ação destrutiva. */}
                    <Button
                      size="sm"
                      variant="primary-outline"
                      iconLeading={<Pencil size={14} />}
                      onClick={onAppraise}
                    >
                      Apurar
                    </Button>
                  </div>
                  <Button
                    size="sm"
                    variant="link-gray"
                    iconLeading={<ChevronDown size={14} />}
                    onClick={() => setShowMore((v) => !v)}
                  >
                    Mais
                  </Button>
                </div>
              </td>
              {goal.months.map((month) => (
                <MonthCell key={month.monthIndex} month={month} goal={goal} />
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {showMore && (
        <div className={styles.moreRow}>
          Histórico de lançamentos, plano de ação e anotações desta meta entram em fase futura.
        </div>
      )}

      <footer className={styles.goalFooter}>
        <span className={styles.footerItem}>
          <Globe size={14} /> {goal.unit}
        </span>
        <span className={styles.footerItem}>
          <TrendingUp size={14} />
        </span>
        <span className={styles.footerItem}>
          <Scale size={14} /> {decimal2(goal.weightPercent)}
        </span>
        <span className={styles.footerItem}>
          <Target size={14} /> {goal.planName}
        </span>
        <span className={styles.rangePill}>
          <span className={styles.footerItem}>
            <Target size={13} /> {decimal2(goal.minPercent)}%
          </span>
          <span className={styles.footerItem}>
            <Target size={13} /> {decimal2(goal.maxPercent)}%
          </span>
        </span>
        <span className={styles.spacer} />
        <span className={styles.footerItem}>
          <CalendarDays size={14} /> {goal.dueDateLabel}
        </span>
        <span className={styles.footerItem}>
          Res. Anual: {decimal2(goal.annualResultPercent)}%
        </span>
      </footer>
    </article>
  );
}

export function GoalTrackingView() {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('created');
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const goals = listTrackedGoals();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return goals;
    return goals.filter(
      (g) => g.title.toLowerCase().includes(q) || g.ownerName.toLowerCase().includes(q),
    );
  }, [goals, query]);

  /* Mesma página de 12 da lista de pessoas · duas listas do mesmo módulo
     paginando diferente leem como bug. A página fica presa ao total para a
     busca não deixar a lista vazia com rodapé cheio. */
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const firstRow = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(firstRow, firstRow + PAGE_SIZE);

  return (
    <GoalsShell planTabs>
      <div className={styles.kpis}>
        <div className={styles.kpi}>
          <p className={styles.kpiValue}>{goals.length}</p>
          <p className={styles.kpiLabel}>Total de metas</p>
        </div>
        <div className={styles.kpi}>
          <p className={styles.kpiValue}>
            {String(TRACKING_SUMMARY.achievedGoals).padStart(2, '0')}
          </p>
          <p className={styles.kpiLabel}>Metas alcançadas</p>
        </div>
        <div className={styles.kpi}>
          <p className={styles.kpiValue}>{percent6(TRACKING_SUMMARY.consolidatedResult)}</p>
          <p className={styles.kpiLabel}>Resultado Consolidado</p>
        </div>
        <div className={styles.kpi}>
          <p className={styles.kpiValue}>{percent6(TRACKING_SUMMARY.consolidatedDifference)}</p>
          <p className={styles.kpiLabel}>Diferença Consolidada</p>
        </div>
        <div className={styles.kpi}>
          <p className={`${styles.kpiValue} ${styles.kpiValueEstimated}`}>
            {percent6(TRACKING_SUMMARY.estimatedResult)}
          </p>
          <p className={`${styles.kpiLabel} ${styles.kpiLabelEstimated}`}>Resultado estimado</p>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Input
            placeholder="Pesquisar"
            iconLeading={<Search size={18} />}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className={styles.filterSelect}>
          <Select
            id="tracking-sort"
            ariaLabel="Ordenar por"
            value={sort}
            options={SORT_OPTIONS}
            onChange={setSort}
          />
        </div>
        <Button variant="secondary" iconLeading={<ListFilter size={16} />}>
          Filtro Smart
        </Button>
        <Button variant="tertiary" iconOnly aria-label="Sugestões da SIA">
          <Sparkles size={18} />
        </Button>
        <span className={styles.spacer} />
        <Button variant="secondary" iconLeading={<Download size={16} />}>
          Exportar
        </Button>
      </div>

      <div className={styles.goals}>
        {visible.map((goal) => (
          <TrackedGoalCard
            key={goal.id}
            goal={goal}
            onAppraise={() => navigate(`/goals/plan/tracking/${goal.id}/appraise`)}
          />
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
