import type {
  CapPackage,
  PricingPlan,
  SiaBillingPeriod,
  SiaCreditPack,
  SiaCreditPlan,
  SiaPlanId,
  SiaUsageData,
} from '../data';
import { formatBRL, formatNumber } from '../format';

/* ===================================================================
   SIA · fonte única de planos, recargas, catálogo de ações e regras.
   Estudo: .nutshell/product/sia-pricing-research.md (+ sia-ai-catalog.md
   e .nutshell/modules/sia-credits-billing.md). Reajuste de preço, crédito
   ou plano mínimo = editar só este arquivo · cards, modal, simulador,
   recargas e gestão de uso derivam daqui. O cliente vê créditos, nunca
   custo interno ou margem.
   =================================================================== */

/** Definição do crédito para o cliente (única menção a tokens). */
export const SIA_CREDIT_DEFINITION = {
  /* Sem equivalência crédito x palavra (Jorge Lima, 2026-10-01): cada tokenizador conta
     diferente, muda com idioma e acentos, e modelos novos podem usar ~30% mais tokens na
     mesma ação. Os créditos de cada ação são estimativa mínima, não preço fixo. */
  plain: 'Os créditos de cada ação são uma estimativa mínima: o consumo exato varia com o tamanho do conteúdo, o idioma e o modelo de IA usado.',
  short: 'Cada ação da SIA consome créditos a partir de um valor mínimo.',
};

/** Alertas ao admin (% do saldo usado) · e-mail + notificação. */
export const SIA_ALERT_THRESHOLDS = [50, 80, 100] as const;

/** Plano anual: paga 10 meses, usa 12 (2 meses grátis). */
export const SIA_ANNUAL_MONTHS_CHARGED = 10;

/* Créditos por plano · +50% sobre o estudo nos planos pagos (Allan, 2026-10-01): mais
   capacidade de uso para o cliente, aceitando margem menor (pior caso >= 71%, típico ~78%).
   Básico segue com os 20 créditos do estudo. */
export const SIA_PLANS: SiaCreditPlan[] = [
  {
    id: 'basic',
    name: 'Básico',
    monthlyPrice: 0,
    credits: 20,
    seats: 3,
    tagline: 'Para conhecer a SIA no dia a dia, sem custo e sem cartão de crédito.',
    caps: {
      seatTolerance: null,
      accessForAll: false,
      autoCap: false,
      customAssistants: false,
      knowledgeBase: false,
      overagePerCredit: null,
      perUserLimit: 'none',
      canBuyPacks: false,
    },
  },
  {
    id: 'essential',
    name: 'Essencial',
    monthlyPrice: 99,
    credits: 120,
    seats: 20,
    tagline: 'Para times pequenos que usam a SIA na rotina de feedback, 1:1 e avaliação.',
    caps: {
      seatTolerance: 0.1,
      accessForAll: false,
      autoCap: true,
      customAssistants: true,
      knowledgeBase: true,
      overagePerCredit: null,
      perUserLimit: 'optional',
      canBuyPacks: true,
    },
  },
  {
    id: 'professional',
    name: 'Profissional',
    monthlyPrice: 390,
    credits: 525,
    seats: 100,
    recommended: true,
    tagline: 'Para a liderança usar a SIA todo dia em avaliações, PDIs e pesquisas de clima.',
    caps: {
      seatTolerance: 0.1,
      accessForAll: false,
      autoCap: true,
      customAssistants: true,
      knowledgeBase: true,
      overagePerCredit: null,
      perUserLimit: 'optional',
      canBuyPacks: true,
    },
  },
  {
    id: 'business',
    name: 'Business',
    monthlyPrice: 990,
    credits: 1350,
    seats: 400,
    tagline: 'Para levar a SIA para toda a empresa, com acesso para todos os colaboradores.',
    caps: {
      seatTolerance: 0.1,
      accessForAll: true,
      autoCap: true,
      customAssistants: true,
      knowledgeBase: true,
      overagePerCredit: null,
      perUserLimit: 'optional',
      canBuyPacks: true,
    },
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthlyPrice: 2690,
    priceFrom: true,
    credits: 3750,
    seats: 'unlimited',
    contact: true,
    tagline: 'Para grandes operações, com volume de créditos e condições sob medida.',
    caps: {
      seatTolerance: null,
      accessForAll: true,
      autoCap: true,
      customAssistants: true,
      knowledgeBase: true,
      overagePerCredit: 1.05,
      perUserLimit: 'optional',
      canBuyPacks: true,
    },
  },
];

