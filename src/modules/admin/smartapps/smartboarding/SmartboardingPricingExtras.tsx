import {
  Archive,
  FileCheck2,
  ListChecks,
  PenLine,
  Route,
  ShieldCheck,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import PlanSimulator from '../sections/PlanSimulator';
import {
  SIMULATOR_RANGE,
  SMARTBOARDING_INCLUDED_GROUPS,
  SMARTBOARDING_PLANS,
  annualCost,
  findSmartboardingPlan,
  formatBRL,
  type SmartboardingIncludedIcon,
} from './plans';
import styles from './smartboardingPricingExtras.module.css';

const INCLUDED_ICONS: Record<SmartboardingIncludedIcon, LucideIcon> = {
  'document-collection': FileCheck2,
  'e-signature': PenLine,
  esocial: ShieldCheck,
  storage: Archive,
  checklist: ListChecks,
  tracks: Route,
  'follow-up': UserCheck,
};

interface SmartboardingPricingExtrasProps {
  /** Abre o fluxo de contratação do PricingSection para o plano. */
  onRequestPlan: (planId: string) => void;
}

/* Simulador em média mensal (contrato anual) · o anual assusta mais que ajuda. */
function monthlyCostFor(planId: string, admissions: number) {
  const plan = findSmartboardingPlan(planId);
  return plan ? annualCost(plan, admissions) / 12 : 0;
}

function unitCostFor(planId: string, admissions: number) {
  const plan = findSmartboardingPlan(planId);
  if (!plan || admissions <= 0) return null;
  return annualCost(plan, admissions) / admissions;
}

export default function SmartboardingPricingExtras({ onRequestPlan }: SmartboardingPricingExtrasProps) {
  return (
    <div className={styles.stack}>
      <p className={styles.footnote}>
        Valores mensais com contrato anual. Implantação grátis. Admissões extras contratadas por pacote após o consumo
        total da franquia anual. No Ilimitado, o teto é o equivalente a 100% do quadro ativo por ano.
      </p>

      <div className={styles.included}>
        <div className={styles.includedHead}>
          <h3 className={styles.includedTitle}>Tudo isso em qualquer plano</h3>
          <p className={styles.includedSubtitle}>
            Admissão e onboarding completos em todos os planos. O que muda é só o volume.
          </p>
        </div>
        <div className={styles.includedGroups}>
          {SMARTBOARDING_INCLUDED_GROUPS.map((group) => {
            const headingId = `sb-included-${group.id}`;
            return (
              <section
                key={group.id}
                className={styles.includedGroup}
                data-tone={group.id}
                aria-labelledby={headingId}
              >
                <h4 id={headingId} className={styles.includedGroupTitle}>
                  {group.title}
                </h4>
                <ul className={styles.includedList}>
                  {group.items.map((item) => {
                    const Icon = INCLUDED_ICONS[item.icon];
                    return (
                      <li key={item.label} className={styles.includedItem}>
                        <span className={styles.includedIcon} aria-hidden="true">
                          <Icon size={18} strokeWidth={1.75} />
                        </span>
                        <span className={styles.includedText}>
                          <span className={styles.includedLabel}>{item.label}</span>
                          <span className={styles.includedHint}>{item.hint}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      <PlanSimulator
        title="Qual plano é ideal para você?"
        subtitle="Informe o volume de contratações do ano e veja quanto fica por mês em cada plano, já com as admissões extras."
        question="Quantas admissões sua empresa faz por ano?"
        unitPlural="admissões"
        unitSingular="admissão"
        options={SMARTBOARDING_PLANS}
        cost={monthlyCostFor}
        costLabel="Custo mensal"
        unitCost={unitCostFor}
        formatMoney={formatBRL}
        min={SIMULATOR_RANGE.min}
        max={SIMULATOR_RANGE.max}
        step={SIMULATOR_RANGE.step}
        defaultValue={120}
        ctaLabel="Contratar este plano"
        onRequestOption={onRequestPlan}
      />
    </div>
  );
}
