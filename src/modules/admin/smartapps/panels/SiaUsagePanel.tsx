import { useState } from 'react';
import { ArrowUpRight, CalendarRange, Plus } from 'lucide-react';
import {
  Alert,
  Badge,
  BarChart,
  Button,
  Checkbox,
  HelpIcon,
  Input,
  ProgressBar,
  SegmentedControl,
  Select,
  SemicircleGauge,
  StackedProgressBar,
  Table,
} from '@smartleader/ui';
import type { SiaCreditPlan, SiaLedgerEntry, SiaUsageData } from '../data';
import { formatBRL, formatNumber } from '../format';
import { SIA_ACTIONS, SIA_ALERT_THRESHOLDS, SIA_CREDIT_PACKS, formatSeats, upgradeSuggestion } from '../sia/plans';
import { SIA_MOCK_TODAY } from '../sia/mock';
import sharedStyles from './usagePanel.module.css';
import styles from './siaUsagePanel.module.css';

type ActivityPeriod = 'cycle' | '6m' | '12m';

interface UserActivity {
  name: string;
  count: number;
  credits: number;
  share: number;
}

interface SiaUsagePanelProps {
  plan: SiaCreditPlan;
  usage: SiaUsageData;
  /** Extrato do ciclo · base da "Atividade da SIA" (ações, recursos, usuários). */
  ledger: SiaLedgerEntry[];
  onUsageChange: (usage: SiaUsageData) => void;
  onBuyPacks: () => void;
  onUpgrade: () => void;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function formatShortDate(iso: string) {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

/* Nome curto do recurso · linha do catálogo quando existe (agrupa ações afins). */
const RESOURCE_BY_ACTION = new Map(SIA_ACTIONS.map((a) => [a.action, a.cardLine ?? a.action]));

function share(part: number, total: number) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

/* Agrega o extrato do ciclo em ações, créditos, recursos e usuários. */
function summarize(ledger: SiaLedgerEntry[]) {
  const credits = ledger.reduce((sum, e) => sum + e.credits, 0);
  const group = (key: (e: SiaLedgerEntry) => string) => {
    const map = new Map<string, { count: number; credits: number }>();
    ledger.forEach((e) => {
      const k = key(e);
      const cur = map.get(k) ?? { count: 0, credits: 0 };
      map.set(k, { count: cur.count + 1, credits: cur.credits + e.credits });
    });
    return [...map.entries()]
      .map(([label, v]) => ({ label, ...v, share: share(v.credits, credits) }))
      .sort((a, b) => b.credits - a.credits);
  };
  return {
    actions: ledger.length,
    credits,
    avg: ledger.length > 0 ? credits / ledger.length : 0,
    byResource: group((e) => RESOURCE_BY_ACTION.get(e.action) ?? e.action).slice(0, 6),
    byUser: group((e) => e.userName).slice(0, 5).map((u): UserActivity => ({ name: u.label, count: u.count, credits: u.credits, share: u.share })),
  };
}

export default function SiaUsagePanel({ plan, usage, ledger, onUsageChange, onBuyPacks, onUpgrade }: SiaUsagePanelProps) {
  const [period, setPeriod] = useState<ActivityPeriod>('cycle');
  const [now] = useState(() => new Date(SIA_MOCK_TODAY).getTime());

  const total = usage.planCredits + usage.packCredits;
  const used = usage.usedFromPlan + usage.usedFromPack;
  const remaining = Math.max(0, total - used);
  const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0;
  const reached = SIA_ALERT_THRESHOLDS.filter((t) => pct >= t);
  const highest = reached[reached.length - 1];
  const suggestion = upgradeSuggestion(plan, usage);

  /* Previsão de fim de saldo · média diária do ciclo. */
  const elapsedDays = Math.max(1, usage.dailyHistory.length);
  const perDay = used / elapsedDays;
  const daysLeft = perDay > 0 ? remaining / perDay : Infinity;
  const endsAt = Number.isFinite(daysLeft) ? new Date(now + daysLeft * DAY_MS) : null;
  const renewsAt = new Date(usage.renewsAt);
  const lastsUntilRenewal = !endsAt || endsAt >= renewsAt;

  const activity = summarize(ledger);
  const periodSeries = period === 'cycle'
    ? usage.dailyHistory.map((d) => ({ label: formatShortDate(d.date), value: d.credits }))
    : usage.monthlyHistory.slice(period === '6m' ? -6 : -12).map((m) => ({ label: m.month, value: m.credits }));

  const packOptions = SIA_CREDIT_PACKS.map((p) => ({
    value: p.id,
    label: `${formatNumber(p.credits)} créditos · ${formatBRL(p.price)}`,
  }));

  return (
    <div className={sharedStyles.panel}>
      {suggestion && (
        <Alert
          color="brand"
          size="floating"
          title={`O ${suggestion.next.name} vale mais a pena para o seu uso`}
          description={suggestion.reason === 'spend'
            ? `Plano e recargas deste mês já passam do valor do ${suggestion.next.name} (${formatBRL(suggestion.next.monthlyPrice)} por mês), que inclui ${formatNumber(suggestion.next.credits)} créditos.`
            : `Sua empresa usou todo o saldo do ${plan.name} nos últimos 2 meses. O ${suggestion.next.name} inclui ${formatNumber(suggestion.next.credits)} créditos por mês.`}
          actions={<Button size="sm" variant="primary" onClick={onUpgrade}>Ver o {suggestion.next.name}</Button>}
        />
      )}

      {highest !== undefined && (
        <Alert
          color={highest === 100 ? 'error' : highest === 80 ? 'warning' : 'gray'}
          size="floating"
          title={highest === 100 ? 'Saldo de créditos esgotado' : `Sua empresa já usou ${highest}% do saldo`}
          description={highest === 100
            ? (plan.caps.canBuyPacks
              ? 'As ações da SIA ficam bloqueadas até uma recarga ou a renovação do plano.'
              : 'As ações da SIA ficam bloqueadas até a renovação do plano. Faça upgrade para ter mais créditos.')
            : `Restam ${formatNumber(remaining)} créditos até ${formatDate(usage.renewsAt)}. O admin recebe este aviso por e-mail e notificação.`}
          actions={plan.caps.canBuyPacks
            ? <Button size="sm" variant="secondary" onClick={onBuyPacks}>Comprar recarga</Button>
            : <Button size="sm" variant="secondary" onClick={onUpgrade}>Fazer upgrade</Button>}
        />
      )}

      {/* Plano ativo + ciclo */}
      <div className={styles.planCard}>
        <div className={styles.planIcon}>
          <CalendarRange size={20} strokeWidth={2} />
        </div>
        <div className={styles.planText}>
          <span className={styles.planName}>Plano {plan.name}</span>
          <span className={styles.planMeta}>
            {formatNumber(plan.credits)} créditos por mês · renova em {formatDate(usage.renewsAt)} ·{' '}
            {formatNumber(usage.seatsEnabled)} de {formatSeats(plan.seats).replace('até ', '')} usuários habilitados
          </span>
        </div>
        <div className={styles.planActions}>
          {plan.id !== 'enterprise' && (
            <Button variant="secondary" iconLeading={<ArrowUpRight size={16} strokeWidth={2} />} onClick={onUpgrade}>
              Fazer upgrade
            </Button>
          )}
          {plan.caps.canBuyPacks && (
            <Button variant="primary" iconLeading={<Plus size={16} strokeWidth={2.25} />} onClick={onBuyPacks}>
              Comprar recarga
            </Button>
          )}
        </div>
      </div>

      {/* Saldo · gauge + composição plano x recarga + previsão */}
      <div className={styles.balanceGrid}>
        <section className={sharedStyles.kpiCard}>
          <span className={sharedStyles.kpiLabel}>Saldo do ciclo</span>
          <SemicircleGauge
            value={pct}
            size={220}
            strokeWidth={22}
            trackColor="var(--sl-bg-secondary)"
            thresholds={[
              { from: 0, to: 80, color: 'var(--sl-brand-500)' },
              { from: 80, to: 100, color: 'var(--sl-warning-500)' },
              { from: 100, to: 101, color: 'var(--sl-error-500)' },
            ]}
            centerValue={formatNumber(remaining)}
            subtitle={`${remaining === 1 ? 'crédito disponível' : 'créditos disponíveis'} de ${formatNumber(total)}`}
            fillLabel="Usado"
            trackLabel="Disponível"
            formatHoverValue={(v) => `${Math.round(v)}%`}
            ariaLabel={`${Math.round(pct)}% do saldo usado`}
          />
        </section>

        <section className={`${sharedStyles.kpiCard} ${styles.balanceDetail}`}>
          <span className={sharedStyles.kpiLabel}>Plano e recarga</span>
          <StackedProgressBar
            height={12}
            formatValue={formatNumber}
            ariaLabel="Composição do saldo"
            segments={[
              { name: 'Plano usado', value: usage.usedFromPlan, color: 'var(--sl-brand-600)' },
              { name: 'Recarga usada', value: usage.usedFromPack, color: 'var(--sl-brand-300)' },
              { name: 'Plano disponível', value: Math.max(0, usage.planCredits - usage.usedFromPlan), color: 'var(--sl-gray-200)' },
              { name: 'Recarga disponível', value: Math.max(0, usage.packCredits - usage.usedFromPack), color: 'var(--sl-gray-300)' },
            ]}
          />
          <dl className={styles.balanceFacts}>
            <div><dt>Plano</dt><dd>{formatNumber(usage.usedFromPlan)} de {formatNumber(usage.planCredits)}</dd></div>
            <div><dt>Recarga</dt><dd>{formatNumber(usage.usedFromPack)} de {formatNumber(usage.packCredits)}</dd></div>
            <div><dt>Média por dia</dt><dd>{formatNumber(Math.round(perDay * 10) / 10)} {Math.round(perDay * 10) / 10 === 1 ? 'crédito' : 'créditos'}</dd></div>
          </dl>
          <p className={styles.forecast}>
            {lastsUntilRenewal
              ? `No ritmo atual, o saldo dura até a renovação em ${formatDate(usage.renewsAt)}.`
              : `No ritmo atual, o saldo acaba por volta de ${formatDate(endsAt.toISOString())}, ${Math.ceil((renewsAt.getTime() - endsAt.getTime()) / DAY_MS)} dias antes da renovação.`}
          </p>
          <div className={styles.alertBadges} aria-label="Alertas ao admin">
            <span className={styles.alertBadgesLabel}>Alertas ao admin</span>
            {SIA_ALERT_THRESHOLDS.map((t) => (
              <Badge key={t} size="sm" color={reached.includes(t) ? (t === 100 ? 'error' : t === 80 ? 'warning' : 'brand') : 'gray'}>
                {t}%
              </Badge>
            ))}
          </div>
        </section>
      </div>

      {/* Auto-CAP */}
      <section className={styles.autoCap}>
        {plan.caps.autoCap ? (
          <>
            <Checkbox
              variant="card"
              checked={usage.autoCap.enabled}
              onChange={(enabled) => onUsageChange({ ...usage, autoCap: { ...usage.autoCap, enabled } })}
            >
              <span className={styles.autoCapTitle}>Recarga automática (Auto-CAP)</span>
              <span className={styles.autoCapText}>
                Quando o saldo acabar, a SIA compra uma recarga sozinha, até o teto do mês. O admin é avisado a cada recarga e ao bater o teto.
              </span>
            </Checkbox>
            {usage.autoCap.enabled && (
              <div className={styles.autoCapFields}>
                <Select
                  id="sia-autocap-pack"
                  label="Pacote da recarga automática"
                  options={packOptions}
                  value={usage.autoCap.packId}
                  onChange={(packId) => onUsageChange({ ...usage, autoCap: { ...usage.autoCap, packId } })}
                />
                <Input
                  id="sia-autocap-ceiling"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  label="Teto mensal (R$)"
                  hint="Valor máximo em recargas automáticas por mês"
                  value={String(usage.autoCap.monthlyCeiling)}
                  onChange={(e) => onUsageChange({
                    ...usage,
                    autoCap: { ...usage.autoCap, monthlyCeiling: Math.max(0, Math.floor(Number(e.target.value) || 0)) },
                  })}
                />
              </div>
            )}
          </>
        ) : (
          <p className={styles.autoCapLocked}>
            A recarga automática (Auto-CAP) está disponível em qualquer plano pago.
          </p>
        )}
      </section>

      {/* Atividade da SIA · inspirada na observabilidade interna da IA, só com o que
          interessa ao cliente (ações, créditos, recursos, usuários · nada de custo
          interno, token, latência ou modelo). Números saem do extrato do ciclo. */}
      <section className={styles.activity} aria-labelledby="sia-activity-title">
        <header className={styles.activityHead}>
          <div>
            <h3 id="sia-activity-title" className={styles.activityTitle}>Atividade da SIA</h3>
            <p className={styles.activitySubtitle}>O que sua empresa fez com a SIA e onde os créditos foram usados.</p>
          </div>
        </header>

        <div className={styles.activityKpis}>
          <div className={styles.activityKpi}>
            <span className={styles.activityKpiLabel}>Ações no ciclo</span>
            <strong className={styles.activityKpiValue}>{formatNumber(activity.actions)}</strong>
            <span className={styles.activityKpiSub}>desde {formatDate(usage.cycleStart)}</span>
          </div>
          <div className={styles.activityKpi}>
            <span className={styles.activityKpiLabel}>Créditos usados</span>
            <strong className={`${styles.activityKpiValue} ${styles.isBrand}`}>{formatNumber(activity.credits)}</strong>
            <span className={styles.activityKpiSub}>{Math.round(pct)}% do saldo do ciclo</span>
          </div>
          <div className={styles.activityKpi}>
            <span className={styles.activityKpiLabel}>Média por ação</span>
            <strong className={styles.activityKpiValue}>{formatNumber(Math.round(activity.avg * 10) / 10)}</strong>
            <span className={styles.activityKpiSub}>{activity.avg === 1 ? 'crédito' : 'créditos'} por ação</span>
          </div>
          <div className={styles.activityKpi}>
            <span className={styles.activityKpiLabel}>
              Ações com falha
              <HelpIcon size={14} text="Quando a IA falha, a ação não consome créditos." ariaLabel="Sobre ações com falha" />
            </span>
            <strong className={styles.activityKpiValue}>{formatNumber(usage.failedActions)}</strong>
            <span className={styles.activityKpiSub}>não consumiram créditos</span>
          </div>
        </div>

        <div className={styles.activityBlock}>
          <div className={styles.activityBlockHead}>
            <div>
              <h4 className={styles.activityBlockTitle}>Créditos por período</h4>
              <p className={styles.activityBlockSub}>{period === 'cycle' ? 'Por dia, no ciclo atual' : `Por mês, nos últimos ${period === '6m' ? 6 : 12} meses`}</p>
            </div>
            <SegmentedControl<ActivityPeriod>
              ariaLabel="Período"
              value={period}
              onChange={setPeriod}
              options={[
                { value: 'cycle', label: 'Ciclo atual' },
                { value: '6m', label: '6 meses' },
                { value: '12m', label: '12 meses' },
              ]}
            />
          </div>
          <BarChart
            series={[{ name: 'Créditos', data: periodSeries.map((d) => d.value), color: 'var(--sl-brand-500)' }]}
            xLabels={periodSeries.map((d) => d.label)}
            height={180}
            formatTooltipValue={formatNumber}
            ariaLabel="Créditos usados por período"
          />
        </div>

        <div className={styles.activityBlock}>
          <div>
            <h4 className={styles.activityBlockTitle}>Consumo por recurso</h4>
            <p className={styles.activityBlockSub}>Qual recurso da SIA usou os créditos no ciclo.</p>
          </div>
          <ul className={styles.resources}>
            {activity.byResource.map((r) => (
              <li key={r.label} className={styles.resource}>
                <span className={styles.resourceName}>{r.label}</span>
                <span className={styles.resourceMeta}>
                  {formatNumber(r.count)} {r.count === 1 ? 'ação' : 'ações'} · {formatNumber(r.credits)} {r.credits === 1 ? 'crédito' : 'créditos'}
                </span>
                <span className={styles.share}>
                  <ProgressBar size="sm" value={r.share} label={`${r.share}% dos créditos`} className={styles.shareBar} />
                  <span className={styles.shareValue}>{r.share}%</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.activityBlock}>
          <div>
            <h4 className={styles.activityBlockTitle}>Quem mais usa</h4>
            <p className={styles.activityBlockSub}>Usuários que mais consumiram créditos no ciclo.</p>
          </div>
          <Table<UserActivity>
            rowKey="name"
            data={activity.byUser}
            columns={[
              { key: 'name', header: 'Usuário', render: (u) => <strong className={styles.userName}>{u.name}</strong> },
              { key: 'count', header: 'Ações', align: 'right', render: (u) => formatNumber(u.count) },
              { key: 'credits', header: 'Créditos', align: 'right', render: (u) => formatNumber(u.credits) },
              {
                key: 'share',
                header: 'Participação',
                width: '34%',
                render: (u) => (
                  <span className={styles.share}>
                    <ProgressBar size="sm" value={u.share} label={`${u.share}% dos créditos`} className={styles.shareBar} />
                    <span className={styles.shareValue}>{u.share}%</span>
                  </span>
                ),
              },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
