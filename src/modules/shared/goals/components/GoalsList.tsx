import { useMemo, useState } from 'react';
import { Checkbox, Icon, Select } from '@smartleader/ui';
import { MONTHS, type Goal } from '../data/goals';
import { GoalCard } from './GoalCard';
import styles from './GoalsList.module.css';

export interface GoalsListProps {
  goals: Goal[];
}

const ORDER_OPTIONS = [
  { value: 'created', label: 'Data de criação' },
  { value: 'title', label: 'Descrição' },
  { value: 'owner', label: 'Responsável' },
];

/** Formata percentual pt-BR com 2 casas. */
const pct = (n: number) => `${n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

/* Indicadores mock · fixos no protótipo (só "Quantidade de Metas" acompanha a
   lista). */
const REACHED = 11;
const RESULT = 35.62;
const DIFF = -64.37;

/**
 * Lista de metas · reproduz a tela atual de Metas > Lista: cards de indicadores,
 * filtro por responsáveis / ordenação, seleção em massa, cabeçalho por mês e os
 * cards de meta (um por meta, incluindo as criadas por importação em massa).
 */
export function GoalsList({ goals }: GoalsListProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [order, setOrder] = useState('created');

  const allSelected = goals.length > 0 && selected.size === goals.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleAll = (checked: boolean) => {
    setSelected(checked ? new Set(goals.map((g) => g.id)) : new Set());
  };

  const toggleOne = (id: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const indicators = useMemo(
    () => [
      { value: String(goals.length), label: 'Quantidade de Metas' },
      { value: String(REACHED), label: 'Metas alcançadas' },
      { value: pct(RESULT), label: 'Resultado' },
      { value: pct(DIFF), label: 'Diferença' },
    ],
    [goals.length],
  );

  return (
    <div className={styles.wrapper}>
      {/* Cards de indicadores */}
      <div className={styles.indicators}>
        {indicators.map((ind) => (
          <div key={ind.label} className={styles.indicator}>
            <span className={styles.indicatorValue}>{ind.value}</span>
            <span className={styles.indicatorLabel}>{ind.label}</span>
          </div>
        ))}
      </div>

      {/* Filtrar por responsáveis + ordenar · controles fora do SML-UI,
          reproduzidos do print (ícone no círculo cinza + botão A-Z). */}
      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <span className={styles.controlLabel}>Filtrar por Responsáveis</span>
          <button type="button" className={styles.avatarFilter} aria-label="Filtrar por responsáveis">
            <Icon name="user-edit" size={18} />
          </button>
        </div>
        <div className={styles.controlGroup}>
          <span className={styles.controlLabel}>Ordenar</span>
          <div className={styles.orderRow}>
            <div className={styles.orderSelect}>
              <Select id="goals-order" options={ORDER_OPTIONS} value={order} onChange={setOrder} />
            </div>
            {/* Botão A-Z · o ícone arrow-down-a-z não existe no set do DS; como
                este controle não é do SML-UI, reproduzimos o glifo do print
                (flecha pra baixo + A/Z) por SVG inline. */}
            <button type="button" className={styles.sortBtn} aria-label="Ordenar de A a Z">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m3 16 4 4 4-4" />
                <path d="M7 20V4" />
                <path d="M20 8h-5" />
                <path d="M15 10V6.5a2.5 2.5 0 0 1 5 0V10" />
                <path d="M15 14h5l-5 6h5" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Selecionar todas · fundo cinza, alinhado (reproduzido do print). */}
      <div className={styles.selectAll}>
        <Checkbox
          checked={allSelected}
          indeterminate={someSelected}
          onChange={toggleAll}
          aria-label="Selecionar todas as metas"
        >
          Selecionar todas as metas
        </Checkbox>
      </div>

      {/* Cabeçalho + cards num container com scroll horizontal · em telas
          estreitas a tabela rola em vez de quebrar os elementos do card. */}
      <div className={styles.tableScroll}>
        <div className={styles.tableInner}>
          {/* Cabeçalho por mês */}
          <div className={styles.tableHeader}>
            <span className={styles.headCheck} aria-hidden="true" />
            <span className={styles.headDesc}>
              Descrição
              <Icon name="star-01" size={14} className={styles.star} />
            </span>
            {MONTHS.map((m) => (
              <span key={m} className={styles.headMonth}>
                {m}
              </span>
            ))}
          </div>

          {/* Cards de meta */}
          <div className={styles.list}>
            {goals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                selected={selected.has(goal.id)}
                onSelect={(checked) => toggleOne(goal.id, checked)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
