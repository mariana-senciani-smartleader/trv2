import { memo } from 'react';
import { Button, Checkbox, Icon } from '@smartleader/ui';
import { MONTHS, type Goal } from '../data/goals';
import styles from './GoalCard.module.css';

export interface GoalCardProps {
  goal: Goal;
  selected: boolean;
  /** Estável entre renders (recebe o id) · é o que deixa o `memo` valer. */
  onToggle: (id: string, checked: boolean) => void;
}

/* Um formatador só pro módulo · `toLocaleString` com opções cria um
   `Intl.NumberFormat` novo a cada chamada, e cada card formata 12 meses. */
const PERCENT = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 });

/** Anel de progresso circular · reproduz o círculo do print (0% = anel vazio).
 *  Anel vazio é só CSS: 11 dos 12 meses de cada card estão em 0%, e trocar 240
 *  SVGs por uma borda alivia bastante a montagem de uma página da Lista. */
function ProgressRing({ value }: { value: number }) {
  if (value <= 0) return <span className={styles.ringEmpty} aria-hidden="true" />;
  const r = 13;
  const c = 2 * Math.PI * r;
  const dash = (Math.min(Math.max(value, 0), 100) / 100) * c;
  return (
    <span className={styles.ring} aria-hidden="true">
      <svg width="32" height="32" viewBox="0 0 32 32">
        <circle cx="16" cy="16" r={r} fill="none" stroke="var(--sl-gray-200)" strokeWidth="2.5" />
        <circle
          cx="16"
          cy="16"
          r={r}
          fill="none"
          stroke="var(--sl-brand-600)"
          strokeWidth="2.5"
          strokeDasharray={`${dash} ${c}`}
          strokeLinecap="round"
          transform="rotate(-90 16 16)"
        />
      </svg>
    </span>
  );
}

/**
 * Card de meta da Lista · reproduz o layout da tela atual: linha com descrição +
 * colunas por mês (anel de progresso no mês de acompanhamento) e a barra de
 * métricas no rodapé.
 *
 * Os ícones da barra são a leitura mais próxima do print com o set do DS
 * (Lucide) · a designer confirma os exatos se algum divergir.
 */
export const GoalCard = memo(function GoalCard({ goal, selected, onToggle }: GoalCardProps) {
  const { metric } = goal;

  return (
    <div className={styles.card} data-imported={goal.importId ? 'true' : undefined}>
      <div className={styles.top}>
        <div className={styles.checkCell}>
          <Checkbox
            checked={selected}
            onChange={(checked) => onToggle(goal.id, checked)}
            aria-label={`Selecionar meta ${goal.title}`}
          />
        </div>

        <div className={styles.descCell}>
          <span
            className={styles.emoji}
            style={{ color: goal.iconColor, background: goal.iconBg }}
            aria-hidden="true"
          >
            <Icon name={goal.icon} size={18} />
          </span>
          <div className={styles.descText}>
            <span className={styles.title} title={goal.title}>
              {goal.title}
            </span>
            <span className={styles.owner}>Responsável: {goal.owner}</span>
            {/* Data abaixo do responsável · em meta importada é o carimbo da
                importação (identificador que o usuário confere contra o filtro
                "Metas em massa"); nas demais, a data de criação. */}
            {goal.importedAt ? (
              <span className={styles.stampLine}>Importada em {goal.importedAt}</span>
            ) : (
              goal.createdAt && (
                <span className={styles.stampLine}>Criada em {goal.createdAt}</span>
              )
            )}
            <div className={styles.rowActions}>
              <Button variant="secondary" size="sm" iconLeading={<Icon name="edit-02" size={14} />}>
                Editar
              </Button>
              <Button variant="secondary" size="sm" iconLeading={<Icon name="eye" size={14} />}>
                Consolidado
              </Button>
              <Button variant="tertiary" size="sm" iconTrailing={<Icon name="chevron-down" size={14} />}>
                Mais
              </Button>
            </div>
          </div>
        </div>

        {/* Anel de progresso em TODOS os meses · o mês de acompanhamento usa o
            progresso da meta, os demais 0%. */}
        {MONTHS.map((m, i) => {
          const value = i === goal.trackingMonth ? goal.progress : 0;
          return (
            <div key={m} className={styles.monthCell}>
              <div className={styles.ringWrap}>
                <ProgressRing value={value} />
                <span className={styles.ringValue}>
                  {PERCENT.format(value)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Barra de métricas do rodapé · uma linha só. A data de entrega e o
          resultado anual ficam ao lado de "Sem aceite" (à esquerda dele). */}
      <div className={styles.footer}>
        <button type="button" className={styles.expandBtn} aria-label="Expandir detalhes">
          <Icon name="chevron-down" size={16} />
        </button>
        <span className={styles.chip}>
          <Icon name="users-01" size={15} />
          {metric.people}
        </span>
        <span className={styles.chip}>
          <Icon name="globe-01" size={15} />
          {metric.unit}
        </span>
        <span className={styles.chip}>
          <Icon name={metric.direction === 'up' ? 'trend-up-01' : 'trend-down-01'} size={15} />
        </span>
        <span className={styles.chip}>
          <Icon name="scales-02" size={15} />
          {metric.weight}
        </span>
        {/* Ciclo em azul · destaque do print. */}
        <span className={`${styles.chip} ${styles.chipCycle}`}>
          <Icon name="refresh-cw-01" size={15} />
          {metric.cycle}
        </span>
        {/* Range num pill bordado · como no print. */}
        <span className={styles.rangePill}>
          <Icon name="target-04" size={15} />
          {metric.rangeMin}
          <Icon name="target-04" size={15} className={styles.chipSecondIcon} />
          {metric.rangeMax}
        </span>
        {/* Data de entrega + resultado anual · ao lado de "Sem aceite". */}
        <span className={styles.chip}>
          <Icon name="calendar" size={15} />
          {metric.dueDate}
        </span>
        <span className={styles.chipMuted}>Res. Anual: {metric.annualResult}</span>
        <span className={styles.chip}>
          <Icon name="pencil-line" size={15} />
          {metric.accepted ? 'Aceito' : 'Sem aceite'}
        </span>
      </div>
    </div>
  );
});