/** Recargas · qualquer plano pago, validade de 6 meses, consumidas depois do saldo do plano. */
export const SIA_CREDIT_PACKS: SiaCreditPack[] = [
  { id: 'sia-pack-100', credits: 100, price: 180, validityMonths: 6 },
  { id: 'sia-pack-300', credits: 300, price: 480, validityMonths: 6 },
  { id: 'sia-pack-1000', credits: 1000, price: 1390, validityMonths: 6 },
];

/* --- Catálogo de ações (disponível hoje) ---------------------------------- */

export type SiaActionId =
  | 'chat' | 'chat-attachment' | 'text-edit' | 'feedback-help' | 'job-description' | 'voice'
  | 'one-on-one-agenda' | 'one-on-one-analysis' | 'one-on-one-summary' | 'pdi-free' | 'resume-read'
  | 'individual-report' | 'disc-test' | 'feedback-builder' | 'recognition-builder'
  | 'one-on-one-period' | 'one-on-one-audio' | 'one-on-one-presentation' | 'lnt-course-draft'
  | 'pdi-suggestions' | 'consolidated-report' | 'climate-analysis' | 'smartpost' | 'smartcoach'
  | 'pdi-builder' | 'custom-assistant' | 'full-course';

export interface SiaAction {
  id: SiaActionId;
  action: string;
  module: string;
  /** Créditos base da ação (usado em simulador e equivalências). */
  credits: number;
  /** Texto de créditos quando a ação varia (ex: "+1 a +3, por tamanho"). */
  creditsLabel?: string;
  /** 'basic' = todos os planos · 'essential' = qualquer plano pago (Allan, 2026-10-01:
      recursos iguais em todos os pagos; muda só créditos e usuários). */
  minPlan: SiaPlanId;
  /** Linha da lista de recursos · ações com a mesma linha viram uma só. */
  cardLine?: string;
}

