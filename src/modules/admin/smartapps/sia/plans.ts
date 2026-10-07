import type {
  CapPackage,
  PricingPlan,
  SiaBillingPeriod,
  SiaCreditPack,
  SiaCreditPlan,
  SiaCreditStep,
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
     mesma ação. Os créditos de cada ação são uma média, não preço fixo. */
  plain: 'Os créditos de cada ação são uma média: o consumo exato varia com o tamanho do conteúdo, o idioma e o modelo de IA usado.',
  short: 'Cada ação da SIA usa, em média, uma quantidade de créditos.',
};

/** Alertas ao admin (% do saldo da empresa usado) · e-mail + notificação. */
export const SIA_ALERT_THRESHOLDS = [50, 80, 100] as const;

/** Plano anual: 10% de desconto sobre 12 mensalidades (Allan, 2026-10-02). */
export const SIA_ANNUAL_DISCOUNT = 0.1;
export const SIA_ANNUAL_DISCOUNT_LABEL = `${Math.round(SIA_ANNUAL_DISCOUNT * 100)}% de desconto`;

/** Total de um ano a partir da mensalidade, já com o desconto do anual. */
export function annualTotal(monthly: number): number {
  return monthly * 12 * (1 - SIA_ANNUAL_DISCOUNT);
}

/* Créditos da empresa (Allan, 2026-10-05 · substitui o preço por usuário):
   Básico grátis para experimentar, Pro com assinatura mensal de N créditos
   (desconto por volume) e Enterprise sob consulta acima da maior faixa. */

/** Créditos por mês do Básico (empresa toda). */
export const SIA_BASIC_CREDITS = 100;

export const SIA_PLANS: SiaCreditPlan[] = [
  {
    id: 'basic',
    name: 'Básico',
    monthlyCredits: SIA_BASIC_CREDITS,
    monthlyPrice: 0,
    tagline: 'Para a empresa experimentar a SIA no dia a dia, sem custo e sem cartão de crédito.',
    caps: { autoCap: false, customAssistants: false, knowledgeBase: false, canBuyPacks: false },
  },
  {
    id: 'pro',
    name: 'Pro',
    monthlyCredits: null,
    monthlyPrice: null,
    recommended: true,
    tagline: 'Você escolhe quantos créditos a empresa usa. Quanto mais créditos, menor o preço de cada um.',
    caps: { autoCap: true, customAssistants: true, knowledgeBase: true, canBuyPacks: true },
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthlyCredits: null,
    monthlyPrice: null,
    contact: true,
    tagline: 'Para grandes operações, com volume, contrato e condições sob medida.',
    caps: { autoCap: true, customAssistants: true, knowledgeBase: true, canBuyPacks: true },
  },
];

/* Desconto por volume (opção A, 2026-10-05): R$ 1,20 · R$ 1,00 · R$ 0,85 · R$ 0,77 por crédito.
   Margem no pior caso (todos os créditos usados, custo conservador R$ 0,206): 83% · 79% · 76% · 73%.
   Faixa de 10.000 com piso de 70% de margem no anual (Allan, 2026-10-05). */
export const SIA_VOLUME_TIERS: { from: number; perCredit: number }[] = [
  { from: 0, perCredit: 1.2 },
  { from: 1000, perCredit: 1 },
  { from: 3000, perCredit: 0.85 },
  { from: 10000, perCredit: 0.77 },
];

function perCreditFor(credits: number): number {
  return [...SIA_VOLUME_TIERS].reverse().find((t) => credits >= t.from)?.perCredit ?? SIA_VOLUME_TIERS[0].perCredit;
}

/** Faixas da assinatura Pro · o preço sobe sempre com os créditos (sem degrau invertido). */
export const SIA_CREDIT_STEPS: SiaCreditStep[] = [100, 300, 500, 1000, 2000, 3000, 5000, 10000].map((credits) => ({
  id: `sia-sub-${credits}`,
  credits,
  perCredit: perCreditFor(credits),
  price: Math.round(credits * perCreditFor(credits) * 100) / 100,
}));

