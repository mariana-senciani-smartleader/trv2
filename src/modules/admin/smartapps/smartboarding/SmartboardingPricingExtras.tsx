import { Check } from 'lucide-react';
import PlanComparisonTable, { type ComparisonRow } from '../sections/PlanComparisonTable';
import PlanSimulator from '../sections/PlanSimulator';
import {
  SIMULATOR_RANGE,
  SMARTBOARDING_INCLUDED_FEATURES,
  SMARTBOARDING_PLANS,
  annualCost,
  findSmartboardingPlan,
  formatBRL,
} from './plans';
import styles from './smartboardingPricingExtras.module.css';

interface SmartboardingPricingExtrasProps {
  /** Abre o fluxo de contratação do PricingSection para o plano. */
  onRequestPlan: (planId: string) => void;
}

/* Todos os planos têm o módulo completo · a tabela compara só o que muda. */
const COMPARISON_ROWS: ComparisonRow[] = [
  { label: 'Valor mensal', values: SMARTBOARDING_PLANS.map((p) => formatBRL(p.monthly)) },
  {
    label: 'Admissões incluídas por ano',
    values: SMARTBOARDING_PLANS.map((p) => (p.franchise === null ? 'Ilimitadas*' : p.franchise.toLocaleString('pt-BR'))),
  },
  {
    label: 'Valor por admissão extra',
    values: SMARTBOARDING_PLANS.map((p) => (p.overage === null ? 'Não se aplica' : formatBRL(p.overage))),
  },
  { label: 'Admissão e onboarding completos', values: SMARTBOARDING_PLANS.map(() => true) },
  { label: 'Implantação', values: SMARTBOARDING_PLANS.map(() => 'Grátis') },
];

const COMPARISON_COLUMNS = SMARTBOARDING_PLANS.map((p) => ({ id: p.id, label: p.name, highlighted: p.recommended }));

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
        total da franquia anual. Plano Ilimitado sujeito à política de uso justo.
      </p>

      <div className={styles.block}>
        <div className={styles.blockHead}>
          <h3 className={styles.blockTitle}>Compare os planos</h3>
          <p className={styles.blockSubtitle}>Todos com o módulo completo · o que muda é o volume de admissões.</p>
        </div>
        <PlanComparisonTable
          caption="Comparativo dos planos SmartBoarding"
          columns={COMPARISON_COLUMNS}
          rows={COMPARISON_ROWS}
        />
        <p className={styles.tableNote}>
          * Política de uso justo: até o equivalente a 100% do quadro ativo por ano, para os CNPJs do próprio cliente.
        </p>

        <div className={styles.included}>
          <span className={styles.includedTitle}>Incluso em todos os planos</span>
          <ul className={styles.includedList}>
            {SMARTBOARDING_INCLUDED_FEATURES.map((feature) => (
              <li key={feature} className={styles.includedItem}>
                <span className={styles.includedIcon} aria-hidden="true">
                  <Check size={12} strokeWidth={2.75} />
                </span>
                {feature}
              </li>
            ))}
          </ul>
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