export const SIA_ACTIONS: SiaAction[] = [
  { id: 'chat', action: 'Pergunta no chat da SIA', module: 'Chat', credits: 1, minPlan: 'basic', cardLine: 'Perguntas no chat da SIA' },
  { id: 'text-edit', action: 'Melhorar, corrigir, traduzir, mudar tom, encurtar ou alongar texto', module: 'Editor IA', credits: 1, minPlan: 'basic', cardLine: 'Editor IA: melhorar, corrigir e traduzir textos' },
  { id: 'feedback-help', action: 'Ajuda para escrever feedback no formulário', module: 'Feedback', credits: 1, minPlan: 'basic', cardLine: 'Ajuda para escrever feedbacks' },
  { id: 'job-description', action: 'Gerar descrição de vaga', module: 'Recrutamento', credits: 1, minPlan: 'essential', cardLine: 'Descrição de vaga e leitura de currículo' },
  { id: 'voice', action: 'Ditado por voz (até 5 min)', module: 'Qualquer campo com voz', credits: 1, minPlan: 'essential', cardLine: 'Ditado por voz' },
  { id: 'one-on-one-agenda', action: 'Pauta sugerida da próxima 1:1', module: '1:1', credits: 1, minPlan: 'essential', cardLine: 'Pauta, análise e resumo das 1:1' },
  { id: 'one-on-one-analysis', action: 'Análise da condução de uma 1:1', module: '1:1', credits: 1, minPlan: 'essential', cardLine: 'Pauta, análise e resumo das 1:1' },
  { id: 'one-on-one-summary', action: 'Resumo e temas de cada 1:1 concluída', module: '1:1', credits: 0, creditsLabel: 'Grátis (automático)', minPlan: 'essential', cardLine: 'Pauta, análise e resumo das 1:1' },
  { id: 'pdi-free', action: 'Gerar PDI por instrução livre', module: 'PDI', credits: 2, minPlan: 'essential', cardLine: 'PDI por instrução livre' },
  { id: 'resume-read', action: 'Ler currículo em PDF', module: 'Recrutamento', credits: 2, minPlan: 'essential', cardLine: 'Descrição de vaga e leitura de currículo' },
  { id: 'individual-report', action: 'Relatório individual da avaliação', module: 'Avaliação', credits: 4, minPlan: 'essential', cardLine: 'Relatório individual da avaliação' },
  { id: 'disc-test', action: 'Teste DISC ou Estilo de Liderança completo', module: 'Testes', credits: 6, minPlan: 'essential', cardLine: 'Testes DISC e Estilo de Liderança' },
  { id: 'feedback-builder', action: 'Feedback guiado (Feedback Builder, SCI + Feedforward)', module: 'Feedback', credits: 6, minPlan: 'essential', cardLine: 'Feedback e reconhecimento guiados' },
  { id: 'recognition-builder', action: 'Reconhecimento guiado (Recognition Builder)', module: 'Feedback', credits: 3, minPlan: 'essential', cardLine: 'Feedback e reconhecimento guiados' },
  { id: 'chat-attachment', action: 'Anexar documento ou imagem no chat', module: 'Chat', credits: 1, creditsLabel: '+1 a +3, por tamanho', minPlan: 'essential', cardLine: 'Anexar documentos e imagens no chat' },
  { id: 'one-on-one-period', action: 'Análise de 1:1 do período (indicadores, mapa de temas)', module: '1:1', credits: 2, creditsLabel: '2 · times grandes até 8', minPlan: 'essential', cardLine: 'Análise do período, áudio e apresentação das 1:1' },
  { id: 'one-on-one-audio', action: 'Resumo da 1:1 em áudio', module: '1:1', credits: 1, minPlan: 'essential', cardLine: 'Análise do período, áudio e apresentação das 1:1' },
  { id: 'one-on-one-presentation', action: 'Apresentação narrada das 1:1', module: '1:1', credits: 5, minPlan: 'essential', cardLine: 'Análise do período, áudio e apresentação das 1:1' },
  { id: 'lnt-course-draft', action: 'Rascunho de curso a partir dos temas das 1:1 (LNT)', module: '1:1 e Treinamento', credits: 3, minPlan: 'essential', cardLine: 'Rascunho de curso a partir das 1:1' },
  { id: 'pdi-suggestions', action: 'Sugestões de PDI a partir da avaliação', module: 'PDI', credits: 6, minPlan: 'essential', cardLine: 'Sugestões de PDI e PDI Builder' },
  { id: 'consolidated-report', action: 'Relatório consolidado da avaliação', module: 'Avaliação', credits: 8, creditsLabel: '8 até 20 avaliados · 12 acima', minPlan: 'essential', cardLine: 'Relatório consolidado da avaliação' },
  { id: 'climate-analysis', action: 'Análise de pesquisa de clima, Pulse ou NR-1', module: 'Pesquisas', credits: 5, minPlan: 'essential', cardLine: 'Análise de clima, Pulse e NR-1' },
  { id: 'smartpost', action: 'Post ou comunicado com a SmartPost', module: 'Início', credits: 4, minPlan: 'essential', cardLine: 'Posts e comunicados com a SmartPost' },
  { id: 'smartcoach', action: 'Sessão de coaching GROW (SmartCoach, cerca de 10 turnos)', module: 'Desenvolvimento', credits: 12, minPlan: 'essential', cardLine: 'Coaching GROW com o SmartCoach' },
  { id: 'pdi-builder', action: 'PDI co-construído com o PDI Builder (5 a 8 turnos)', module: 'PDI', credits: 40, minPlan: 'essential', cardLine: 'Sugestões de PDI e PDI Builder' },
  { id: 'custom-assistant', action: 'Assistente personalizado da empresa (por pergunta)', module: 'Chat', credits: 1, minPlan: 'essential' },
  { id: 'full-course', action: 'Gerar curso completo com imagens e quiz', module: 'Treinamento', credits: 70, minPlan: 'essential', cardLine: 'Curso completo com imagens e quiz' },
];

