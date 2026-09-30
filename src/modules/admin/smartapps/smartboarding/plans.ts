import type { CapPackage, PricingPlan } from '../data';

/* ===================================================================
   SmartBoarding · fonte única de preços e regras dos planos.
   Reajuste de preço, franquia ou excedente = editar só este arquivo ·
   cards, tabela comparativa, simulador e pacotes extras derivam daqui.
   =================================================================== */

export type SmartboardingPlanId = 'starter' | 'essencial' | 'profissional' | 'ilimitado';

/* Todos os planos têm o módulo completo · o que muda é só o volume
   (franquia anual) e o valor da admissão extra. */
export interface SmartboardingPlan {
  id: SmartboardingPlanId;
  name: string;
  /** Valor mensal (contrato anual, pagamento mensal). */
  monthly: number;
  /** Valor anual (12 × mensal). */
  annual: number;
  /** Admissões incluídas por ano · null = ilimitado (uso justo). */
  franchise: number | null;
  /** Valor por admissão extra · null = sem excedente (Ilimitado). */
  overage: number | null;
  badge?: string;
  recommended?: boolean;
  tagline: string;
  /** Destaques próprios do plano, além do módulo completo. */
  highlights?: string[];
}

export const SMARTBOARDING_PLANS: SmartboardingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    monthly: 249.9,
    annual: 2998.8,
    franchise: 60,
    overage: 69.9,
    badge: 'Para começar',
    tagline: 'Para quem contrata em ritmo moderado e quer admitir sem papel desde já.',
  },
  {
    id: 'essencial',
    name: 'Essencial',
    monthly: 1290,
    annual: 15480,
    franchise: 240,
    overage: 54.9,
    tagline: 'Para times que contratam todo mês e precisam de volume com previsibilidade.',
  },
  {
    id: 'profissional',
    name: 'Profissional',
    monthly: 2290,
    annual: 27480,
    franchise: 600,
    overage: 44.9,
    badge: 'Mais escolhido',
    recommended: true,
    tagline: 'Volume alto de contratações com o menor custo por admissão extra.',
    highlights: ['Menor valor por admissão extra'],
  },
  {
    id: 'ilimitado',
    name: 'Ilimitado',
    monthly: 4890,
    annual: 58680,
    franchise: null,
    overage: null,
    badge: 'Para alto volume',
    tagline: 'Admita sem se preocupar com franquia, dentro da política de uso justo.',
    highlights: ['Sem franquia para controlar'],
  },
];

/** Linhas comuns a todos os cards. */
export const SMARTBOARDING_ALL_INCLUDED_LABEL = 'Admissão e onboarding completos';
export const SMARTBOARDING_SETUP_LABEL = 'Implantação grátis';

/** O módulo completo · incluso em todos os planos. */
export const SMARTBOARDING_INCLUDED_FEATURES = [
  'Coleta digital de documentos',
  'Assinatura eletrônica',
  'Qualificação cadastral eSocial',
  'Armazenamento de documentos',
  'Checklist de onboarding',
  'Trilhas de onboarding',
  'Acompanhamento do novo colaborador',
];

/** Copy do modal de admissões extras (aba Uso e aba Cobrança). */
export const EXTRA_PACKAGE_MODAL_COPY = {
  title: 'Contratar admissões extras',
  subtitle: 'Adicione admissões ao ciclo atual sem trocar de plano. O pacote entra na hora, pelo valor de excedente do seu plano, e aparece na próxima fatura.',
  unitLabel: 'admissões adicionais',
  confirmLabel: 'Contratar pacote',
};

/** Faixa do simulador · admissões por ano. */
export const SIMULATOR_RANGE = { min: 0, max: 3000, step: 10 } as const;

/** Quantidades dos pacotes de admissões extras (preço = qtd × excedente do plano). */
const EXTRA_PACKAGE_SIZES = [10, 25, 50, 100] as const;

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function findSmartboardingPlan(id: string | null): SmartboardingPlan | undefined {
  return SMARTBOARDING_PLANS.find((p) => p.id === id);
}

/** Custo anual para um volume de admissões · extras pelo valor de excedente do plano. */
export function annualCost(plan: SmartboardingPlan, admissions: number): number {
  if (plan.franchise === null || plan.overage === null) return plan.annual;
  return plan.annual + Math.max(0, admissions - plan.franchise) * plan.overage;
}

/** Plano de menor custo anual para o volume · empate fica com o de maior franquia. */
export function cheapestPlan(admissions: number): SmartboardingPlan {
  return SMARTBOARDING_PLANS.reduce((best, plan) =>
    annualCost(plan, admissions) <= annualCost(best, admissions) ? plan : best,
  );
}

/** Deriva os cards do `PricingSection` a partir da config numérica. */
export function toPricingPlans(): PricingPlan[] {
  return SMARTBOARDING_PLANS.map((plan) => {
    const franchiseLine = plan.franchise === null
      ? 'Admissões ilimitadas (uso justo)'
      : `${plan.franchise.toLocaleString('pt-BR')} admissões por ano`;
    const overageLines = plan.overage === null ? [] : [`Admissão extra: ${formatBRL(plan.overage)}`];
    return {
      id: plan.id,
      name: plan.name,
      monthlyPrice: formatBRL(plan.monthly),
      priceSecondary: `${formatBRL(plan.annual)} por ano`,
      recommended: plan.recommended,
      featured: plan.recommended,
      badge: plan.badge,
      ctaLabel: 'Contratar',
      ctaVariant: plan.recommended ? 'primary' : 'outline',
      tagline: plan.tagline,
      features: [
        franchiseLine,
        ...overageLines,
        SMARTBOARDING_ALL_INCLUDED_LABEL,
        ...(plan.highlights ?? []),
        SMARTBOARDING_SETUP_LABEL,
      ],
    };
  });
}

/** Pacotes de admissões extras do plano ativo · Ilimitado não tem pacote. */
export function extraAdmissionPackages(plan: SmartboardingPlan | undefined): CapPackage[] {
  const overage = plan?.overage;
  if (!plan || overage == null) return [];
  return EXTRA_PACKAGE_SIZES.map((size) => ({
    id: `sb-extra-${size}`,
    name: `+${size} admissões`,
    additionalCalls: size,
    price: Math.round(size * overage * 100) / 100,
    tagline: `${formatBRL(overage)} por admissão · valor de excedente do ${plan.name}`,
  }));
}
