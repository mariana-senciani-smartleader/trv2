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

/** Alertas ao admin (% da cota de cada usuário) · e-mail + notificação. */
export const SIA_ALERT_THRESHOLDS = [50, 80, 100] as const;

/** Plano anual: 10% de desconto sobre 12 mensalidades (Allan, 2026-10-02). */
export const SIA_ANNUAL_DISCOUNT = 0.1;
export const SIA_ANNUAL_DISCOUNT_LABEL = `${Math.round(SIA_ANNUAL_DISCOUNT * 100)}% de desconto`;

/** Total de um ano a partir da mensalidade, já com o desconto do anual. */
export function annualTotal(monthly: number): number {
  return monthly * 12 * (1 - SIA_ANNUAL_DISCOUNT);
}

/* Tiers por usuário (Allan, 2026-10-02 · validação em .nutshell/product/sia-per-seat-pricing.md):
   preço por usuário habilitado/mês e cota INDIVIDUAL de créditos por usuário. O tier define
   o nível de uso de cada usuário; recursos são iguais em todos os pagos. Mínimo de usuários por plano: Essencial 3,
   Profissional 5, Business 5 (Allan, 2026-10-02); Enterprise negocia (10 no mock). */

export const SIA_PLANS: SiaCreditPlan[] = [
  {
    id: 'basic',
    name: 'Básico',
    pricePerSeat: 0,
    creditsPerSeat: 20,
    minSeats: 0,
    maxSeats: 3,
    tagline: 'Para conhecer a SIA no dia a dia, sem custo e sem cartão de crédito.',
    caps: { autoCap: false, customAssistants: false, knowledgeBase: false, overagePerCredit: null, canBuyPacks: false },
  },
  {
    id: 'essential',
    name: 'Essencial',
    pricePerSeat: 52,
    creditsPerSeat: 50,
    minSeats: 3,
    maxSeats: null,
    tagline: 'Para quem usa a SIA na rotina de feedback, 1:1 e avaliação.',
    caps: { autoCap: true, customAssistants: true, knowledgeBase: true, overagePerCredit: null, canBuyPacks: true },
  },
  {
    id: 'professional',
    name: 'Profissional',
    pricePerSeat: 155,
    creditsPerSeat: 150,
    minSeats: 5,
    maxSeats: null,
    recommended: true,
    tagline: 'Para líderes que usam a SIA todo dia em avaliações, PDIs e pesquisas.',
    caps: { autoCap: true, customAssistants: true, knowledgeBase: true, overagePerCredit: null, canBuyPacks: true },
  },
  {
    id: 'business',
    name: 'Business',
    pricePerSeat: 415,
    creditsPerSeat: 400,
    minSeats: 5,
    maxSeats: null,
    tagline: 'Para usuários intensos: relatórios consolidados, PDI Builder e cursos.',
    caps: { autoCap: true, customAssistants: true, knowledgeBase: true, overagePerCredit: null, canBuyPacks: true },
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    pricePerSeat: null,
    creditsPerSeat: null,
    minSeats: 10,
    maxSeats: null,
    contact: true,
    tagline: 'Para grandes operações, com cotas, volume e condições sob medida.',
    caps: { autoCap: true, customAssistants: true, knowledgeBase: true, overagePerCredit: 1.05, canBuyPacks: true },
  },
];

/** Mínimos dos planos por usuário, em texto · "3 no Essencial, 5 no Profissional e 5 no Business". */
const SEAT_PLANS = SIA_PLANS.filter((p) => (p.pricePerSeat ?? 0) > 0);
export const SIA_MIN_SEATS_TEXT = SEAT_PLANS.map((p, i) => `${i === SEAT_PLANS.length - 1 && i > 0 ? 'e ' : ''}${p.minSeats} no ${p.name}`)
  .join(', ').replace(', e ', ' e ');

/** Recargas · qualquer plano pago, validade de 6 meses, formam a reserva da empresa, usada por quem esgota a cota. */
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