/** Roadmap · "Em breve", sem data. Créditos estimados pelo mesmo cálculo. */
export const SIA_ROADMAP: { action: string; module: string; credits: string }[] = [
  { action: 'Botão "Analisar com SIA" por dimensão, pergunta e cenário', module: 'Pesquisas', credits: '5' },
  { action: 'Resumir comentários abertos (temas e sentimento)', module: 'Pesquisas', credits: '3' },
  { action: 'Sugerir plano de ação por dimensão crítica', module: 'Pesquisas', credits: '3' },
  { action: 'Gerar perguntas da pesquisa por objetivo', module: 'Pesquisas', credits: '2' },
  { action: 'Criar as competências da avaliação por cargo', module: 'Avaliação', credits: '3' },
  { action: 'Pré-calibração da 9-box (time de cerca de 30 pessoas)', module: 'Matriz', credits: '10' },
  { action: 'Ata e pauta da sessão de calibração', module: 'Matriz', credits: '4' },
  { action: 'Transformar objetivo em meta SMART', module: 'Metas', credits: '1' },
  { action: 'Gerar KRs mensuráveis a partir do objetivo', module: 'OKR', credits: '1' },
  { action: 'Sugerir FCA (fato, causa e ação) para meta fora da curva', module: 'Metas', credits: '2' },
  { action: 'Sugerir sucessores com prontidão', module: 'Sucessão', credits: '6' },
  { action: 'Triagem de currículo com score de aderência', module: 'Recrutamento', credits: '2 por candidato' },
  { action: 'Roteiro de entrevista por etapa e competência', module: 'Recrutamento', credits: '2' },
  { action: 'Analisar turnover (motivos por área e liderança)', module: 'Turnover', credits: '6' },
  { action: 'Resumo dos feedbacks recebidos no período', module: 'Feedback', credits: '3' },
  { action: 'Gerar perguntas de quiz a partir do conteúdo', module: 'Treinamento', credits: '2' },
  { action: 'Sugerir trilha pelo gap da avaliação', module: 'Treinamento', credits: '3' },
  { action: 'Relatório mensal do gestor (1:1, metas, feedback e clima)', module: 'Analytics', credits: '10' },
  { action: 'Classificar categoria e prioridade de relato', module: 'SafeTalk', credits: '1' },
];

/** "O que cabe no seu plano" · mês típico como mistura de ações (um OU outro, ou uma mistura). */
export const SIA_PLAN_EXAMPLES: Record<SiaPlanId, { actionId: SiaActionId; qty: number; label: string }[] | string> = {
  basic: [{ actionId: 'chat', qty: 20, label: 'perguntas no chat ou melhorias de texto' }],
  essential: [
    { actionId: 'text-edit', qty: 40, label: 'melhorias de texto' },
    { actionId: 'individual-report', qty: 5, label: 'relatórios individuais' },
    { actionId: 'one-on-one-agenda', qty: 10, label: 'pautas de 1:1' },
    { actionId: 'pdi-free', qty: 2, label: 'PDIs' },
  ],
  professional: [
    { actionId: 'text-edit', qty: 100, label: 'ações de texto e chat' },
    { actionId: 'individual-report', qty: 10, label: 'relatórios individuais' },
    { actionId: 'consolidated-report', qty: 5, label: 'relatórios consolidados' },
    { actionId: 'climate-analysis', qty: 3, label: 'análises de clima' },
    { actionId: 'pdi-builder', qty: 2, label: 'PDIs com o PDI Builder' },
  ],
  business: [
    { actionId: 'text-edit', qty: 250, label: 'ações de texto e chat' },
    { actionId: 'individual-report', qty: 30, label: 'relatórios individuais' },
    { actionId: 'consolidated-report', qty: 15, label: 'relatórios consolidados' },
    { actionId: 'climate-analysis', qty: 10, label: 'análises de clima' },
    { actionId: 'pdi-builder', qty: 5, label: 'PDIs com o PDI Builder' },
    { actionId: 'full-course', qty: 1, label: 'curso completo' },
  ],
  enterprise: 'Um ciclo de avaliação inteiro de empresa grande (100 relatórios consolidados) e o uso diário da SIA por toda a liderança.',
};

/** Exemplos de quantidade no modal de créditos (no lugar da tabela do catálogo).
    Referência: o que cabe em N créditos (tamanho da menor recarga). */
export const SIA_CREDIT_EXAMPLE_BASE = 100;
export const SIA_CREDIT_EXAMPLES: { actionId: SiaActionId; label: string }[] = [
  { actionId: 'individual-report', label: 'relatórios individuais da avaliação' },
  { actionId: 'consolidated-report', label: 'relatórios consolidados da avaliação' },
  { actionId: 'climate-analysis', label: 'análises de clima, Pulse ou NR-1' },
  { actionId: 'disc-test', label: 'testes DISC ou de Estilo de Liderança' },
  { actionId: 'smartcoach', label: 'sessões de coaching com o SmartCoach' },
  { actionId: 'pdi-builder', label: 'PDIs com o PDI Builder' },
];

