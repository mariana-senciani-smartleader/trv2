import { useState } from 'react';
import { ArrowUpRight, CalendarRange, Plus, Search, Trash2, UserPlus } from 'lucide-react';
import {
  Alert,
  Badge,
  BarChart,
  Button,
  Checkbox,
  HelpIcon,
  Input,
  Pagination,
  ProgressBar,
  SegmentedControl,
  Select,
  SemicircleGauge,
  StackedProgressBar,
  Table,
} from '@smartleader/ui';
import type { SiaCreditPlan, SiaDistributionMode, SiaLedgerEntry, SiaUsageData, SiaUserUsage } from '../data';
import { formatBRL, formatNumber } from '../format';
import { SIA_ACTIONS, SIA_ALERT_THRESHOLDS, SIA_CREDIT_PACKS, nextSiaStep, siaMonthlyCredits, siaUsagePrice, upgradeSuggestion } from '../sia/plans';
import { SIA_COMPANY_PEOPLE, SIA_MOCK_TODAY } from '../sia/mock';
import PeoplePickerModal from './PeoplePickerModal';
import { useMediaQuery } from '../useMediaQuery';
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
  /** Abre a contratação do Pro com a faixa pré-selecionada. */
  onChooseCredits: (credits: number) => void;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const PAGE_SIZE = 10;
const DISTRIBUTION_OPTIONS: { value: SiaDistributionMode; label: string }[] = [
  { value: 'auto', label: 'Piloto automático' },
  { value: 'per-user', label: 'Controle por usuário' },
];