/** "O que cabe na cota" · mês típico de UM usuário, como mistura de ações. */
export const SIA_PLAN_EXAMPLES: Record<SiaPlanId, { actionId: SiaActionId; qty: number; label: string }[] | string> = {
  basic: [
    { actionId: 'chat', qty: 12, label: 'perguntas no chat' },
    { actionId: 'text-edit', qty: 8, label: 'melhorias de texto' },
  ],
  essential: [
    { actionId: 'chat', qty: 30, label: 'perguntas no chat ou textos' },
    { actionId: 'one-on-one-agenda', qty: 8, label: 'pautas de 1:1' },
    { actionId: 'individual-report', qty: 3, label: 'relatórios individuais' },
  ],
  professional: [
    { actionId: 'chat', qty: 70, label: 'perguntas no chat ou textos' },
    { actionId: 'individual-report', qty: 10, label: 'relatórios individuais' },
    { actionId: 'consolidated-report', qty: 3, label: 'relatórios consolidados' },
    { actionId: 'climate-analysis', qty: 3, label: 'análises de clima' },
  ],
  business: [
    { actionId: 'chat', qty: 150, label: 'perguntas no chat ou textos' },
    { actionId: 'individual-report', qty: 25, label: 'relatórios individuais' },
    { actionId: 'consolidated-report', qty: 5, label: 'relatórios consolidados' },
    { actionId: 'climate-analysis', qty: 5, label: 'análises de clima' },
    { actionId: 'pdi-builder', qty: 2, label: 'PDIs com o PDI Builder' },
  ],
  enterprise: 'Cotas sob medida por área ou perfil, para ciclos de avaliação inteiros e uso diário da liderança.',
};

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

/** Equivalências por usuário (uma ação só, cota de um mês). */
export const SIA_EQUIVALENCE_ACTIONS: { actionId: SiaActionId; label: string }[] = [
  { actionId: 'chat', label: 'Perguntas no chat ou melhorias de texto' },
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
    `O plano é cobrado por usuário habilitado na SIA, por mês, com mínimo de usuários cobrados: ${SIA_MIN_SEATS_TEXT}.`,
    'Cada usuário tem a própria cota de créditos do mês. Quem usa mais não consome os créditos dos colegas.',
    'As cotas renovam todo mês, no dia de aniversário da contratação. Créditos não usados não acumulam nem passam para outro usuário.',
    'Quem esgota a cota usa a reserva de recargas da empresa, se houver. Sem reserva, a ação fica bloqueada para essa pessoa até a renovação. Nunca cobramos parcial.',
    'Usuários habilitados no meio do ciclo são cobrados proporcionalmente. Upgrade libera a nova cota na hora, com cobrança proporcional.',
    'Downgrade vale a partir do próximo ciclo. Recargas compradas continuam válidas.',
    `Plano anual: a mesma cota mensal, com ${SIA_ANNUAL_DISCOUNT_LABEL} sobre o valor de 12 meses.`,
  ],
  acceptLead: 'Li e concordo com as',
  linkLabel: 'condições de contratação',
};

export const SIA_PACK_TERMS = {
  title: 'Condições da recarga de créditos',
  items: [
    `Os créditos da recarga valem por ${SIA_CREDIT_PACKS[0].validityMonths} meses a partir da compra.`,
    'A recarga vai para a reserva da empresa e é usada pelos usuários que esgotarem a própria cota do mês.',
    'A reserva é consumida da recarga mais antiga para a mais nova.',
    'A cobrança aparece na próxima fatura.',
  ],
  acceptLead: 'Li e concordo com as',
  linkLabel: 'condições da recarga',
};