/** Equivalências rápidas (uma ação só) · calculadas pelos créditos do catálogo. */
export const SIA_EQUIVALENCE_ACTIONS: { actionId: SiaActionId; label: string }[] = [
  { actionId: 'text-edit', label: 'Melhorias de texto' },
  { actionId: 'individual-report', label: 'Relatórios individuais' },
  { actionId: 'consolidated-report', label: 'Relatórios consolidados' },
  { actionId: 'climate-analysis', label: 'Análises de clima' },
  { actionId: 'pdi-builder', label: 'PDIs com o PDI Builder' },
];
export const SIA_EQUIVALENCE_PLANS: SiaPlanId[] = ['essential', 'professional', 'business'];

/* --- Condições (aceite por link no modal de contratação e na recarga) ----- */

export const SIA_CONTRACT_TERMS = {
  title: 'Condições de contratação da SIA',
  items: [
    'Os créditos do plano renovam todo mês, no dia de aniversário da contratação, e não acumulam para o mês seguinte.',
    'O saldo é da empresa e é compartilhado por todos os usuários habilitados na SIA.',
    'Ação sem saldo suficiente fica bloqueada até uma recarga ou upgrade. Nunca cobramos parcial.',
    'Upgrade no meio do ciclo libera os créditos do plano novo na hora, com cobrança proporcional.',
    'Downgrade vale a partir do próximo ciclo. Recargas compradas continuam válidas.',
    `Plano anual: o mesmo saldo mensal, pagando ${SIA_ANNUAL_MONTHS_CHARGED} meses por ano.`,
  ],
  acceptLead: 'Li e concordo com as',
  linkLabel: 'condições de contratação',
};

export const SIA_PACK_TERMS = {
  title: 'Condições da recarga de créditos',
  items: [
    `Os créditos da recarga valem por ${SIA_CREDIT_PACKS[0].validityMonths} meses a partir da compra.`,
    'A recarga é consumida depois do saldo do plano, da mais antiga para a mais nova.',
    'O saldo é da empresa e é compartilhado por todos os usuários habilitados na SIA.',
    'A cobrança aparece na próxima fatura.',
  ],
  acceptLead: 'Li e concordo com as',
  linkLabel: 'condições da recarga',
};

/** Copy do modal de recarga (CapContractModal). */
export const SIA_PACK_MODAL_COPY = {
  title: 'Comprar recarga de créditos',
  subtitle: `Créditos extras para o saldo da empresa, válidos por ${SIA_CREDIT_PACKS[0].validityMonths} meses. A recarga entra na hora e é usada depois do saldo do plano.`,
  unitLabel: 'créditos',
  confirmLabel: 'Comprar recarga',
};

/* --- Helpers -------------------------------------------------------------- */

const PLAN_ORDER: SiaPlanId[] = ['basic', 'essential', 'professional', 'business', 'enterprise'];

export function siaPlanRank(id: SiaPlanId): number {
  return PLAN_ORDER.indexOf(id);
}

export function findSiaPlan(id: string | null): SiaCreditPlan | undefined {
  return SIA_PLANS.find((p) => p.id === id);
}

export function findSiaAction(id: SiaActionId): SiaAction {
  const action = SIA_ACTIONS.find((a) => a.id === id);
  if (!action) throw new Error(`Ação da SIA desconhecida: ${id}`);
  return action;
}

export function nextSiaPlan(id: SiaPlanId): SiaCreditPlan | undefined {
  const next = PLAN_ORDER[siaPlanRank(id) + 1];
  return next ? findSiaPlan(next) : undefined;
}

export function formatSeats(seats: number | 'unlimited'): string {
  return seats === 'unlimited' ? 'Ilimitados' : `até ${formatNumber(seats)}`;
}

export function annualPrice(plan: SiaCreditPlan): number {
  return plan.monthlyPrice * SIA_ANNUAL_MONTHS_CHARGED;
}

/** Preço por mês exibido no card (anual = anual ÷ 12). */
export function displayMonthlyPrice(plan: SiaCreditPlan, period: SiaBillingPeriod): number {
  return period === 'annual' ? annualPrice(plan) / 12 : plan.monthlyPrice;
}

