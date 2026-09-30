import { useState } from 'react';
import { AlertTriangle, ArrowUpRight, CalendarRange, Clock, Plus, TrendingUp, UserRoundPlus } from 'lucide-react';
import { BarChart, Icon } from '@smartleader/ui';
import type { AdmissionUsageData, CapPackage } from '../data';
import type { SmartboardingPlan } from '../smartboarding/plans';
import { EXTRA_PACKAGE_MODAL_COPY } from '../smartboarding/plans';
import CapContractModal from './CapContractModal';
import sharedStyles from './usagePanel.module.css';
import styles from './admissionUsagePanel.module.css';

interface AdmissionUsagePanelProps {
  plan: SmartboardingPlan;
  usage: AdmissionUsageData;
  packages: CapPackage[];
  onPackageContracted: (packageId: string) => void;
  onUpgrade: () => void;
  onOpenModule: () => void;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function formatNumber(n: number) {
  return n.toLocaleString('pt-BR');
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function AdmissionUsagePanel({
  plan,
  usage,
  packages,
  onPackageContracted,
  onUpgrade,
  onOpenModule,
}: AdmissionUsagePanelProps) {
  const [packageModalOpen, setPackageModalOpen] = useState(false);
  const [now] = useState(() => Date.now());

  const isUnlimited = plan.franchise === null;
  /* Ilimitado mede contra o limite de uso justo (100% do quadro ativo/ano). */
  const totalAllowed = isUnlimited ? usage.activeHeadcount : (plan.franchise ?? 0) + usage.extraAdmissions;
  const remaining = Math.max(0, totalAllowed - usage.used);
  const usagePercent = totalAllowed > 0 ? (usage.used / totalAllowed) * 100 : 0;
  const showAlert = usagePercent >= 85;
  const daysLeft = Math.max(0, Math.ceil((new Date(usage.cycleEnd).getTime() - now) / DAY_MS));

  const progressColor =
    usagePercent >= 90 ? 'var(--sl-error-500)'
    : usagePercent >= 70 ? 'var(--sl-warning-500)'
    : 'var(--sl-success-500)';

  return (
    <>
      <div className={sharedStyles.panel}>
        {showAlert && (
          <div className={sharedStyles.alertBanner}>
            <div className={sharedStyles.alertIcon}>
              <AlertTriangle size={20} strokeWidth={2} />
            </div>
            <div className={sharedStyles.alertBody}>
              <strong className={sharedStyles.alertTitle}>
                {isUnlimited ? 'Perto do limite de uso justo' : 'Franquia anual quase no fim'}
              </strong>
              <p className={sharedStyles.alertText}>
                {isUnlimited
                  ? `Você concluiu ${formatNumber(usage.used)} admissões, ${Math.round(usagePercent)}% do quadro ativo (${formatNumber(usage.activeHeadcount)} pessoas). Acima disso, nosso time entra em contato para ajustar o contrato.`
                  : `Você usou ${Math.round(usagePercent)}% da franquia (${formatNumber(usage.used)} de ${formatNumber(totalAllowed)} admissões) e faltam ${daysLeft} dias para o ciclo renovar. Contrate admissões extras para não travar nenhuma contratação.`}
              </p>
            </div>
            {!isUnlimited && (
              <button type="button" className={sharedStyles.alertCta} onClick={() => setPackageModalOpen(true)}>
                <Plus size={16} /> Contratar admissões extras
              </button>
            )}
          </div>
        )}

        {/* Plano ativo + ciclo da franquia */}
        <div className={styles.planCard}>
          <div className={styles.planIcon}>
            <CalendarRange size={20} strokeWidth={2} />
          </div>
          <div className={styles.planText}>
            <span className={styles.planName}>Plano {plan.name}</span>
            <span className={styles.planMeta}>
              Ciclo de {formatDate(usage.cycleStart)} a {formatDate(usage.cycleEnd)} · {daysLeft} dias para renovar
              {isUnlimited ? ' · admissões ilimitadas (uso justo)' : ` · ${formatNumber(plan.franchise ?? 0)} admissões por ano`}
            </span>
          </div>
          <div className={styles.planActions}>
            <button type="button" className={styles.actionSecondary} onClick={onOpenModule}>
              <Icon name="heart-hand" variant="duo" size={16} /> Abrir Onboarding
            </button>
            {plan.id !== 'ilimitado' && (
              <button type="button" className={styles.actionSecondary} onClick={onUpgrade}>
                <ArrowUpRight size={16} strokeWidth={2} /> Fazer upgrade
              </button>
            )}
            {!isUnlimited && (
              <button type="button" className={styles.actionPrimary} onClick={() => setPackageModalOpen(true)}>
                <Plus size={16} strokeWidth={2.25} /> Admissões extras
              </button>
            )}
          </div>
        </div>

        <div className={sharedStyles.kpiRow}>
          <div className={sharedStyles.kpiCard}>
            <div className={sharedStyles.kpiIconWrap}>
              <UserRoundPlus size={16} strokeWidth={2} />
            </div>
            <span className={sharedStyles.kpiLabel}>Admissões no ciclo</span>
            <span className={sharedStyles.kpiValue}>{formatNumber(usage.used)}</span>
            <span className={sharedStyles.kpiSubtle}>
              {isUnlimited ? 'sem franquia para controlar' : `${formatNumber(remaining)} restantes`}
            </span>
          </div>

          <div className={sharedStyles.kpiCard}>
            <div className={sharedStyles.kpiIconWrap}>
              <Clock size={16} strokeWidth={2} />
            </div>
            <span className={sharedStyles.kpiLabel}>Em andamento</span>
            <span className={sharedStyles.kpiValue}>{formatNumber(usage.inProgress)}</span>
            <span className={sharedStyles.kpiSubtle}>
              contam na franquia ao concluir
            </span>
          </div>

          <div className={`${sharedStyles.kpiCard} ${sharedStyles.kpiCardWide}`}>
            <div className={sharedStyles.kpiIconWrap}>
              <TrendingUp size={16} strokeWidth={2} />
            </div>
            <div className={sharedStyles.progressHead}>
              <span className={sharedStyles.kpiLabel}>
                {isUnlimited ? 'Uso justo (quadro ativo)' : 'Consumo da franquia anual'}
              </span>
              <span className={sharedStyles.progressPct}>{Math.round(usagePercent)}%</span>
            </div>
            <div className={sharedStyles.progressTrack}>
              <div
                className={sharedStyles.progressFill}
                style={{ width: `${Math.min(100, usagePercent)}%`, backgroundColor: progressColor }}
              />
            </div>
            <div className={sharedStyles.progressMeta}>
              <span>
                {isUnlimited
                  ? `${formatNumber(usage.activeHeadcount)} pessoas no quadro ativo`
                  : `${formatNumber(plan.franchise ?? 0)} incluídas no plano`}
              </span>
              {usage.extraAdmissions > 0 && (
                <span className={sharedStyles.capChip}>+{formatNumber(usage.extraAdmissions)} extras</span>
              )}
            </div>
          </div>
        </div>

        <section className={sharedStyles.chartCard}>
          <header className={sharedStyles.chartHeader}>
            <div className={sharedStyles.chartHeadText}>
              <h3 className={sharedStyles.chartTitle}>Admissões concluídas</h3>
              <p className={sharedStyles.chartSubtitle}>Volume mensal no ciclo atual · a franquia é anual, use no ritmo das suas contratações</p>
            </div>
          </header>
          <div className={sharedStyles.chartBody}>
            <BarChart
              series={[{ name: 'Admissões', data: usage.monthlyHistory.map((m) => m.admissions) }]}
              xLabels={usage.monthlyHistory.map((m) => m.month)}
              height={200}
              formatTooltipValue={formatNumber}
              ariaLabel="Admissões concluídas por mês no ciclo atual"
            />
          </div>
        </section>
      </div>

      <CapContractModal
        open={packageModalOpen}
        packages={packages}
        onClose={() => setPackageModalOpen(false)}
        onContracted={onPackageContracted}
        {...EXTRA_PACKAGE_MODAL_COPY}
      />
    </>
  );
}
