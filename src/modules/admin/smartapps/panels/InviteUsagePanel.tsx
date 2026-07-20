import { ArrowUpRight } from 'lucide-react';
import { Button } from '@smartleader/ui';
import type { InviteTier, InviteUsage, PricingPlan } from '../data';
import { InvitePricingTiers } from './InvitePricingTiers';
import styles from './invitePricing.module.css';

const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const int = (n: number) => n.toLocaleString('pt-BR');

export interface InviteUsagePanelProps {
  readonly tiers: readonly InviteTier[];
  readonly usage: InviteUsage;
  readonly plans: readonly PricingPlan[];
  readonly activePlanId: string | null;
  /** Leva o cliente até os cards de plano pra escolher uma faixa maior. */
  readonly onUpgrade: () => void;
}

/** Aba Uso do Pesquisas · plano ativo + convites do mês, faixa aplicada e histórico. */
export function InviteUsagePanel({ tiers, usage, plans, activePlanId, onUpgrade }: InviteUsagePanelProps) {
  const tier = tiers.find((t) => t.id === usage.currentTierId);
  const maxInvites = Math.max(...usage.monthlyHistory.map((m) => m.invites), 1);

  const activeIndex = activePlanId ? plans.findIndex((p) => p.id === activePlanId) : -1;
  const activePlan = activeIndex >= 0 ? plans[activeIndex] : null;
  /* Há upgrade disponível se existe um plano acima do atual no catálogo. */
  const canUpgrade = activeIndex >= 0 && activeIndex < plans.length - 1;

  return (
    <div className={styles.panel}>
      {activePlan && (
        <div className={styles.planCard}>
          <div className={styles.planCardInfo}>
            <span className={styles.planCardEyebrow}>Seu plano</span>
            <div className={styles.planCardNameRow}>
              <span className={styles.planCardName}>{activePlan.name}</span>
              <span className={styles.planCardBadge}>Ativo</span>
            </div>
            <div className={styles.planCardPriceRow}>
              {activePlan.priceFrom && <span className={styles.planCardFrom}>a partir de</span>}
              <span className={styles.planCardPrice}>{activePlan.monthlyPrice}</span>
              <span className={styles.planCardSuffix}>/mês</span>
            </div>
            {activePlan.priceSecondary && (
              <span className={styles.planCardSecondary}>{activePlan.priceSecondary}</span>
            )}
          </div>
          {canUpgrade && (
            <div className={styles.planCardAction}>
              <Button variant="primary" size="sm" iconTrailing={<ArrowUpRight size={16} />} onClick={onUpgrade}>
                Fazer upgrade
              </Button>
            </div>
          )}
        </div>
      )}

      <div className={styles.kpis}>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Convites no mês</span>
          <span className={styles.kpiValue}>{int(usage.invitesThisMonth)}</span>
          <span className={styles.kpiHint}>{usage.monthLabel}</span>
        </div>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Faixa aplicada</span>
          <span className={styles.kpiValue}>{tier?.name ?? '—'}</span>
          <span className={styles.kpiHint}>
            {tier?.pricePerInvite != null ? `${brl(tier.pricePerInvite)} / convite` : 'valor fixo mensal'}
          </span>
        </div>
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>Cobrança projetada</span>
          <span className={styles.kpiValue}>{brl(usage.projectedAmount)}</span>
          <span className={styles.kpiHint}>fecha no fim do mês</span>
        </div>
      </div>

      <div className={styles.chartCard}>
        <span className={styles.chartTitle}>Convites por mês</span>
        <div className={styles.bars}>
          {usage.monthlyHistory.map((m, i) => {
            const isCurrent = i === usage.monthlyHistory.length - 1;
            return (
              <div key={m.month} className={styles.barCol} data-current={isCurrent ? 'true' : 'false'}>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{ height: `${Math.round((m.invites / maxInvites) * 100)}%` }}
                  />
                </div>
                <span className={styles.barValue}>{int(m.invites)}</span>
                <span className={styles.barMonth}>{m.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      <InvitePricingTiers tiers={tiers} currentTierId={usage.currentTierId} />
    </div>
  );
}
