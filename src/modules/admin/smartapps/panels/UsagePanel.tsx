import { useState } from 'react';
import { AlertTriangle, Plus, TrendingUp, Zap, ShieldAlert } from 'lucide-react';
import type { ApiEndpoint, CapPackage, UsageData } from '../data';
import AreaChart from './charts/AreaChart';
import BarChart from './charts/BarChart';
import CapContractModal from './CapContractModal';
import styles from './usagePanel.module.css';

interface UsagePanelProps {
  usage: UsageData;
  endpoints: ApiEndpoint[];
  capPackages: CapPackage[];
  onCapContracted: (packageId: string) => void;
}

function formatNumber(n: number) {
  return n.toLocaleString('pt-BR');
}

type Range = '1D' | '5D' | '1M' | '3M' | '6M' | '1A';

const RANGES: { id: Range; label: string; days: number }[] = [
  { id: '1D', label: '1D', days: 1 },
  { id: '5D', label: '5D', days: 5 },
  { id: '1M', label: '1M', days: 30 },
  { id: '3M', label: '3M', days: 90 },
  { id: '6M', label: '6M', days: 180 },
  { id: '1A', label: '1A', days: 365 },
];

function capitalizeMonth(short: string) {
  const m = short.replace('.', '');
  return m.charAt(0).toUpperCase() + m.slice(1);
}

function formatShortDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function formatDayMonthName(iso: string) {
  const d = new Date(iso);
  const month = capitalizeMonth(d.toLocaleDateString('pt-BR', { month: 'short' }));
  return `${String(d.getDate()).padStart(2, '0')} ${month}`;
}

function formatMonth(iso: string) {
  const d = new Date(iso);
  return capitalizeMonth(d.toLocaleDateString('pt-BR', { month: 'short' }));
}

function formatMonthYear(iso: string) {
  const d = new Date(iso);
  const mm = capitalizeMonth(d.toLocaleDateString('pt-BR', { month: 'short' }));
  return `${mm}/${String(d.getFullYear()).slice(-2)}`;
}

/* Build 24 hourly points for the most recent day (1D view).
   Typical business-hour curve: low overnight, ramps 8h→12h, peaks 14h, tails after 19h. */