function formatDate(iso: string, withYear = false) {
  return new Date(iso).toLocaleDateString('pt-BR', withYear ? { day: '2-digit', month: '2-digit', year: 'numeric' } : { day: '2-digit', month: '2-digit' });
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

export default function SiaUsagePanel({ plan, usage, ledger, onUsageChange, onBuyPacks, onChooseCredits }: SiaUsagePanelProps) {
  const [period, setPeriod] = useState<ActivityPeriod>('cycle');
  const narrow = useMediaQuery('(max-width: 640px)');
  const [userPage, setUserPage] = useState(1);
  const [userQuery, setUserQuery] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [now] = useState(() => new Date(SIA_MOCK_TODAY).getTime());

  /* Saldo da empresa · plano do mês + recargas. */
  const total = usage.planCredits + usage.packCredits;
  const used = usage.usedFromPlan + usage.usedFromPack;
  const remaining = Math.max(0, total - used);
  const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0;
  const reached = SIA_ALERT_THRESHOLDS.filter((t) => pct >= t);
  const highest = reached[reached.length - 1];
  const suggestion = upgradeSuggestion(plan, usage);
  const annual = usage.period === 'annual';
  const monthly = siaUsagePrice(plan, usage);
  const renewal = formatDate(usage.renewsAt, annual);
  const isFree = plan.monthlyPrice === 0;
  const nextStep = nextSiaStep(siaMonthlyCredits(usage));

  /* Previsão de fim de saldo · média diária do ciclo. */
  const elapsedDays = Math.max(1, Math.round((now - new Date(usage.cycleStart).getTime()) / DAY_MS));
  const perDay = used / elapsedDays;
  const daysLeft = perDay > 0 ? remaining / perDay : Infinity;
  const endsAt = Number.isFinite(daysLeft) ? new Date(now + daysLeft * DAY_MS) : null;
  const renewsAt = new Date(usage.renewsAt);
  const lastsUntilRenewal = !endsAt || endsAt >= renewsAt;

  /* Distribuição · piloto automático (todos usam o saldo) ou controle por usuário. */
  /* Controle por usuário é do Pro · o Básico fica sempre no piloto automático. */
  const canControl = plan.caps.canBuyPacks;
  const mode = canControl ? usage.distribution.mode : 'auto';
  const users = [...usage.perUser].sort((a, b) => b.used - a.used);
  const q = userQuery.trim().toLowerCase();
  const filteredUsers = q ? users.filter((u) => u.userName.toLowerCase().includes(q)) : users;
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(userPage, totalPages);
  const visibleUsers = filteredUsers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const limitOf = (u: SiaUserUsage) => Math.min(u.limit ?? usage.distribution.defaultLimit, total);
  const enabledUsers = usage.perUser.filter((u) => u.enabled);
  const limitsTotal = enabledUsers.reduce((sum, u) => sum + limitOf(u), 0);
  const atLimit = enabledUsers.filter((u) => u.used >= limitOf(u)).length;

  /* Limite por pessoa nunca passa do saldo do ciclo (plano + recarga) · ninguém gasta o que a empresa não tem. */
  const clampLimit = (raw: string) => Math.min(total, Math.max(0, Math.floor(Number(raw) || 0)));

  /* Adicionar pessoas · entram habilitadas, sem uso e com o limite padrão. */
  function addUsers(names: string[]) {
    onUsageChange({
      ...usage,
      perUser: [...usage.perUser, ...names.map((userName) => ({ userName, used: 0, enabled: true, limit: null }))],
    });
  }

  /* Remover tira a pessoa da SIA · o que ela já usou no ciclo continua no saldo. */
  function removeUser(userName: string) {
    onUsageChange({ ...usage, perUser: usage.perUser.filter((u) => u.userName !== userName) });
  }

  function updateUser(userName: string, patch: Partial<SiaUserUsage>) {
    onUsageChange({ ...usage, perUser: usage.perUser.map((u) => (u.userName === userName ? { ...u, ...patch } : u)) });
  }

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
          title={isFree ? 'A empresa já usa mais que o Básico' : `A faixa de ${formatNumber(suggestion.step.credits)} créditos vale mais a pena`}
          description={isFree
            ? `O saldo do Básico acabou nos últimos 2 meses. No Pro, ${formatNumber(suggestion.step.credits)} créditos por mês saem por ${formatBRL(suggestion.step.price)}, com todos os recursos de IA da SIA.`
            : suggestion.reason === 'spend'
              ? `As recargas deste mês já passam da diferença para ${formatNumber(suggestion.step.credits)} créditos por mês (${formatBRL(suggestion.step.price)}), que sai a ${formatBRL(suggestion.step.perCredit)} por crédito.`
              : `O saldo do plano acabou nos últimos 2 meses. Com ${formatNumber(suggestion.step.credits)} créditos por mês (${formatBRL(suggestion.step.price)}), o crédito sai a ${formatBRL(suggestion.step.perCredit)}.`}
          actions={<Button size="sm" variant="primary" onClick={() => onChooseCredits(suggestion.step.credits)}>Ver {formatNumber(suggestion.step.credits)} créditos</Button>}
        />
      )}

      {highest !== undefined && (
        <Alert
          color={highest === 100 ? 'error' : highest === 80 ? 'warning' : 'gray'}
          size="floating"
          title={highest === 100 ? 'Saldo de créditos esgotado' : `Sua empresa já usou ${Math.floor(pct)}% do saldo`}
          description={highest === 100
            ? (plan.caps.canBuyPacks
              ? 'As ações da SIA ficam bloqueadas até uma recarga, a troca de faixa ou a renovação do plano.'
              : 'As ações da SIA ficam bloqueadas até a renovação. No Pro, você escolhe quantos créditos usar.')
            : `Restam ${formatNumber(remaining)} créditos até ${renewal}. O admin recebe este aviso por e-mail e notificação.`}
          actions={plan.caps.canBuyPacks
            ? <Button size="sm" variant="secondary" onClick={onBuyPacks}>Comprar recarga</Button>
            : <Button size="sm" variant="secondary" onClick={() => onChooseCredits(suggestion?.step.credits ?? nextStep?.credits ?? usage.planCredits)}>Conhecer o Pro</Button>}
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
            {annual
              ? `${formatNumber(usage.planCredits)} créditos no ano para a empresa, para usar como quiser`
              : `${formatNumber(usage.planCredits)} créditos por mês para a empresa`}
            {monthly ? ` · ${formatBRL(monthly)}/mês${annual ? ' (anual)' : ''}` : ''} · renova em {renewal}
          </span>
        </div>
        <div className={styles.planActions}>
          {!plan.contact && (
            <Button
              variant="secondary"
              iconLeading={<ArrowUpRight size={16} strokeWidth={2} />}
              onClick={() => onChooseCredits(suggestion?.step.credits ?? nextStep?.credits ?? usage.planCredits)}
            >
              {isFree ? 'Conhecer o Pro' : 'Mudar quantidade'}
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
          <span className={sharedStyles.kpiLabel}>{annual ? 'Saldo da empresa no ano' : 'Saldo da empresa no mês'}</span>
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
            {lastsUntilRenewal || !endsAt
              ? `No ritmo atual, o saldo dura até a renovação em ${renewal}.`
              : `No ritmo atual, o saldo acaba por volta de ${formatDate(endsAt.toISOString(), annual)}, ${Math.ceil((renewsAt.getTime() - endsAt.getTime()) / DAY_MS)} dias antes da renovação.`}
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

      {/* Distribuição dos créditos · piloto automático ou controle por usuário */}
      <section className={styles.activity} aria-labelledby="sia-distribution-title">
        <header className={styles.activityHead}>
          <div>
            <h3 id="sia-distribution-title" className={styles.activityTitle}>Distribuição dos créditos</h3>
            <p className={styles.activitySubtitle}>
              {mode === 'per-user'
                ? `Controle por usuário: só quem está habilitado usa a SIA, até o limite ${annual ? 'do ano' : 'do mês'} de cada pessoa.`
                : canControl
                  ? 'Piloto automático: todos os usuários usam o saldo da empresa, sem limite individual.'
                  : 'Piloto automático: todos os usuários usam o saldo da empresa. No Pro, você também pode escolher quem usa e limitar cada pessoa.'}
            </p>
          </div>
          {canControl && (
            <SegmentedControl<SiaDistributionMode>
              ariaLabel="Modo de distribuição dos créditos"
              value={mode}
              onChange={(next) => onUsageChange({ ...usage, distribution: { ...usage.distribution, mode: next } })}
              options={DISTRIBUTION_OPTIONS}
            />
          )}
        </header>

        {mode === 'per-user' && (
          <div className={styles.distributionControls}>
            <Input
              id="sia-default-limit"
              type="number"
              inputMode="numeric"
              min={0}
              max={total}
              label={annual ? 'Limite padrão por pessoa (créditos no ano)' : 'Limite padrão por pessoa (créditos por mês)'}
              hint={`Vale para quem não tem um limite próprio · máximo de ${formatNumber(total)}, o saldo do ${annual ? 'ano' : 'mês'}`}
              value={String(Math.min(usage.distribution.defaultLimit, total))}
              onChange={(e) => onUsageChange({
                ...usage,
                distribution: { ...usage.distribution, defaultLimit: clampLimit(e.target.value) },
              })}
            />
            <dl className={styles.distributionFacts}>
              <div><dt>Habilitados</dt><dd>{formatNumber(enabledUsers.length)} de {formatNumber(usage.perUser.length)}</dd></div>
              <div><dt>No limite</dt><dd>{formatNumber(atLimit)}</dd></div>
              <div><dt>Soma dos limites</dt><dd>{formatNumber(limitsTotal)} de {formatNumber(total)} créditos</dd></div>
            </dl>
            {limitsTotal > total && (
              <p className={styles.distributionNote}>
                A soma dos limites passa do saldo. Tudo bem: os limites são um teto por pessoa e o saldo da empresa continua valendo para todos.
              </p>
            )}
          </div>
        )}

        <div className={styles.usersToolbar}>
          <Input
            size="sm"
            type="search"
            aria-label="Buscar usuário"
            placeholder="Buscar usuário"
            iconLeading={<Search size={16} strokeWidth={2} />}
            value={userQuery}
            onChange={(e) => { setUserQuery(e.target.value); setUserPage(1); }}
            className={styles.usersSearch}
          />
          {mode === 'per-user' && (
            <Button size="sm" variant="secondary" iconLeading={<UserPlus size={16} strokeWidth={2} />} onClick={() => setPickerOpen(true)}>
              Adicionar pessoas
            </Button>
          )}
        </div>

        <Table<SiaUserUsage>
          rowKey="userName"
          data={visibleUsers}
          columns={mode === 'auto'
            ? [
                { key: 'user', header: 'Usuário', render: (u) => <strong className={styles.userName}>{u.userName}</strong> },
                {
                  key: 'share',
                  header: 'Parte do consumo',
                  width: '45%',
                  render: (u) => (
                    <span className={styles.share}>
                      <ProgressBar size="sm" value={u.used} max={Math.max(1, used)} label={`${u.used} de ${used} créditos`} className={styles.shareBar} />
                      <span className={styles.shareValue}>{share(u.used, used)}%</span>
                    </span>
                  ),
                },
                { key: 'used', header: 'Créditos usados', align: 'right', render: (u) => formatNumber(u.used) },
              ]
            : [
                { key: 'user', header: 'Usuário', render: (u) => <strong className={styles.userName}>{u.userName}</strong> },
                {
                  key: 'enabled',
                  header: 'Pode usar',
                  render: (u) => (
                    <Checkbox
                      checked={u.enabled}
                      aria-label={`${u.userName} pode usar a SIA`}
                      onChange={(enabled) => updateUser(u.userName, { enabled })}
                    />
                  ),
                },
                {
                  key: 'limit',
                  header: annual ? 'Limite do ano' : 'Limite do mês',
                  render: (u) => (
                    <Input
                      size="sm"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={total}
                      aria-label={`Limite de ${u.userName}`}
                      placeholder={String(Math.min(usage.distribution.defaultLimit, total))}
                      disabled={!u.enabled}
                      value={u.limit === null ? '' : String(u.limit)}
                      onChange={(e) => updateUser(u.userName, {
                        limit: e.target.value === '' ? null : clampLimit(e.target.value),
                      })}
                      className={styles.limitInput}
                    />
                  ),
                },
                {
                  key: 'used',
                  header: 'Usado',
                  width: '30%',
                  render: (u) => (
                    <span className={styles.share}>
                      <ProgressBar size="sm" value={Math.min(u.used, limitOf(u))} max={Math.max(1, limitOf(u))} label={`${u.used} de ${limitOf(u)} créditos`} className={styles.shareBar} />
                      <span className={styles.shareValue}>{formatNumber(u.used)} de {formatNumber(limitOf(u))}</span>
                    </span>
                  ),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (u) => {
                    if (!u.enabled) return <Badge size="sm" color="gray">Sem acesso</Badge>;
                    if (u.used >= limitOf(u)) return <Badge size="sm" color="error">No limite</Badge>;
                    if (u.used / Math.max(1, limitOf(u)) >= 0.8) return <Badge size="sm" color="warning">Perto do limite</Badge>;
                    return <Badge size="sm" color="success">Dentro do limite</Badge>;
                  },
                },
                {
                  key: 'remove',
                  header: '',
                  align: 'right',
                  render: (u) => (
                    <Button
                      size="sm"
                      variant="tertiary"
                      iconOnly
                      aria-label={`Remover ${u.userName} da SIA`}
                      iconLeading={<Trash2 size={16} strokeWidth={2} />}
                      onClick={() => removeUser(u.userName)}
                    />
                  ),
                },
              ]}
        />
        {filteredUsers.length === 0 && (
          <p className={styles.distributionNote}>Nenhum usuário encontrado com "{userQuery}".</p>
        )}
        {totalPages > 1 && (
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setUserPage}
            variant={narrow ? 'mobile' : 'aligned-right'}
            resultsLabel={`${(currentPage - 1) * PAGE_SIZE + 1}-${Math.min(currentPage * PAGE_SIZE, filteredUsers.length)} de ${formatNumber(filteredUsers.length)} usuários`}
          />
        )}
        <PeoplePickerModal
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          people={SIA_COMPANY_PEOPLE}
          excludedIds={usage.perUser.map((u) => u.userName)}
          onConfirm={addUsers}
          title="Adicionar pessoas à SIA"
          subtitle="Quem você adicionar entra habilitado, com o limite padrão por pessoa."
        />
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
            A recarga automática (Auto-CAP) está disponível no Pro.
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
            <span className={styles.activityKpiSub}>desde {formatDate(usage.cycleStart, annual)}</span>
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
              <p className={styles.activityBlockSub}>{period === 'cycle' ? (annual ? 'Por dia, no mês atual' : 'Por dia, no ciclo atual') : `Por mês, nos últimos ${period === '6m' ? 6 : 12} meses`}</p>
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
