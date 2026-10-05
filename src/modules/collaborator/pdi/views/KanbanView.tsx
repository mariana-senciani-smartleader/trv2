import { Avatar, Button, Icon, ProgressBar } from '@smartleader/ui';
import { EVALUATIONS, KANBAN_DONE, KANBAN_TODO } from '../data/mock';
import { useFlow } from '../hooks/useFlow';
import styles from './KanbanView.module.css';

const EVALUATION = EVALUATIONS[0];

interface ColumnDef {
  id: string;
  title: string;
  count: string;
  dot: string;
}

const COLUMNS: ColumnDef[] = [
  { id: 'todo', title: 'Realizar Avaliação', count: '03', dot: 'var(--sl-text-quaternary)' },
  { id: 'feedback', title: 'Feedback', count: '00', dot: 'var(--sl-error-500)' },
  { id: 'pdi', title: 'Plano Individual (PDI)', count: '00', dot: 'var(--sl-brand-600)' },
  { id: 'consenso', title: 'Consenso', count: '00', dot: 'var(--sl-warning-500)' },
  { id: 'done', title: 'Finalizadas', count: '01', dot: 'var(--sl-success-500)' },
];

export function KanbanView() {
  const { goToList, goToForm } = useFlow();

  return (
    <div className={styles.wrap}>
      <div className={styles.hero}>
        <button type="button" className={styles.backLink} onClick={goToList}>
          <Icon name="chevron-left" size={16} /> Lista de Avaliações
        </button>

        <div className={styles.heroTop}>
          <div className={styles.dates}>
            <span className={styles.dateItem}>
              <Icon name="calendar" size={16} /> Início · 01 abr 2026
            </span>
            <span className={styles.dateItem}>Término · aberto</span>
          </div>
          <div className={styles.progressBox}>
            <div className={styles.progressHead}>
              <span>Seu progresso</span>
              <span>{EVALUATION.progressPercent}%</span>
            </div>
            <ProgressBar value={EVALUATION.progressPercent} label="Progresso da avaliação" />
          </div>
        </div>

        <h1 className={styles.heroTitle}>{EVALUATION.title}</h1>
        <p className={styles.heroDesc}>
          Esta avaliação tem como objetivo promover uma reflexão estruturada sobre o desempenho profissional ao
          longo do período avaliado. Durante esse processo, serão analisados aspectos relacionados a resultados,
          competências e comportamentos no ambiente de trabalho.
        </p>
      </div>

      <div className={styles.board}>
        {COLUMNS.map((col) => (
          <section key={col.id} className={styles.column}>
            <header className={styles.columnHead}>
              <span className={styles.columnTitle}>
                <span className={styles.columnDot} style={{ background: col.dot }} />
                {col.title}
              </span>
              <span className={styles.columnCount}>{col.count}</span>
            </header>

            <div className={styles.columnBody}>
              {col.id === 'todo' &&
                KANBAN_TODO.map((person) => (
                  <article key={person.name} className={styles.card}>
                    {person.badge && <span className={styles.cardBadge}>{person.badge}</span>}
                    <Avatar size="lg" src={person.avatarUrl} alt={person.name} />
                    <p className={styles.cardName}>{person.name}</p>
                    <p className={styles.cardRole}>{person.role}</p>
                    <Button variant="secondary" size="sm" onClick={goToForm}>
                      Iniciar
                    </Button>
                  </article>
                ))}

              {col.id === 'done' &&
                KANBAN_DONE.map((person) => (
                  <article key={person.name} className={styles.card}>
                    {person.badge && <span className={styles.cardBadge}>{person.badge}</span>}
                    <Avatar size="lg" src={person.avatarUrl} alt={person.name} />
                    <p className={styles.cardName}>{person.name}</p>
                    <p className={styles.cardRole}>{person.role}</p>
                    <Button
                      variant="primary"
                      size="sm"
                      iconLeading={<Icon name="check-circle" size={16} />}
                    >
                      Ver Resultados
                    </Button>
                  </article>
                ))}

              {col.id !== 'todo' && col.id !== 'done' && (
                <div className={styles.columnEmpty}>
                  <Icon name="inbox-01" size={20} />
                  <span>Nenhum avaliado nesta fase.</span>
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