/** Copy do modal de recarga (CapContractModal). */
export const SIA_PACK_MODAL_COPY = {
  title: 'Comprar recarga de créditos',
  subtitle: `Créditos extras para a reserva da empresa, válidos por ${SIA_CREDIT_PACKS[0].validityMonths} meses. Quem esgotar a cota do mês continua usando a SIA com a reserva.`,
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

/** Próximo plano: saindo do grátis, o recomendado (o ganho são os recursos, não a cota);
    nos pagos, o próximo que dá MAIS créditos por usuário. */
export function nextSiaPlan(id: SiaPlanId): SiaCreditPlan | undefined {
  const current = findSiaPlan(id);
  if (current?.pricePerSeat === 0) return SIA_PLANS.find((p) => p.recommended);
  const quota = current?.creditsPerSeat ?? 0;
  return PLAN_ORDER.slice(siaPlanRank(id) + 1)
    .map((p) => findSiaPlan(p))
    .find((p) => p !== undefined && (p.creditsPerSeat === null || p.creditsPerSeat > quota));
}

/** Planos com preço por usuário (exclui Básico grátis e Enterprise sob consulta). */
export const SIA_SEAT_TIERS: SiaCreditPlan[] = SEAT_PLANS;

/** Usuários cobrados: habilitados, respeitando o mínimo do plano. */
export function seatsCharged(plan: SiaCreditPlan, seats: number): number {
  return Math.max(seats, plan.minSeats);
}

/** Preço por usuário/mês exibido (anual = 10 meses ÷ 12). */
export function seatPrice(plan: SiaCreditPlan, period: SiaBillingPeriod = 'monthly'): number {
  const price = plan.pricePerSeat ?? 0;
  return period === 'annual' ? price * (1 - SIA_ANNUAL_DISCOUNT) : price;
}

/** Mensalidade da empresa: usuários cobrados × preço por usuário. */
export function planMonthlyTotal(plan: SiaCreditPlan, seats: number, period: SiaBillingPeriod = 'monthly'): number {
  return seatsCharged(plan, seats) * seatPrice(plan, period);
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

/** Lista completa de recursos dos planos pagos (bloco "Tudo isso em qualquer plano pago"). */
export function siaPaidFeatureList(): string[] {
  const paid = SIA_PLANS.find((p) => p.caps.canBuyPacks);
  return [...featureLines(), ...(paid ? paidCapLines(paid) : [])];
}

/** O que o Básico inclui (recursos de minPlan 'basic'). */
export function siaBasicFeatureList(): string[] {
  return featureLines('basic');
}

/** Cards do PricingSection · preço por usuário/mês e cota individual nos stats.
    Recursos são iguais nos pagos (bloco "Tudo isso em qualquer plano pago"). */
export function toSiaPricingPlans(period: SiaBillingPeriod): PricingPlan[] {
  return SIA_PLANS.map((plan) => {
    const isFree = plan.pricePerSeat === 0;
    const isCustom = plan.pricePerSeat === null;
    const price = seatPrice(plan, period);
    const minTotal = planMonthlyTotal(plan, 0, period);
    const features = isFree
      ? [...siaBasicFeatureList(), 'Sem recarga · nos planos pagos, quem esgota a cota usa a reserva']
      : isCustom ? ['Cotas por área ou perfil', 'Volume e condições sob medida'] : [];
    const priceSecondary = isFree
      ? 'sem cartão de crédito'
      : isCustom
        ? 'para grandes operações'
        : period === 'annual'
          ? `mínimo de ${plan.minSeats} usuários\n${formatBRL(minTotal * 12)}/ano · -${Math.round(SIA_ANNUAL_DISCOUNT * 100)}%`
          : `mínimo de ${plan.minSeats} usuários\n${formatBRL(minTotal)}/mês`;
    return {
      id: plan.id,
      name: plan.name,
      monthlyPrice: isFree ? 'Grátis' : isCustom ? 'Sob consulta' : formatBRL(price),
      priceSuffix: '/usuário/mês',
      priceSecondary,
      recommended: plan.recommended,
      /* Sem borda de destaque: competiria com o card do plano ativo · fica só a tag. */
      badgeStrong: plan.recommended,
      ctaLabel: isFree ? 'Plano ativo' : plan.contact ? 'Falar com consultor' : 'Contratar',
      ctaVariant: isFree ? 'success' : plan.recommended ? 'primary' : 'outline',
      tagline: plan.tagline,
      stats: [
        {
          value: plan.creditsPerSeat === null ? 'Sob medida' : formatNumber(plan.creditsPerSeat),
          label: 'créditos por usuário/mês',
        },
        {
          value: plan.maxSeats !== null ? `até ${plan.maxSeats}` : isCustom ? 'Ilimitados' : `a partir de ${plan.minSeats}`,
          label: 'usuários',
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
  /** Usuários cobrados (habilitados ou o mínimo). */
  charged: number;
  /** Mensalidade (usuários cobrados × preço por usuário). */
  subscription: number;
  /** Custo mensal estimado (mensalidade + recargas para quem passar da cota). */
  monthlyCost: number;
  /** Créditos acima da cota (soma dos usuários) · coberto pela reserva de recargas. */
  overflowCredits: number;
  /** Recarga necessária no mês · null quando a cota cobre. */
  packs: PackCombo | null;
}

/** Custo do mês para `seats` usuários usando, em média, `perUserNeed` créditos cada.
    Cota individual: o que passa da cota de um usuário vira recarga (não usa a sobra de outro).
    Null quando o plano não comporta (Básico acima de 3 usuários ou sem recarga). */
export function estimateForPlan(plan: SiaCreditPlan, seats: number, perUserNeed: number, minPlan: SiaPlanId = 'basic'): SiaPlanEstimate | null {
  if (plan.contact || plan.creditsPerSeat === null || plan.pricePerSeat === null) return null;
  if (siaPlanRank(plan.id) < siaPlanRank(minPlan)) return null;
  if (plan.maxSeats !== null && seats > plan.maxSeats) return null;
  const charged = seatsCharged(plan, seats);
  const subscription = charged * plan.pricePerSeat;
  const overflowCredits = Math.max(0, perUserNeed - plan.creditsPerSeat) * seats;
  if (overflowCredits > 0 && !plan.caps.canBuyPacks) return null;
  const packs = overflowCredits > 0 ? packCostFor(overflowCredits) : null;
  return { plan, charged, subscription, overflowCredits, packs, monthlyCost: subscription + (packs?.cost ?? 0) };
}

/** Tier de menor custo para o uso por usuário · empate fica com o tier maior (mais folga). */
export function recommendSiaPlan(seats: number, perUserNeed: number, minPlan: SiaPlanId = 'basic'): SiaPlanEstimate | null {
  const estimates = SIA_PLANS
    .map((p) => estimateForPlan(p, seats, perUserNeed, minPlan))
    .filter((e): e is SiaPlanEstimate => e !== null);
  if (estimates.length === 0) return null;
  return estimates.reduce((best, e) => (e.monthlyCost <= best.monthlyCost ? e : best));
}

export interface SiaUpgradeSuggestion {
  next: SiaCreditPlan;
  reason: 'spend' | 'consumption';
}

/** Gasto com recarga no mês passa do que custaria o tier de cima no mesmo número de usuários,
    ou 25%+ dos usuários esgotaram a cota em 2 meses seguidos. */
export function upgradeSuggestion(plan: SiaCreditPlan, usage: SiaUsageData): SiaUpgradeSuggestion | null {
  const next = nextSiaPlan(plan.id);
  if (!next || next.pricePerSeat === null) return null;
  const extra = planMonthlyTotal(next, usage.seatsEnabled) - planMonthlyTotal(plan, usage.seatsEnabled);
  if (usage.packSpendThisCycle > 0 && usage.packSpendThisCycle >= extra) return { next, reason: 'spend' };
  const lastTwo = usage.previousMonths.slice(-2);
  if (lastTwo.length === 2 && lastTwo.every((m) => m.exhaustedShare >= 0.25)) return { next, reason: 'consumption' };
  return null;
}
