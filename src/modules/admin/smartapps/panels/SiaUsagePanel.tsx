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
  Table,
} from '@smartleader/ui';
import type { SiaCreditPlan, SiaLedgerEntry, SiaUsageData, SiaUserUsage } from '../data';
import { formatBRL, formatNumber } from '../format';
import { SIA_ACTIONS, SIA_CREDIT_PACKS, planMonthlyTotal, upgradeSuggestion } from '../sia/plans';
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
  const [showAllUsers, setShowAllUsers] = useState(false);

  /* Cota individual · cada usuário tem a própria cota; quem esgota usa a reserva de recargas. */
  const quota = plan.creditsPerSeat;
  const users = [...usage.perUser].sort((a, b) => (b.used + b.fromPack) - (a.used + a.fromPack));
  const exhausted = users.filter((u) => u.used >= u.quota && u.quota > 0);
  const near = users.filter((u) => u.quota > 0 && u.used / u.quota >= 0.8 && u.used < u.quota);
  const packLeft = Math.max(0, usage.packCredits - usage.packUsed);
  const onPack = exhausted.filter((u) => u.fromPack > 0).length;
  const monthly = planMonthlyTotal(plan, usage.seatsEnabled);
  const suggestion = upgradeSuggestion(plan, usage);
  const nextExtra = suggestion ? planMonthlyTotal(suggestion.next, usage.seatsEnabled) - monthly : 0;
  const visibleUsers = showAllUsers ? users : users.slice(0, 8);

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
            ? `As recargas deste mês já passam do que custaria o ${suggestion.next.name} para ${formatNumber(usage.seatsEnabled)} usuários (mais ${formatBRL(nextExtra)} por mês), com ${formatNumber(suggestion.next.creditsPerSeat ?? 0)} créditos por usuário.`
            : plan.pricePerSeat === 0
              ? `Muitos usuários esgotaram a cota do ${plan.name} nos últimos 2 meses. No ${suggestion.next.name}, quem esgotar a cota continua com a reserva de recargas, e o time ganha todos os recursos de IA da SIA (${formatBRL(nextExtra)} por mês para ${formatNumber(usage.seatsEnabled)} usuários).`
              : `Muitos usuários esgotaram a cota do ${plan.name} nos últimos 2 meses. No ${suggestion.next.name}, cada usuário tem ${formatNumber(suggestion.next.creditsPerSeat ?? 0)} ${suggestion.next.creditsPerSeat === 1 ? 'crédito' : 'créditos'} por mês (mais ${formatBRL(nextExtra)} por mês para ${formatNumber(usage.seatsEnabled)} usuários).`}
          actions={<Button size="sm" variant="primary" onClick={onUpgrade}>Ver o {suggestion.next.name}</Button>}
        />
      )}

      {exhausted.length > 0 ? (
        <Alert
          color={packLeft > 0 ? 'warning' : 'error'}
          size="floating"
          title={`${formatNumber(exhausted.length)} ${exhausted.length === 1 ? 'usuário esgotou' : 'usuários esgotaram'} a cota do mês`}
          description={packLeft > 0
            ? `Eles continuam usando a SIA com a reserva de recargas da empresa (restam ${formatNumber(packLeft)} créditos). Os demais usuários não são afetados.`
            : plan.caps.canBuyPacks
              ? 'Sem reserva de recargas, as ações ficam bloqueadas só para essas pessoas até a renovação. Os demais usuários não são afetados.'
              : 'As ações ficam bloqueadas só para essas pessoas até a renovação. Nos planos pagos, quem esgota a cota usa a reserva de recargas.'}
          actions={plan.caps.canBuyPacks
            ? <Button size="sm" variant="secondary" onClick={onBuyPacks}>Comprar recarga</Button>
            : <Button size="sm" variant="secondary" onClick={onUpgrade}>Fazer upgrade</Button>}
        />
      ) : near.length > 0 && (
        <Alert
          color="gray"
          size="floating"
          title={`${formatNumber(near.length)} ${near.length === 1 ? 'usuário já usou' : 'usuários já usaram'} 80% da cota`}
          description="O admin recebe este aviso por e-mail e notificação. Cada usuário tem a própria cota, então os demais não são afetados."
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
            {quota === null ? 'cota sob medida' : `${formatNumber(quota)} créditos por usuário/mês`} ·{' '}
            {formatNumber(usage.seatsEnabled)} usuários habilitados
            {plan.pricePerSeat ? ` · ${formatBRL(monthly)}/mês` : ''} · renova em {formatDate(usage.renewsAt)}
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

      {/* Cota por usuário · KPIs + tabela */}
      <section className={styles.activity} aria-labelledby="sia-quota-title">
        <header className={styles.activityHead}>
          <div>
            <h3 id="sia-quota-title" className={styles.activityTitle}>Cota por usuário</h3>
            <p className={styles.activitySubtitle}>
              Cada usuário tem a própria cota do mês. Quem usa mais não consome os créditos dos colegas.
            </p>
          </div>
        </header>

        <div className={styles.activityKpis}>
          <div className={styles.activityKpi}>
            <span className={styles.activityKpiLabel}>Usuários habilitados</span>
            <strong className={styles.activityKpiValue}>{formatNumber(usage.seatsEnabled)}</strong>
            <span className={styles.activityKpiSub}>
              {plan.minSeats > usage.seatsEnabled ? `cobrados ${plan.minSeats} (mínimo)` : 'cobrados por usuário'}
            </span>
          </div>
          <div className={styles.activityKpi}>
            <span className={styles.activityKpiLabel}>Perto do limite</span>
            <strong className={styles.activityKpiValue}>{formatNumber(near.length)}</strong>
            <span className={styles.activityKpiSub}>usaram 80% ou mais da cota</span>
          </div>
          <div className={styles.activityKpi}>
            <span className={styles.activityKpiLabel}>Cota esgotada</span>
            <strong className={`${styles.activityKpiValue} ${exhausted.length > 0 ? styles.isWarning : ''}`}>{formatNumber(exhausted.length)}</strong>
            <span className={styles.activityKpiSub}>{packLeft > 0 ? `${formatNumber(onPack)} usando a reserva de recargas` : 'sem reserva disponível'}</span>
          </div>
          <div className={styles.activityKpi}>
            <span className={styles.activityKpiLabel}>Reserva de recargas</span>
            <strong className={`${styles.activityKpiValue} ${styles.isBrand}`}>{formatNumber(packLeft)}</strong>
            <span className={styles.activityKpiSub}>
              {plan.caps.canBuyPacks ? `créditos restantes de ${formatNumber(usage.packCredits)}` : 'disponível nos planos pagos'}
            </span>
          </div>
        </div>

        <Table<SiaUserUsage>
          rowKey="userName"
          data={visibleUsers}
          columns={[
            { key: 'user', header: 'Usuário', render: (u) => <strong className={styles.userName}>{u.userName}</strong> },
            {
              key: 'quota',
              header: 'Cota do mês',
              width: '40%',
              render: (u) => (
                <span className={styles.share}>
                  <ProgressBar size="sm" value={u.used} max={Math.max(1, u.quota)} label={`${u.used} de ${u.quota} créditos`} className={styles.shareBar} />
                  <span className={styles.shareValue}>{formatNumber(u.used)} de {formatNumber(u.quota)}</span>
                </span>
              ),
            },
            { key: 'pack', header: 'Da reserva', align: 'right', render: (u) => (u.fromPack > 0 ? `${formatNumber(u.fromPack)} créditos` : '0') },
            {
              key: 'status',
              header: 'Status',
              render: (u) => {
                if (u.quota > 0 && u.used >= u.quota) {
                  if (u.fromPack > 0) return <Badge size="sm" color="warning">Usando a reserva</Badge>;
                  return packLeft > 0
                    ? <Badge size="sm" color="warning">Cota completa</Badge>
                    : <Badge size="sm" color="error">Cota esgotada</Badge>;
                }
                if (u.quota > 0 && u.used / u.quota >= 0.8) return <Badge size="sm" color="warning">Perto do limite</Badge>;
                if (u.used === 0) return <Badge size="sm" color="gray">Sem uso</Badge>;
                return <Badge size="sm" color="success">Dentro da cota</Badge>;
              },
            },
          ]}
        />
        {users.length > 8 && (
          <div className={styles.moreRow}>
            <Button size="sm" variant="secondary" onClick={() => setShowAllUsers((v) => !v)}>
              {showAllUsers ? 'Ver menos' : `Ver todos os ${formatNumber(users.length)} usuários`}
            </Button>
          </div>
        )}
      </section>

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
                Quando a reserva de recargas acabar, a SIA compra uma recarga sozinha, até o teto do mês. O admin é avisado a cada recarga e ao bater o teto.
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
            <span className={styles.activityKpiSub}>somando cotas e reserva de recargas</span>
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