/** Linhas de recurso únicas do catálogo (opcionalmente só as de um plano mínimo). */
function featureLines(onlyPlan?: SiaPlanId): string[] {
  const lines = SIA_ACTIONS
    .filter((a) => a.cardLine && (!onlyPlan || a.minPlan === onlyPlan))
    .map((a) => a.cardLine as string);
  return [...new Set(lines)];
}

/** Recursos comuns a todos os planos pagos (derivados dos caps). */
function paidCapLines(plan: SiaCreditPlan): string[] {
  const c = plan.caps;
  const lines: string[] = [];
  if (c.canBuyPacks && c.autoCap) lines.push('Recarga e recarga automática (Auto-CAP)');
  if (c.customAssistants && c.knowledgeBase) lines.push('Assistentes personalizados e base de conhecimento');
  return lines;
}

/** Diferenças do plano que não são recurso (eixo de usuários ou comercial). */
function planSpecificLines(plan: SiaCreditPlan): string[] {
  const lines: string[] = [];
  if (plan.caps.accessForAll) lines.push('Acesso para todos, sem habilitação individual');
  if (plan.contact) lines.push('Volume e condições sob medida');
  return lines;
}

/** Lista completa de recursos dos planos pagos (bloco "Tudo isso em qualquer plano pago"). */
export function siaPaidFeatureList(): string[] {
  const paid = SIA_PLANS.find((p) => p.caps.canBuyPacks);
  return [...featureLines(), ...(paid ? paidCapLines(paid) : [])];
}

/** O que o Básico inclui (recursos de minPlan 'basic'). */
export function siaBasicFeatureList(): string[] {
  return featureLines('basic');
}

/** Cards do PricingSection para o período · ids estáveis (plano ativo segue marcado).
    Planos pagos têm os mesmos recursos · o card mostra só o que muda (créditos e
    usuários nos stats, acesso para todos, sob medida). O que é comum a todos os
    pagos vive no bloco "Tudo isso em qualquer plano pago" (Allan, 2026-10-01). */
export function toSiaPricingPlans(period: SiaBillingPeriod): PricingPlan[] {
  return SIA_PLANS.map((plan) => {
    const isFree = plan.monthlyPrice === 0;
    const features = isFree
      ? [...siaBasicFeatureList(), 'Sem recarga · faça upgrade para ter mais créditos']
      : planSpecificLines(plan);
    const priceSecondary = isFree
      ? 'sem cartão de crédito'
      : period === 'annual'
        ? `${plan.priceFrom ? 'a partir de ' : ''}${formatBRL(annualPrice(plan))} por ano · 2 meses grátis`
        : 'cobrança mensal';
    return {
      id: plan.id,
      name: plan.name,
      monthlyPrice: isFree ? 'Grátis' : formatBRL(displayMonthlyPrice(plan, period)),
      priceFrom: plan.priceFrom,
      priceSecondary,
      recommended: plan.recommended,
      /* Sem borda de destaque: competiria com o card do plano ativo · fica só a tag. */
      badgeStrong: plan.recommended,
      ctaLabel: isFree ? 'Plano ativo' : plan.contact ? 'Falar com consultor' : 'Contratar',
      ctaVariant: isFree ? 'success' : plan.recommended ? 'primary' : 'outline',
      tagline: plan.tagline,
      stats: [
        { value: `${plan.priceFrom ? 'a partir de ' : ''}${formatNumber(plan.credits)}`, label: 'créditos/mês' },
        { value: formatSeats(plan.seats), label: 'usuários habilitados' },
      ],
      features,
    };
  });
}

/** Recargas no formato do CapContractModal (additionalCalls = créditos). */
export function siaPacksAsCapPackages(): CapPackage[] {
  return SIA_CREDIT_PACKS.map((pack) => ({
    id: pack.id,
    name: `${formatNumber(pack.credits)} créditos`,
    additionalCalls: pack.credits,
    price: pack.price,
    tagline: `${formatBRL(pack.price / pack.credits)} por crédito · válido por ${pack.validityMonths} meses`,
  }));
}

export interface PackCombo {
  cost: number;
  credits: number;
  packs: { pack: SiaCreditPack; qty: number }[];
}