function buildHourlyForLastDay(
  lastDaily: { date: string; calls: number; errors: number } | undefined,
): { label: string; value: number; secondary?: number }[] {
  if (!lastDaily) return [];
  const dayTotal = lastDaily.calls;
  const errorTotal = lastDaily.errors;
  const weights = Array.from({ length: 24 }, (_, h) => {
    if (h < 7) return 0.2;
    if (h < 10) return 0.8 + (h - 7) * 0.4;
    if (h < 13) return 2.6;
    if (h < 16) return 3.0;
    if (h < 19) return 2.2;
    if (h < 22) return 1.1;
    return 0.4;
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  return weights.map((w, h) => {
    const share = w / totalWeight;
    const value = Math.max(1, Math.round(dayTotal * share));
    const secondary = h % 6 === 0 && errorTotal > 0 ? Math.max(0, Math.round(errorTotal / 4)) : 0;
    return {
      label: `${String(h).padStart(2, '0')}h`,
      value,
      secondary,
    };
  });
}

export default function UsagePanel({ usage, endpoints, capPackages, onCapContracted }: UsagePanelProps) {
  const [capModalOpen, setCapModalOpen] = useState(false);
  const [range, setRange] = useState<Range>('1M');

  const totalAllowed = usage.includedCalls + usage.capCalls;
  const usagePercent = totalAllowed > 0 ? (usage.currentMonthCalls / totalAllowed) * 100 : 0;
  const showAlert = usagePercent >= 85;

  /* Map endpoint id -> name for the per-endpoint chart */
  const endpointById = new Map(endpoints.map((e) => [e.id, e]));
  const barData = usage.perEndpoint
    .map((u) => ({ label: endpointById.get(u.endpointId)?.path ?? u.endpointId, value: u.totalCalls }))
    .sort((a, b) => b.value - a.value);

  /* Build data for the selected range. 1D uses synthetic hourly points
     from the most recent day; everything else slices daily history. */
  const rangeDays = RANGES.find((r) => r.id === range)?.days ?? 30;
  const formatLabel =
    range === '1A' ? formatMonthYear
    : range === '6M' ? formatMonth
    : range === '3M' ? formatDayMonthName
    : formatShortDate;

  const areaData =
    range === '1D'
      ? buildHourlyForLastDay(usage.dailyHistory[usage.dailyHistory.length - 1])
      : usage.dailyHistory.slice(-rangeDays).map((d) => ({
          label: formatLabel(d.date),
          value: d.calls,
          secondary: d.errors,
        }));

  const chartSubtitle =
    range === '1D' ? 'Volume por hora · hoje'
    : range === '5D' ? 'Volume diário · últimos 5 dias'
    : range === '1M' ? 'Volume diário · últimos 30 dias'
    : range === '3M' ? 'Volume diário · últimos 3 meses'
    : range === '6M' ? 'Volume diário agregado · últimos 6 meses'
    : 'Volume diário agregado · último ano';

  /* Progress bar color changes based on threshold (success -> warning -> error) */
  const progressColor =
    usagePercent >= 90 ? 'var(--sl-error-500)'
    : usagePercent >= 70 ? 'var(--sl-warning-500)'
    : 'var(--sl-success-500)';

  return (
    <>
      <div className={styles.panel}>
        {/* Alert banner — only when close to/over the limit */}
        {showAlert && (
          <div className={styles.alertBanner}>
            <div className={styles.alertIcon}>
              <AlertTriangle size={20} strokeWidth={2} />
            </div>
            <div className={styles.alertBody}>
              <strong className={styles.alertTitle}>Consumo próximo do limite</strong>
              <p className={styles.alertText}>
                Você usou {Math.round(usagePercent)}% do limite mensal ({formatNumber(usage.currentMonthCalls)} de{' '}
                {formatNumber(totalAllowed)} chamadas). Contrate um pacote CAP para evitar interrupção.
              </p>
            </div>
            <button type="button" className={styles.alertCta} onClick={() => setCapModalOpen(true)}>
              <Plus size={16} /> Contratar CAP
            </button>
          </div>
        )}

        {/* KPI row */}
        <div className={styles.kpiRow}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiIconWrap}>
              <Zap size={16} strokeWidth={2} />
            </div>
            <span className={styles.kpiLabel}>Chamadas no mês</span>
            <span className={styles.kpiValue}>{formatNumber(usage.currentMonthCalls)}</span>
            <span className={styles.kpiSubtle}>de {formatNumber(totalAllowed)} disponíveis</span>
          </div>

          <div className={styles.kpiCard}>
            <div className={`${styles.kpiIconWrap} ${styles.kpiIconError}`}>
              <ShieldAlert size={16} strokeWidth={2} />
            </div>
            <span className={styles.kpiLabel}>Erros no mês</span>
            <span className={styles.kpiValue}>{formatNumber(usage.currentMonthErrors)}</span>
            <span className={styles.kpiSubtle}>
              {usage.currentMonthCalls > 0
                ? `${((usage.currentMonthErrors / usage.currentMonthCalls) * 100).toFixed(2)}% das chamadas`
                : '—'}
            </span>
          </div>

          <div className={`${styles.kpiCard} ${styles.kpiCardWide}`}>
            <div className={styles.kpiIconWrap}>
              <TrendingUp size={16} strokeWidth={2} />
            </div>
            <div className={styles.progressHead}>
              <span className={styles.kpiLabel}>Consumo do limite</span>
              <span className={styles.progressPct}>{Math.round(usagePercent)}%</span>
            </div>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${Math.min(100, usagePercent)}%`, backgroundColor: progressColor }}
              />
            </div>
            <div className={styles.progressMeta}>
              <span>{formatNumber(usage.includedCalls)} incluídos</span>
              {usage.capCalls > 0 && (
                <span className={styles.capChip}>+{formatNumber(usage.capCalls)} CAP</span>
              )}
            </div>
          </div>
        </div>

        {/* Daily chart */}
        <section className={styles.chartCard}>
          <header className={styles.chartHeader}>
            <div className={styles.chartHeadText}>
              <h3 className={styles.chartTitle}>Chamadas</h3>
              <p className={styles.chartSubtitle}>{chartSubtitle}</p>
            </div>
            <div className={styles.rangeSegmented} role="tablist" aria-label="Intervalo de tempo">
              {RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  role="tab"
                  aria-selected={range === r.id}
                  className={`${styles.rangeOption} ${range === r.id ? styles.rangeOptionActive : ''}`}
                  onClick={() => setRange(r.id)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </header>
          <div className={styles.chartBody}>
            <AreaChart data={areaData} height={200} />
          </div>
        </section>

        {/* Per-endpoint chart */}
        <section className={styles.chartCard}>
          <header className={styles.chartHeader}>
            <div>
              <h3 className={styles.chartTitle}>Uso por endpoint</h3>
              <p className={styles.chartSubtitle}>Distribuição de chamadas por rota no mês atual</p>
            </div>
          </header>
          <div className={styles.chartBody}>
            <BarChart data={barData} />
          </div>
        </section>
      </div>

      <CapContractModal
        open={capModalOpen}
        packages={capPackages}
        onClose={() => setCapModalOpen(false)}
        onContracted={(id) => {
          onCapContracted(id);
        }}
      />
    </>
  );
}