export const SIA_MIN_STEP = SIA_CREDIT_STEPS[0];
export const SIA_MAX_STEP = SIA_CREDIT_STEPS[SIA_CREDIT_STEPS.length - 1];

export function findSiaStep(credits: number): SiaCreditStep | undefined {
  return SIA_CREDIT_STEPS.find((s) => s.credits === credits);
}

/** Menor faixa que cobre `need` créditos · undefined acima da maior faixa (Enterprise). */
export function stepForNeed(need: number): SiaCreditStep | undefined {
  return SIA_CREDIT_STEPS.find((s) => s.credits >= need);
}

/** Faixa seguinte (mais créditos) · regra de upgrade. */
export function nextSiaStep(credits: number): SiaCreditStep | undefined {
  return SIA_CREDIT_STEPS.find((s) => s.credits > credits);
}

/** Preço exibido de uma faixa no período (anual = 10% de desconto, exibido por mês). */
export function stepPrice(step: SiaCreditStep, period: SiaBillingPeriod = 'monthly'): number {
  return period === 'annual' ? Math.round(step.price * (1 - SIA_ANNUAL_DISCOUNT) * 100) / 100 : step.price;
}

/** Créditos por mês do plano ativo (no anual, o saldo do ciclo é 12x isso). */
export function siaMonthlyCredits(usage: SiaUsageData): number {
  return usage.period === 'annual' ? Math.round(usage.planCredits / 12) : usage.planCredits;
}

/** Valor por mês que a empresa paga no período contratado (anual já com desconto) · null = sob consulta. */
export function siaUsagePrice(plan: SiaCreditPlan, usage: SiaUsageData): number | null {
  const monthly = siaMonthlyPrice(plan, siaMonthlyCredits(usage));
  if (monthly === null) return null;
  return usage.period === 'annual' ? Math.round(monthly * (1 - SIA_ANNUAL_DISCOUNT) * 100) / 100 : monthly;
}

/** Mensalidade do plano ativo com os créditos contratados · null = sob consulta. */
export function siaMonthlyPrice(plan: SiaCreditPlan, planCredits: number): number | null {
  if (plan.monthlyPrice !== null) return plan.monthlyPrice;
  if (plan.contact) return null;
  return findSiaStep(planCredits)?.price ?? Math.round(planCredits * perCreditFor(planCredits) * 100) / 100;
}

/** "100 a 900 créditos: R$ 1,20 · ..." · texto das faixas de volume. */
export const SIA_VOLUME_TEXT = SIA_VOLUME_TIERS.map((t, i) => {
  const next = SIA_VOLUME_TIERS[i + 1];
  const steps = SIA_CREDIT_STEPS.filter((s) => s.credits >= t.from && (!next || s.credits < next.from));
  const range = steps.length > 1
    ? `${formatNumber(steps[0].credits)} a ${formatNumber(steps[steps.length - 1].credits)}`
    : formatNumber(steps[0]?.credits ?? t.from);
  return `${range} créditos: ${formatBRL(t.perCredit)} por crédito`;
}).join(' · ');

/** Recargas · créditos extras no mês (Pro e Enterprise), validade de 6 meses, usados depois dos créditos do plano.
    Mais caras por crédito que a assinatura · quem recarrega todo mês sobe de faixa. */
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
  /** 'basic' = todos os planos · 'pro' = planos pagos (Pro e Enterprise têm os mesmos recursos). */
  minPlan: SiaPlanId;
  /** Linha da lista de recursos · ações com a mesma linha viram uma só. */
  cardLine?: string;
}

