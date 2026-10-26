import { useState } from 'react';
import { LineChart, MultiSelect, ProgressBar, Select, HelpIcon } from '@smartleader/ui';

import { engagementOf, evaluatedIds, evaluatorIds, evaluatorStatus } from '../../rules/metrics';
import { companyAverage, evaluationAverage, formatPercent } from '../../rules/scoring';
import { evolutionSeries } from '../../rules/tracking';
import type { MassEvaluation } from '../../types';
import styles from '../../styles/tracking.module.css';

/* ---------- Indicadores Gerais da Avaliação ---------- */

interface IndicatorsPanelProps {
  evaluation: MassEvaluation;
  /** A avaliação inteira, sem recorte nem filtro · base da "Média da Empresa". */
  full: MassEvaluation;
  /** Para líder: só os liderados diretos entram na "Média das Avaliações" (produção). */
  directReportIds?: Set<string>;
}

export function IndicatorsPanel({ evaluation, full, directReportIds }: IndicatorsPanelProps) {
  const evaluators = evaluatorIds(evaluation);
  const finished = evaluators.filter((id) => evaluatorStatus(evaluation, id) === 'finished').length;
  const company = companyAverage(full);

  const tiles = [
    { label: 'Total de avaliados', value: String(evaluatedIds(evaluation).length).padStart(2, '0'), hint: 'Quantidade total de avaliados.' },
    {
      label: 'Avaliadores que finalizaram',
      value: `${finished} / ${evaluators.length}`,
      hint: 'Quantidade total de avaliadores que finalizaram a avaliação X quantidade total de avaliadores.',
    },
    { label: 'Média de Engajamento', value: formatPercent(engagementOf(evaluation)), hint: 'Média de avaliadores que finalizaram X pendentes' },
    {
      label: 'Média das Avaliações',
      value: formatPercent(evaluationAverage(evaluation, directReportIds)),
      hint: 'Média geral da avaliação, calculada com base na média das notas finais de todas as avaliações em andamento.',
    },
    { label: 'Média da Empresa', value: formatPercent(company), hint: 'Média geral das avaliações da Empresa.' },
  ];

  return (
    <section className={styles.panel}>
      <h2 className={styles.panelTitle}>Indicadores Gerais da Avaliação</h2>
      <div className={styles.kpis}>
        {tiles.map((t) => (
          <div key={t.label} className={styles.kpi}>
            <span className={styles.kpiLabel}>
              {t.label}
              <HelpIcon size={14} text={t.label} supportingText={t.hint} />
            </span>
            <span className={styles.kpiValue}>{t.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Evolução da Avaliação ---------- */

type Period = '7' | '15' | '30';
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function labelFor(date: string, by: 'day' | 'month'): string {
  const [y, m, d] = date.split('-');
  const month = MONTHS[Number(m) - 1];
  return by === 'month' ? `${month}/${y}` : `${d} ${month}`;
}

export function EvolutionPanel({ evaluation }: { evaluation: MassEvaluation }) {
  const [by, setBy] = useState<'day' | 'month'>('day');
  const [period, setPeriod] = useState<Period>('15');

  const points = evolutionSeries(evaluation, by, Number(period));
  const empty = points.length === 0 || points.every((p) => p.evolution === 0);

  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Evolução da Avaliação</h2>
        <div className={styles.panelControls}>
          <span className={styles.controlLabel}>Visualizar por</span>
          <div className={styles.controlSelect}>
            <Select
              id="evolution-by"
              ariaLabel="Visualizar por"
              options={[
                { value: 'month', label: 'Mês' },
                { value: 'day', label: 'Período' },
              ]}
              value={by}
              onChange={(v) => setBy(v === 'month' ? 'month' : 'day')}
            />
          </div>
          {by === 'day' && (
            <div className={styles.controlSelect}>
              <Select
                id="evolution-period"
                ariaLabel="Período"
                options={[
                  { value: '7', label: '7 dias' },
                  { value: '15', label: '15 dias' },
                  { value: '30', label: '30 dias' },
                ]}
                value={period}
                onChange={(v) => setPeriod(v === '7' || v === '30' ? v : '15')}
              />
            </div>
          )}
        </div>
      </header>
      {empty ? (
        <div className={styles.panelEmpty}>
          <span className={styles.panelEmptyTitle}>Você ainda não tem nenhum dado</span>
          <span>Aguarde até os primeiros dados começarem a ser imputados</span>
        </div>
      ) : (
        <LineChart
          height={240}
          legend="top"
          xLabels={points.map((p) => labelFor(p.date, by))}
          series={[
            { name: 'Evolução', data: points.map((p) => p.evolution), color: 'var(--sl-gray-600)' },
            { name: 'Em progresso', data: points.map((p) => p.inProgress), color: 'var(--sl-brand-500)' },
            { name: 'Finalizada', data: points.map((p) => p.finished), color: 'var(--sl-success-500)' },
          ]}
          ariaLabel="Evolução da avaliação"
        />
      )}
    </section>
  );
}

/* ---------- Comparativo das últimas avaliações ---------- */

interface ComparisonPanelProps {
  evaluation: MassEvaluation;
  all: MassEvaluation[];
}

export function ComparisonPanel({ evaluation, all }: ComparisonPanelProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const available = all.filter((e) => e.id !== evaluation.id && e.status !== 'draft');
  const blocks = [evaluation, ...available.filter((e) => picked.includes(e.id))];

  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Comparativo das últimas avaliações</h2>
        <div className={styles.comparisonSelect}>
          <MultiSelect
            id="comparison-evaluations"
            placeholder="Selecione:"
            emptyMessage="Nenhuma opção encontrada."
            options={available.map((e) => ({ value: e.id, label: e.name }))}
            value={picked}
            onChange={setPicked}
          />
        </div>
      </header>
      <div className={styles.comparison}>
        {blocks.map((e) => {
          const result = evaluationAverage(e) ?? 0;
          const engagement = engagementOf(e);
          return (
            <div key={e.id} className={styles.comparisonBlock}>
              <span className={styles.comparisonName}>{e.name}</span>
              <div className={styles.comparisonRow}>
                <span className={styles.comparisonLabel}>Resultado</span>
                <ProgressBar value={result} size="sm" />
                <span className={styles.comparisonValue}>{result.toFixed(2)}%</span>
              </div>
              <div className={styles.comparisonRow}>
                <span className={styles.comparisonLabel}>Engajamento</span>
                <ProgressBar value={engagement} size="sm" />
                <span className={styles.comparisonValue}>{engagement}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