/** Menor custo em recargas para cobrir `deficit` créditos (pode sobrar). */
export function packCostFor(deficit: number): PackCombo {
  if (deficit <= 0) return { cost: 0, credits: 0, packs: [] };
  const unit = Math.min(...SIA_CREDIT_PACKS.map((p) => p.credits));
  const need = Math.ceil(deficit / unit);
  const maxUnits = need + Math.max(...SIA_CREDIT_PACKS.map((p) => p.credits / unit));
  /* best[u] = menor custo para exatamente u unidades */
  const best: { cost: number; from: number; packIdx: number }[] = Array.from({ length: maxUnits + 1 }, () => ({ cost: Infinity, from: -1, packIdx: -1 }));
  best[0] = { cost: 0, from: -1, packIdx: -1 };
  for (let u = 1; u <= maxUnits; u++) {
    SIA_CREDIT_PACKS.forEach((pack, idx) => {
      const size = pack.credits / unit;
      if (size <= u && best[u - size].cost + pack.price < best[u].cost) {
        best[u] = { cost: best[u - size].cost + pack.price, from: u - size, packIdx: idx };
      }
    });
  }
  let pick = need;
  for (let u = need; u <= maxUnits; u++) if (best[u].cost < best[pick].cost) pick = u;
  const counts = new Map<number, number>();
  for (let u = pick; u > 0; u = best[u].from) counts.set(best[u].packIdx, (counts.get(best[u].packIdx) ?? 0) + 1);
  const packs = [...counts.entries()].map(([idx, qty]) => ({ pack: SIA_CREDIT_PACKS[idx], qty }));
  return { cost: best[pick].cost, credits: pick * unit, packs };
}

export interface SiaPlanEstimate {
  plan: SiaCreditPlan;
  /** Custo mensal estimado (plano mensal + recargas ou excedente). */
  monthlyCost: number;
  /** Recarga necessária no mês (planos pagos) · null quando o plano cobre. */
  packs: PackCombo | null;
  /** Excedente Enterprise em créditos. */
  overageCredits: number;
}

/** Custo do mês para um plano cobrir `credits` · null quando o plano não comporta. */
export function estimateForPlan(plan: SiaCreditPlan, credits: number, seats: number, minPlan: SiaPlanId): SiaPlanEstimate | null {
  if (siaPlanRank(plan.id) < siaPlanRank(minPlan)) return null;
  if (plan.seats !== 'unlimited') {
    const tolerance = plan.caps.seatTolerance ?? 0;
    if (seats > Math.floor(plan.seats * (1 + tolerance))) return null;
  }
  const deficit = Math.max(0, credits - plan.credits);
  if (deficit === 0) return { plan, monthlyCost: plan.monthlyPrice, packs: null, overageCredits: 0 };
  if (plan.caps.overagePerCredit !== null) {
    return { plan, monthlyCost: plan.monthlyPrice + deficit * plan.caps.overagePerCredit, packs: null, overageCredits: deficit };
  }
  if (!plan.caps.canBuyPacks) return null;
  const packs = packCostFor(deficit);
  return { plan, monthlyCost: plan.monthlyPrice + packs.cost, packs, overageCredits: 0 };
}

/** Plano de menor custo para o volume · empate fica com o plano maior (mais folga). */
export function recommendSiaPlan(credits: number, seats: number, minPlan: SiaPlanId): SiaPlanEstimate {
  const estimates = SIA_PLANS.map((p) => estimateForPlan(p, credits, seats, minPlan)).filter((e): e is SiaPlanEstimate => e !== null);
  const enterprise = estimateForPlan(SIA_PLANS[SIA_PLANS.length - 1], credits, seats, minPlan);
  if (estimates.length === 0 && enterprise) return enterprise;
  return estimates.reduce((best, e) => (e.monthlyCost <= best.monthlyCost ? e : best));
}

export interface SiaUpgradeSuggestion {
  next: SiaCreditPlan;
  reason: 'spend' | 'consumption';
}

/** Regra do estudo: plano + recargas do mês acima do preço do plano de cima,
    ou consumo acima de 100% do plano em 2 meses seguidos. */
export function upgradeSuggestion(plan: SiaCreditPlan, usage: SiaUsageData): SiaUpgradeSuggestion | null {
  const next = nextSiaPlan(plan.id);
  if (!next) return null;
  if (plan.monthlyPrice + usage.packSpendThisCycle > next.monthlyPrice) return { next, reason: 'spend' };
  const lastTwo = usage.previousMonths.slice(-2);
  if (lastTwo.length === 2 && lastTwo.every((m) => m.credits >= plan.credits)) return { next, reason: 'consumption' };
  return null;
}