export const SIA_ACTIONS: SiaAction[] = [
  { id: 'chat', action: 'Pergunta no chat da SIA', module: 'Chat', credits: 1, minPlan: 'basic', cardLine: 'Perguntas no chat da SIA' },
  { id: 'text-edit', action: 'Melhorar, corrigir, traduzir, mudar tom, encurtar ou alongar texto', module: 'Editor IA', credits: 1, minPlan: 'basic', cardLine: 'Editor IA: melhorar, corrigir e traduzir textos' },
  { id: 'feedback-help', action: 'Ajuda para escrever feedback no formulário', module: 'Feedback', credits: 1, minPlan: 'basic', cardLine: 'Ajuda para escrever feedbacks' },
  { id: 'job-description', action: 'Gerar descrição de vaga', module: 'Recrutamento', credits: 1, minPlan: 'pro', cardLine: 'Descrição de vaga e leitura de currículo' },
  { id: 'voice', action: 'Ditado por voz (até 5 min)', module: 'Qualquer campo com voz', credits: 1, minPlan: 'pro', cardLine: 'Ditado por voz' },
  { id: 'one-on-one-agenda', action: 'Pauta sugerida da próxima 1:1', module: '1:1', credits: 1, minPlan: 'pro', cardLine: 'Pauta, análise e resumo das 1:1' },
  { id: 'one-on-one-analysis', action: 'Análise da condução de uma 1:1', module: '1:1', credits: 1, minPlan: 'pro', cardLine: 'Pauta, análise e resumo das 1:1' },
  { id: 'one-on-one-summary', action: 'Resumo e temas de cada 1:1 concluída', module: '1:1', credits: 0, creditsLabel: 'Grátis (automático)', minPlan: 'pro', cardLine: 'Pauta, análise e resumo das 1:1' },
  { id: 'pdi-free', action: 'Gerar PDI por instrução livre', module: 'PDI', credits: 2, minPlan: 'pro', cardLine: 'PDI por instrução livre' },
  { id: 'resume-read', action: 'Ler currículo em PDF', module: 'Recrutamento', credits: 2, minPlan: 'pro', cardLine: 'Descrição de vaga e leitura de currículo' },
  { id: 'individual-report', action: 'Relatório individual da avaliação', module: 'Avaliação', credits: 4, minPlan: 'pro', cardLine: 'Relatório individual da avaliação' },
  { id: 'disc-test', action: 'Teste DISC ou Estilo de Liderança completo', module: 'Testes', credits: 6, minPlan: 'pro', cardLine: 'Testes DISC e Estilo de Liderança' },
  { id: 'feedback-builder', action: 'Feedback guiado (Feedback Builder, SCI + Feedforward)', module: 'Feedback', credits: 6, minPlan: 'pro', cardLine: 'Feedback e reconhecimento guiados' },
  { id: 'recognition-builder', action: 'Reconhecimento guiado (Recognition Builder)', module: 'Feedback', credits: 3, minPlan: 'pro', cardLine: 'Feedback e reconhecimento guiados' },
  { id: 'chat-attachment', action: 'Anexar documento ou imagem no chat', module: 'Chat', credits: 1, creditsLabel: '+1 a +3, por tamanho', minPlan: 'pro', cardLine: 'Anexar documentos e imagens no chat' },
  { id: 'one-on-one-period', action: 'Análise de 1:1 do período (indicadores, mapa de temas)', module: '1:1', credits: 2, creditsLabel: '2 · times grandes até 8', minPlan: 'pro', cardLine: 'Análise do período, áudio e apresentação das 1:1' },
  { id: 'one-on-one-audio', action: 'Resumo da 1:1 em áudio', module: '1:1', credits: 1, minPlan: 'pro', cardLine: 'Análise do período, áudio e apresentação das 1:1' },
  { id: 'one-on-one-presentation', action: 'Apresentação narrada das 1:1', module: '1:1', credits: 5, minPlan: 'pro', cardLine: 'Análise do período, áudio e apresentação das 1:1' },
  { id: 'lnt-course-draft', action: 'Rascunho de curso a partir dos temas das 1:1 (LNT)', module: '1:1 e Treinamento', credits: 3, minPlan: 'pro', cardLine: 'Rascunho de curso a partir das 1:1' },
  { id: 'pdi-suggestions', action: 'Sugestões de PDI a partir da avaliação', module: 'PDI', credits: 6, minPlan: 'pro', cardLine: 'Sugestões de PDI e PDI Builder' },
  { id: 'consolidated-report', action: 'Relatório consolidado da avaliação', module: 'Avaliação', credits: 8, creditsLabel: '8 até 20 avaliados · 12 acima', minPlan: 'pro', cardLine: 'Relatório consolidado da avaliação' },
  { id: 'climate-analysis', action: 'Análise de pesquisa de clima, Pulse ou NR-1', module: 'Pesquisas', credits: 5, minPlan: 'pro', cardLine: 'Análise de clima, Pulse e NR-1' },
  { id: 'smartpost', action: 'Post ou comunicado com a SmartPost', module: 'Início', credits: 4, minPlan: 'pro', cardLine: 'Posts e comunicados com a SmartPost' },
  { id: 'smartcoach', action: 'Sessão de coaching GROW (SmartCoach, cerca de 10 turnos)', module: 'Desenvolvimento', credits: 12, minPlan: 'pro', cardLine: 'Coaching GROW com o SmartCoach' },
  { id: 'pdi-builder', action: 'PDI co-construído com o PDI Builder (5 a 8 turnos)', module: 'PDI', credits: 40, minPlan: 'pro', cardLine: 'Sugestões de PDI e PDI Builder' },
  { id: 'custom-assistant', action: 'Assistente personalizado da empresa (por pergunta)', module: 'Chat', credits: 1, minPlan: 'pro' },
  { id: 'full-course', action: 'Gerar curso completo com imagens e quiz', module: 'Treinamento', credits: 70, minPlan: 'pro', cardLine: 'Curso completo com imagens e quiz' },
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

/** "O que cabe nos créditos" · exemplos de mês da empresa, como mistura de ações. */
export const SIA_CREDIT_FIT_EXAMPLES: { credits: number; title: string; items: { actionId: SiaActionId; qty: number; label: string }[] }[] = [
  {
    credits: SIA_BASIC_CREDITS,
    title: 'Básico · um time pequeno experimentando',
    items: [
      { actionId: 'chat', qty: 60, label: 'perguntas no chat' },
      { actionId: 'text-edit', qty: 40, label: 'melhorias de texto' },
    ],
  },
  {
    credits: 500,
    title: 'Pro 500 · líderes na rotina',
    items: [
      { actionId: 'chat', qty: 250, label: 'perguntas no chat ou textos' },
      { actionId: 'one-on-one-agenda', qty: 60, label: 'pautas de 1:1' },
      { actionId: 'individual-report', qty: 30, label: 'relatórios individuais' },
      { actionId: 'climate-analysis', qty: 14, label: 'análises de clima' },
    ],
  },
  {
    credits: 2000,
    title: 'Pro 2.000 · ciclo de avaliação',
    items: [
      { actionId: 'chat', qty: 740, label: 'perguntas no chat ou textos' },
      { actionId: 'individual-report', qty: 200, label: 'relatórios individuais' },
      { actionId: 'consolidated-report', qty: 20, label: 'relatórios consolidados' },
      { actionId: 'climate-analysis', qty: 20, label: 'análises de clima' },
      { actionId: 'pdi-builder', qty: 5, label: 'PDIs com o PDI Builder' },
    ],
  },
];

/** Ações do dia a dia que usam em média 1 crédito · frase didática do modal de créditos. */
export const SIA_EVERYDAY_TEXT = 'A maioria das ações do dia a dia usa em média 1 crédito. Por exemplo: tirar uma dúvida no chat da SIA, melhorar ou traduzir um texto, pedir ajuda para escrever um feedback, gerar a descrição de uma vaga, ditar um texto por voz, preparar a pauta de uma 1:1 ou fazer uma pergunta ao assistente da empresa.';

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

/** Equivalências por quantidade de créditos (uma ação só, um mês). */
export const SIA_EQUIVALENCE_ACTIONS: { actionId: SiaActionId; label: string }[] = [
  { actionId: 'chat', label: 'Perguntas no chat ou melhorias de texto' },
  { actionId: 'individual-report', label: 'Relatórios individuais' },
  { actionId: 'consolidated-report', label: 'Relatórios consolidados' },
  { actionId: 'climate-analysis', label: 'Análises de clima' },
  { actionId: 'pdi-builder', label: 'PDIs com o PDI Builder' },
];
export const SIA_EQUIVALENCE_CREDITS: number[] = [SIA_BASIC_CREDITS, 500, 2000, 10000];

/* --- Condições (aceite por link no modal de contratação e na recarga) ----- */

export const SIA_CONTRACT_TERMS = {
  title: 'Condições de contratação da SIA',
  items: [
    'A assinatura dá à empresa a quantidade de créditos escolhida por mês, com desconto por volume.',
    'Os créditos são da empresa. O admin escolhe a distribuição: piloto automático, em que todos usam o saldo, ou controle por usuário, com quem pode usar e um limite mensal por pessoa.',
    'No plano mensal, os créditos renovam todo mês, no dia de aniversário da contratação, e não acumulam.',
    'Quando o saldo acaba, as ações ficam bloqueadas até a renovação, uma recarga ou a troca de faixa. Nunca cobramos parcial.',
    'Mudar para uma faixa maior libera os créditos na hora, com cobrança proporcional. Mudar para uma faixa menor vale a partir do próximo ciclo.',
    `No plano anual, a empresa recebe de uma vez o total de créditos do ano (12 vezes a faixa escolhida), para usar como quiser até a renovação, inclusive tudo em um mês só, com ${SIA_ANNUAL_DISCOUNT_LABEL} sobre o valor de 12 meses. O que sobrar no fim do ano não acumula para o próximo.`,
  ],
  acceptLead: 'Li e concordo com as',
  linkLabel: 'condições de contratação',
};

export const SIA_PACK_TERMS = {
  title: 'Condições da recarga de créditos',
  items: [
    `Os créditos da recarga valem por ${SIA_CREDIT_PACKS[0].validityMonths} meses a partir da compra.`,
    'A recarga entra no saldo da empresa e é usada depois dos créditos do plano do mês.',
    'É consumida da recarga mais antiga para a mais nova.',
    'A cobrança aparece na próxima fatura.',
  ],
  acceptLead: 'Li e concordo com as',
  linkLabel: 'condições da recarga',
};

/** Copy do modal de recarga (CapContractModal). */
export const SIA_PACK_MODAL_COPY = {
  title: 'Comprar recarga de créditos',
  subtitle: `Créditos extras para o saldo da empresa, válidos por ${SIA_CREDIT_PACKS[0].validityMonths} meses. São usados depois dos créditos do plano.`,
  unitLabel: 'créditos',
  confirmLabel: 'Comprar recarga',
};

/** Copy do modal de assinatura (escolha da faixa de créditos do Pro), por período. */
export const SIA_SUBSCRIPTION_MODAL_COPY: Record<SiaBillingPeriod, { title: string; subtitle: string; unitLabel: string; confirmLabel: string }> = {
  monthly: {
    title: 'Quantos créditos a empresa vai usar por mês?',
    subtitle: 'Quanto mais créditos, menor o preço de cada um. No mensal, os créditos renovam todo mês e não acumulam.',
    unitLabel: 'créditos por mês',
    confirmLabel: 'Contratar',
  },
  annual: {
    title: 'Quantos créditos a empresa vai usar no ano?',
    subtitle: `No anual, o total do ano fica disponível de uma vez, para usar como quiser, inclusive tudo em um mês de ciclo de avaliação. ${SIA_ANNUAL_DISCOUNT_LABEL.charAt(0).toUpperCase()}${SIA_ANNUAL_DISCOUNT_LABEL.slice(1)} sobre 12 meses.`,
    unitLabel: 'créditos no ano',
    confirmLabel: 'Contratar plano anual',
  },
};

/* --- Helpers -------------------------------------------------------------- */

const PLAN_ORDER: SiaPlanId[] = ['basic', 'pro', 'enterprise'];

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

/** Linhas de recurso únicas do catálogo (opcionalmente só as de um plano mínimo). */
function featureLines(onlyPlan?: SiaPlanId): string[] {
  const lines = SIA_ACTIONS
    .filter((a) => a.cardLine && (!onlyPlan || a.minPlan === onlyPlan))
    .map((a) => a.cardLine as string);
  return [...new Set(lines)];
}

/** Recursos comuns aos planos pagos (derivados dos caps). */
function paidCapLines(plan: SiaCreditPlan): string[] {
  const c = plan.caps;
  const lines: string[] = ['Piloto automático ou controle de créditos por usuário'];
  if (c.canBuyPacks && c.autoCap) lines.push('Recarga e recarga automática (Auto-CAP)');
  if (c.customAssistants && c.knowledgeBase) lines.push('Assistentes personalizados e base de conhecimento');
  return lines;
}

/** Lista completa de recursos dos planos pagos (bloco "Tudo isso no Pro"). */
export function siaPaidFeatureList(): string[] {
  const paid = SIA_PLANS.find((p) => p.caps.canBuyPacks);
  return [...featureLines(), ...(paid ? paidCapLines(paid) : [])];
}

/** O que o Básico inclui (recursos de minPlan 'basic'). */
export function siaBasicFeatureList(): string[] {
  return featureLines('basic');
}

/** Cards do PricingSection · Básico (créditos fixos), Pro (a partir da menor faixa) e Enterprise. */
export function toSiaPricingPlans(period: SiaBillingPeriod): PricingPlan[] {
  return SIA_PLANS.map((plan) => {
    const isFree = plan.monthlyPrice === 0;
    const isCustom = Boolean(plan.contact);
    const features = isFree
      ? [...siaBasicFeatureList(), 'Sem recarga · no Pro, você escolhe quantos créditos usar']
      : isCustom ? ['Volume acima de ' + formatNumber(SIA_MAX_STEP.credits) + ' créditos por mês', 'Contrato e condições sob medida'] : [];
    const minPerCredit = SIA_VOLUME_TIERS[SIA_VOLUME_TIERS.length - 1].perCredit;
    const annual = period === 'annual';
    const priceSecondary = isFree
      ? 'sem cartão de crédito'
      : isCustom
        ? 'para grandes operações'
        : annual
          ? `${formatNumber(SIA_MIN_STEP.credits * 12)} a ${formatNumber(SIA_MAX_STEP.credits * 12)} créditos por ano\npara usar quando quiser no ano`
          : `${formatNumber(SIA_MIN_STEP.credits)} a ${formatNumber(SIA_MAX_STEP.credits)} créditos por mês\nde ${formatBRL(SIA_VOLUME_TIERS[0].perCredit)} a ${formatBRL(minPerCredit)} por crédito`;
    return {
      id: plan.id,
      name: plan.name,
      monthlyPrice: isFree ? 'Grátis' : isCustom ? 'Sob consulta' : formatBRL(stepPrice(SIA_MIN_STEP, period)),
      priceFrom: !isFree && !isCustom,
      priceSuffix: '/mês',
      priceSecondary,
      recommended: plan.recommended,
      /* Sem borda de destaque: competiria com o card do plano ativo · fica só a tag. */
      badgeStrong: plan.recommended,
      ctaLabel: isFree ? 'Plano ativo' : isCustom ? 'Falar com consultor' : 'Escolher créditos',
      ctaVariant: isFree ? 'success' : plan.recommended ? 'primary' : 'outline',
      tagline: plan.tagline,
      stats: [
        {
          value: isFree ? formatNumber(plan.monthlyCredits ?? 0) : isCustom ? 'Sob medida' : 'Você escolhe',
          label: annual && !isFree && !isCustom ? 'créditos no ano para a empresa' : 'créditos por mês para a empresa',
        },
        {
          value: 'Todos',
          label: isFree ? 'os usuários, no piloto automático' : 'os usuários, com ou sem limite por pessoa',
        },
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

/** Faixas da assinatura no formato do CapContractModal (preço por mês no período escolhido).
    No anual, a faixa vale 12x os créditos, entregues de uma vez. */
export function siaStepsAsCapPackages(period: SiaBillingPeriod): CapPackage[] {
  const annual = period === 'annual';
  const base = SIA_CREDIT_STEPS[0].perCredit;
  return SIA_CREDIT_STEPS.map((step) => ({
    id: step.id,
    name: formatNumber(annual ? step.credits * 12 : step.credits),
    hint: annual ? `${formatNumber(step.credits)} por mês` : undefined,
    additionalCalls: annual ? step.credits * 12 : step.credits,
    price: stepPrice(step, period),
    tagline: formatBRL(annual ? Math.round(step.perCredit * (1 - SIA_ANNUAL_DISCOUNT) * 100) / 100 : step.perCredit),
    badge: step.perCredit < base ? `-${Math.round((1 - step.perCredit / base) * 100)}%` : undefined,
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

export interface SiaCreditEstimate {
  /** Créditos que a empresa precisa por mês (usuários × uso de uma pessoa típica). */
  need: number;
  /** Básico cobre (até os créditos grátis). */
  fitsBasic: boolean;
  /** Faixa do Pro que cobre · undefined acima da maior faixa (Enterprise). */
  step: SiaCreditStep | undefined;
}

export function estimateSiaCredits(users: number, perUserNeed: number): SiaCreditEstimate {
  const need = Math.max(0, Math.round(users * perUserNeed));
  return { need, fitsBasic: need <= SIA_BASIC_CREDITS, step: stepForNeed(need) };
}

export interface SiaUpgradeSuggestion {
  /** Faixa sugerida do Pro. */
  step: SiaCreditStep;
  reason: 'spend' | 'consumption';
}

/** Recargas do mês já pagam a diferença para a faixa de cima, ou o saldo do plano acabou
    nos últimos 2 meses. Do Básico, sugere a faixa que cobre o uso dos últimos meses. */
export function upgradeSuggestion(plan: SiaCreditPlan, usage: SiaUsageData): SiaUpgradeSuggestion | null {
  if (plan.contact) return null;
  const lastTwo = usage.previousMonths.slice(-2);
  const exhausted = lastTwo.length === 2 && lastTwo.every((m) => m.usedShare >= 1);
  if (plan.monthlyPrice === 0) {
    if (!exhausted) return null;
    const peak = Math.max(...usage.monthlyHistory.slice(-3).map((m) => m.credits), usage.planCredits);
    const step = nextSiaStep(peak) ?? SIA_MAX_STEP;
    return { step, reason: 'consumption' };
  }
  const monthlyCredits = siaMonthlyCredits(usage);
  const next = nextSiaStep(monthlyCredits);
  if (!next) return null;
  const current = siaMonthlyPrice(plan, monthlyCredits) ?? 0;
  if (usage.packSpendThisCycle > 0 && usage.packSpendThisCycle >= next.price - current) return { step: next, reason: 'spend' };
  /* No anual o saldo é do ano inteiro · esgotar num mês é uso previsto, não sinal de faixa pequena. */
  if (exhausted && usage.period === 'monthly') return { step: next, reason: 'consumption' };
  return null;
}
