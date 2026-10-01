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
  /** Admissões incluídas por ano · null = ilimitado (teto de 100% do quadro ativo/ano). */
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
    tagline: 'Admita sem se preocupar com franquia, até o equivalente a 100% do seu quadro ativo por ano.',
    highlights: ['Sem franquia para controlar'],
  },
];

/** Linhas comuns a todos os cards. */
export const SMARTBOARDING_ALL_INCLUDED_LABEL = 'Admissão e onboarding completos';
export const SMARTBOARDING_SETUP_LABEL = 'Implantação grátis';

export type SmartboardingIncludedIcon =
  | 'document-collection'
  | 'e-signature'
  | 'esocial'
  | 'storage'
  | 'checklist'
  | 'tracks'
  | 'follow-up';

export interface SmartboardingIncludedItem {
  label: string;
  hint: string;
  icon: SmartboardingIncludedIcon;
}

export interface SmartboardingIncludedGroup {
  id: 'admission' | 'onboarding';
  title: string;
  items: SmartboardingIncludedItem[];
}

/** O módulo completo · incluso em todos os planos, agrupado pelas 2 fases do produto. */
export const SMARTBOARDING_INCLUDED_GROUPS: SmartboardingIncludedGroup[] = [
  {
    id: 'admission',
    title: 'Admissão digital',
    items: [
      { label: 'Coleta digital de documentos', hint: 'O candidato envia tudo pelo celular.', icon: 'document-collection' },
      { label: 'Assinatura eletrônica', hint: 'Contratos assinados com validade jurídica.', icon: 'e-signature' },
      { label: 'Qualificação cadastral eSocial', hint: 'Dados conferidos antes do envio.', icon: 'esocial' },
      { label: 'Armazenamento de documentos', hint: 'Tudo organizado e seguro em um só lugar.', icon: 'storage' },
    ],
  },
  {
    id: 'onboarding',
    title: 'Onboarding',
    items: [
      { label: 'Checklist de onboarding', hint: 'Tarefas de RH, gestor e colaborador num só lugar.', icon: 'checklist' },
      { label: 'Trilhas de onboarding', hint: 'Jornada guiada para os primeiros dias.', icon: 'tracks' },
      { label: 'Acompanhamento do novo colaborador', hint: 'Veja o progresso de cada pessoa.', icon: 'follow-up' },
    ],
  },
];

/** Condições de contratação · abertas pelo link do aceite no modal de contratação.
    Mesmas regras da FAQ · editar aqui e lá juntos. */
export const SMARTBOARDING_CONTRACT_TERMS = {
  title: 'Condições de contratação',
  items: [
    'Contrato anual com pagamento mensal e renovação automática. O preço é revisado anualmente.',
    'A franquia de admissões é anual e de uso livre. O saldo não utilizado é zerado ao fim de cada ciclo de 12 meses.',
    'Consumida a franquia, admissões extras são contratadas por pacote, pelo valor de excedente do plano.',
    'Plano Ilimitado: admissões sem franquia até o equivalente a 100% do quadro ativo por ano, para os CNPJs do próprio cliente. Não inclui admissões feitas para terceiros.',
    'Cancelamento antes de 12 meses: as admissões utilizadas acima da proporção do período pago são cobradas pelo valor de excedente do plano.',
  ],
  /** Checkbox · "Li e concordo com as" + link que abre as condições. */
  acceptLead: 'Li e concordo com as',
  linkLabel: 'condições de contratação',
};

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
      ? 'Admissões ilimitadas (até 100% do quadro ativo/ano)'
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
