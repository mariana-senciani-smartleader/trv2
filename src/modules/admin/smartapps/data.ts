import type { SmartAppPlan as PlanType, SmartAppStatus as ProductStatus } from '@smartleader/ui';
import { toPricingPlans } from './smartboarding/plans';

export interface MediaItem {
  type: 'image' | 'video' | 'youtube';
  src: string;
  alt?: string;
}

export type PricingCtaVariant = 'primary' | 'outline' | 'success';

export interface PricingPlan {
  id: string;
  name: string;
  monthlyPrice: string;
  /** Mostra "a partir de" acima do valor (planos com valor mínimo/faixa). */
  priceFrom?: boolean;
  priceSecondary?: string;
  recommended?: boolean;
  ctaLabel: string;
  ctaVariant: PricingCtaVariant;
  tagline: string;
  features: string[];
  /** Selo do card · substitui o "Mais popular" padrão (ex: "Para começar"). */
  badge?: string;
  /** Lista "Não inclui" abaixo dos itens incluídos. */
  excludes?: string[];
  /** Destaque visual forte (borda de marca) · além do `recommended`. */
  featured?: boolean;
}

export type FeatureVisual =
  | 'bi' | 'code' | 'realtime' | 'monitor' | 'security' | 'sync'
  | 'insight' | 'game' | 'assistant' | 'shop'
  /* Pesquisas-specific visuals */
  | 'builder' | 'formats' | 'live' | 'emojis' | 'actionflow' | 'anon'
  /* Jornada-specific visuals */
  | 'avatar' | 'emblem' | 'leaderboard' | 'mission' | 'level' | 'liveFeed'
  /* Marketplace-specific visuals */
  | 'catalog' | 'coin' | 'redemption' | 'credits' | 'approval'
  /* SIA-specific visuals */
  | 'prompt' | 'brain'
  /* R&S-specific visuals */
  | 'rsJobAi' | 'rsStages' | 'rsExam' | 'rsReview' | 'rsApply' | 'rsFunnel'
  /* SmartBoarding-specific visuals */
  | 'sbDocs' | 'sbSign' | 'sbEsocial' | 'sbChecklist' | 'sbTrail' | 'sbFollowUp';

export interface SmartAppFeature {
  label: string;
  proOnly?: boolean;
  title?: string;
  description?: string;
  visual?: FeatureVisual;
}

/* ===================================================================
   Roadmap / cobertura por tema (R&S e futuros produtos por capacidade)
   Renderiza um mapa de capacidades agrupadas por tema. Cada item é
   "disponível agora" (check) ou "Em breve" (pill · soon=true). Sem data.
   =================================================================== */

export interface RoadmapItem {
  label: string;
  description?: string;
  /** true → capacidade ainda não disponível (selo "Em breve"). */
  soon?: boolean;
}

export interface RoadmapGroup {
  theme: string;
  /** Ícone do tema · nome de ícone Lucide (via LucideIcon map local). */
  icon: string;
  items: RoadmapItem[];
}

/** Item da faixa compacta de robustez/segurança (SSO, LGPD, uptime, etc). */
export interface TrustItem {
  label: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

/* ===================================================================
   Contracted-state data (API · Usage · Billing)
   Populated only for products that expose a post-contract experience
   (currently: Smart Connector API). Empty for others.
   =================================================================== */

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type EndpointStatus = 'active' | 'degraded' | 'down';

export interface EndpointParam {
  name: string;
  type: string;
  required?: boolean;
  description: string;
  example?: string;
}

export interface EndpointStatusCode {
  code: number;
  meaning: string;
}

export interface EndpointDocs {
  summary?: string;
  queryParams?: EndpointParam[];
  requestBody?: EndpointParam[];
  responseExample?: string;
  rateLimit?: string;
  statusCodes?: EndpointStatusCode[];
  notes?: string;
}

export interface ApiEndpoint {
  id: string;
  method: HttpMethod;
  path: string;
  description: string;
  status: EndpointStatus;
  lastCalledAt: string | null;
  docs?: EndpointDocs;
}

export interface ApiConfig {
  baseUrl: string;
  authType: 'bearer' | 'api-key';
  authHeaderName: string;
  tokenMasked: string;
  endpoints: ApiEndpoint[];
}

export interface DailyUsage {
  date: string;
  calls: number;
  errors: number;
}

export interface EndpointUsage {
  endpointId: string;
  totalCalls: number;
  totalErrors: number;
}

export interface UsageData {
  currentMonthCalls: number;
  currentMonthErrors: number;
  includedCalls: number;
  capCalls: number;
  dailyHistory: DailyUsage[];
  perEndpoint: EndpointUsage[];
}

export type BillingEntryType = 'subscription' | 'overage' | 'cap-purchase';
export type BillingStatus = 'paid' | 'pending' | 'failed';

export interface BillingEntry {
  id: string;
  date: string;
  type: BillingEntryType;
  description: string;
  amount: number;
  addedBy: string;
  status: BillingStatus;
  receiptUrl: string;
}

export interface CapPackage {
  id: string;
  name: string;
  additionalCalls: number;
  price: number;
  tagline: string;
}

export interface BillingData {
  statement: BillingEntry[];
  capPackages: CapPackage[];
}

/* --- Pesquisas · pay-as-you-go por convites -------------------------------
   Não há diferença de features entre faixas · o que muda é o volume de
   convites do mês, que define o preço por convite (ou um fixo no Enterprise).
   Cobrança é mensal (recibo), no modelo "paga pelo que usou". */
export interface InviteTier {
  id: string;
  name: string;
  minInvites: number;
  /** Teto da faixa · null = sem teto (Enterprise). */
  maxInvites: number | null;
  /** Preço por convite · null quando a faixa é valor fixo mensal. */
  pricePerInvite: number | null;
  /** Valor fixo/mês (Enterprise ilimitado). */
  flatMonthly?: number;
}

export interface InviteMonthUsage {
  month: string;
  invites: number;
  amount: number;
}

export interface InviteUsage {
  monthLabel: string;
  invitesThisMonth: number;
  currentTierId: string;
  /** Cobrança projetada do mês corrente. */
  projectedAmount: number;
  monthlyHistory: InviteMonthUsage[];
}

export interface InviteBillingEntry {
  id: string;
  monthLabel: string;
  invites: number;
  tierName: string;
  pricePerInvite: number | null;
  amount: number;
  status: BillingStatus;
  issuedAt: string;
}

export interface InvitePricingData {
  tiers: InviteTier[];
  usage: InviteUsage;
  statement: InviteBillingEntry[];
}

/* --- SmartBoarding · franquia anual de admissões ---------------------------
   O plano dá N admissões por ciclo de 12 meses, de uso livre. Acabou a
   franquia, o cliente contrata pacotes de admissões extras (modelo CAP do
   Connector). Franquia e valor do extra vêm do plano ativo (smartboarding/plans.ts). */
export interface AdmissionMonthUsage {
  /** Rótulo curto do mês (ex: "Out/25"). */
  month: string;
  admissions: number;
}

export interface AdmissionUsageData {
  cycleStart: string;
  cycleEnd: string;
  /** Admissões concluídas no ciclo. */
  used: number;
  /** Admissões em andamento (ainda não contam na franquia). */
  inProgress: number;
  /** Admissões extras contratadas via pacote no ciclo. */
  extraAdmissions: number;
  /** Quadro ativo · base da política de uso justo do Ilimitado (100%/ano). */
  activeHeadcount: number;
  monthlyHistory: AdmissionMonthUsage[];
}

export interface SmartAppProduct {
  id: string;
  name: string;
  description: string;
  plan: PlanType;
  status: ProductStatus;
  iconGradientFrom: string;
  iconGradientTo: string;
  accentColor?: string;
  gradientFrom: string;
  gradientTo: string;
  iconName: 'pesquisas' | 'marketplace' | 'jornada' | 'sia' | 'connector' | 'rs' | 'smartboarding';
  tagline: string;
  contentTitle: string;
  contentSubtitle?: string;
  contentBlocks: { text?: string; heading?: string }[];
  featuresTitle?: string;
  featuresSubtitle?: string;
  features: SmartAppFeature[];
  mediaItems?: MediaItem[];
  steps: string[];
  pricingPlans?: PricingPlan[];
  /** Copy da seção de planos · sobrescreve o default genérico do PricingSection
      (o default fala em grátis/Básico/PRO · produtos com outro modelo, ex R&S
      Essencial/Profissional/Enterprise, definem a própria). */
  pricingTitle?: string;
  pricingSubtitle?: string;
  faq?: FaqItem[];
  apiConfig?: ApiConfig;
  usageData?: UsageData;
  billingData?: BillingData;
  /** Pesquisas · pay-as-you-go por convites (faixas + uso + extrato mensal). */
  invitePricing?: InvitePricingData;
  /** R&S · mapa de capacidades por tema (disponível agora + Em breve). */
  roadmap?: RoadmapGroup[];
  /** R&S · faixa compacta de robustez/segurança (SSO, LGPD, OWASP, uptime). */
  trust?: TrustItem[];
  /** SmartBoarding · franquia anual de admissões · liga tabela comparativa,
      simulador e explicação da franquia na página, e a gestão de uso quando ativo. */
  admissionPricing?: boolean;
}

/* Deterministic seed for the Smart Connector daily usage history — keeps
   the chart stable across renders without needing Math.random. */
function buildDailyHistory(): DailyUsage[] {
  const base = new Date('2026-04-17T00:00:00Z');
  const history: DailyUsage[] = [];
  const totalDays = 365;
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(d.getDate() - i);
    /* daysAgo = i (0 = today). We build a rich curve so each range slice
       (5D/1M/3M/6M/1A) reveals a distinct visual character:
       - Strong weekly weekend dip (visible on 1M)
       - Mid-period valley ~60 days ago (visible on 3M)
       - Seasonal slowdown ~200 days ago (visible on 6M)
       - Gentle adoption growth with a ramp at ~300 days ago (visible on 1A) */
    const dow = d.getUTCDay();
    const weekly = Math.cos(i / (7 / (2 * Math.PI))) * 35;
    const monthly = Math.sin(i / 11) * 70;
    const midValley = Math.exp(-Math.pow((i - 60) / 18, 2)) * -160;
    const seasonalDip = Math.exp(-Math.pow((i - 200) / 35, 2)) * -140;
    const growthRamp = Math.exp(-Math.pow((i - 300) / 40, 2)) * 90;
    const baseline = 320;
    const drift = -0.25 * i;
    const weekendDip = dow === 0 || dow === 6 ? -60 : 0;
    const calls = Math.max(
      40,
      Math.round(baseline + drift + weekly + monthly + midValley + seasonalDip + growthRamp + weekendDip),
    );
    const errorSpike = i % 29 === 0 ? 4 : 0;
    const errors = Math.max(0, Math.round(calls * 0.0045 + errorSpike));
    history.push({ date: d.toISOString().slice(0, 10), calls, errors });
  }
  return history;
}

export const SMART_APPS: SmartAppProduct[] = [
  {
    id: 'pesquisas',
    name: 'Pesquisas',
    description: 'A solução inovadora para impulsionar o engajamento e motivação dos seus colaboradores!',
    plan: 'pro',
    status: 'default',
    iconGradientFrom: '#f79009',
    iconGradientTo: '#ef6820',
    gradientFrom: '#1570ef',
    gradientTo: '#1849a9',
    iconName: 'pesquisas',
    tagline: 'Descubra como seus colaboradores estão se sentindo e tome decisões baseadas em dados.',
    contentTitle: 'Experimente o Básico, Alcance o Pro!',
    contentSubtitle:
      'Pesquisas ilimitadas com modelos prontos pra rodar em minutos. Da criação ao plano de ação, transforme o que sua equipe responde em decisões que movem o engajamento.',
    featuresTitle: 'Tudo que você precisa pra ouvir sua equipe',
    featuresSubtitle: 'Da criação ao plano de ação. Transforme respostas em decisões que movem o engajamento.',
    contentBlocks: [
      { text: 'Você já deu o primeiro passo, mas por que parar por aqui? Com o Plano Pro, você desbloqueia pesquisas ilimitadas para entender o que realmente move sua equipe.' },
      { text: 'Descubra como eles estão se sentindo hoje, amanhã e sempre que precisar!' },
      { text: 'Enquanto o Plano Básico oferece uma amostra valiosa, o Plano Pro vai muito além:' },
      { heading: '8 tipos de pesquisa em uma plataforma' },
      { text: 'Clima, Pulse/Sentimentos, e-NPS/NPS, Preferência, Engajamento, Satisfação, Psicossocial (NR-1) e Entrevista de Desligamento. Todas com modelos prontos e prontas para rodar em minutos.' },
      { heading: 'Pesquisa Psicossocial conforme a NR-1' },
      { text: 'Identifique riscos psicossociais no trabalho com um questionário atualizado conforme a Norma Regulamentadora 1, vigente desde 25 de maio de 2025.' },
      { heading: 'Planos de ação' },
      { text: 'Desenvolva estratégias personalizadas com base nos resultados das pesquisas e melhore a performance da sua equipe.' },
      { heading: 'Pesquisa externa' },
      { text: 'Centralize no Smartleader a escuta de quem não acessa a plataforma no dia a dia: ex-colaboradores, candidatos, fornecedores, clientes, parceiros ou participantes de projetos específicos. Crie a pesquisa, envie convites automáticos e acompanhe os resultados na plataforma, sem formulários soltos, planilhas manuais ou controles paralelos.' },
      { heading: 'Pesquisa de desligamento (offboarding)' },
      { text: 'O uso mais comum é a pesquisa de desligamento (offboarding): entenda os motivos de saída e identifique padrões de gestão, clima, liderança, carreira e cultura, gerando insumos para reduzir turnover e melhorar a experiência dos colaboradores.' },
    ],
    features: [
      {
        label: 'Pesquisas personalizadas com templates prontos',
        title: 'Pesquisas personalizadas',
        description: 'Crie do zero com múltipla escolha, escalas, texto livre e lógica condicional. Ou comece pelos 7 templates prontos, incluindo a Psicossocial baseada na NR-1.',
        visual: 'builder',
      },
      {
        label: '8 formatos: Clima, Pulse, e-NPS, Preferência, Engajamento, Satisfação, Psicossocial, Entrevista de Desligamento',
        title: '8 formatos de pesquisa',
        description: 'Clima, Pulse/Sentimentos, e-NPS/NPS, Preferência, Engajamento, Satisfação, Psicossocial (NR-1) e Entrevista de Desligamento. Tudo em uma única plataforma, sem troca de ferramenta.',
        visual: 'formats',
      },
      {
        label: 'Respostas e engajamento em tempo real',
        title: 'Respostas em tempo real',
        description: 'Acompanhe a taxa de participação e as respostas conforme os colaboradores enviam. Dashboards ao vivo, sem espera pelo fim do ciclo.',
        visual: 'live',
      },
      {
        label: 'Emojis animados que engajam respondentes',
        title: 'Emojis que engajam',
        description: 'Escalas com emojis animados substituem notas numéricas frias. Respostas mais rápidas, intuitivas e com maior taxa de conclusão.',
        visual: 'emojis',
      },
      {
        label: 'Planos de Ação derivados dos resultados',
        title: 'Planos de Ação integrados',
        description: 'Cada resultado crítico vira um plano de ação com responsável, prazo e progresso. Fechando o ciclo entre insight e execução.',
        visual: 'actionflow',
      },
      {
        label: 'Anonimato protegido por design',
        title: 'Anonimato garantido',
        description: 'Respostas anônimas com agregação segura. Áreas com menos de 5 respondentes não são divulgadas, preservando a privacidade individual.',
        visual: 'anon',
      },
      { label: 'Pesquisas de Clima ilimitadas', proOnly: true },
      { label: 'Pesquisas Pulse/Sentimentos ilimitadas', proOnly: true },
      { label: 'Pesquisas e-NPS/NPS ilimitadas', proOnly: true },
      { label: 'Pesquisas de Preferência ilimitadas', proOnly: true },
      { label: 'Pesquisas de Engajamento ilimitadas', proOnly: true },
      { label: 'Pesquisas de Satisfação ilimitadas', proOnly: true },
      { label: 'Pesquisa Psicossocial (NR-1) ilimitada', proOnly: true },
      { label: 'Distribuição externa ilimitada', proOnly: true },
      { label: 'Questões condicionais avançadas', proOnly: true },
      { label: 'Gestão avançada de Planos de Ação', proOnly: true },
    ],
    mediaItems: [
      {
        type: 'image',
        src: '/assets/images/smartapps/pesquisas/climate-dashboard.svg',
        alt: 'Dashboard de pesquisas com Clima Anual, Pulse Q2 e e-NPS em andamento',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/pesquisas/pulse-survey.svg',
        alt: 'Interface de pesquisa Pulse com escala de emoji e respostas em tempo real',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/pesquisas/engagement-report.svg',
        alt: 'Relatório de engajamento com notas por dimensão, e-NPS e benchmark do setor',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/pesquisas/action-plans.svg',
        alt: 'Quadro de planos de ação derivados das pesquisas com responsáveis e prazos',
      },
    ],
    steps: [
      'Configure sua primeira pesquisa em minutos',
      'Convide seus colaboradores para participar',
      'Analise os resultados e crie planos de ação',
    ],
    pricingPlans: [
      {
        id: 'basic',
        name: 'Basic',
        monthlyPrice: 'R$ 240',
        priceFrom: true,
        priceSecondary: 'mínimo · até 99 convites/mês · R$ 8,00 por convite',
        ctaLabel: 'Ativar',
        ctaVariant: 'outline',
        tagline: 'Para começar a ouvir o time · você paga no mínimo o valor de 30 convites, mesmo usando menos.',
        features: [],
      },
      {
        id: 'starter',
        name: 'Starter',
        monthlyPrice: 'R$ 792',
        priceFrom: true,
        priceSecondary: 'mínimo · 100 a 300 convites/mês · R$ 7,92 por convite',
        ctaLabel: 'Ativar',
        ctaVariant: 'outline',
        tagline: 'Para escutas recorrentes · mínimo de 100 convites, com preço por convite menor.',
        features: [],
      },
      {
        id: 'growth',
        name: 'Growth',
        monthlyPrice: 'R$ 2.350,81',
        priceFrom: true,
        priceSecondary: 'mínimo · 301 a 1.000 convites/mês · R$ 7,81 por convite',
        recommended: true,
        ctaLabel: 'Ativar',
        ctaVariant: 'primary',
        tagline: 'Para operações com escuta em volume · melhor preço por convite, mínimo de 301.',
        features: [],
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        monthlyPrice: 'R$ 9.500',
        priceSecondary: 'convites ilimitados · valor fixo mensal',
        ctaLabel: 'Falar com consultor',
        ctaVariant: 'outline',
        tagline: 'Para grandes volumes · convites ilimitados por um valor fixo, acima de 1.000/mês.',
        features: [],
      },
    ],
    invitePricing: {
      tiers: [
        { id: 'basic', name: 'Basic', minInvites: 1, maxInvites: 99, pricePerInvite: 8.0 },
        { id: 'starter', name: 'Starter', minInvites: 100, maxInvites: 300, pricePerInvite: 7.92 },
        { id: 'growth', name: 'Growth', minInvites: 301, maxInvites: 1000, pricePerInvite: 7.81 },
        {
          id: 'enterprise',
          name: 'Enterprise ilimitado',
          minInvites: 1001,
          maxInvites: null,
          pricePerInvite: null,
          flatMonthly: 9500,
        },
      ],
      usage: {
        monthLabel: 'Junho de 2026',
        invitesThisMonth: 342,
        currentTierId: 'growth',
        projectedAmount: 2671.02,
        monthlyHistory: [
          { month: 'Jan/26', invites: 80, amount: 640.0 },
          { month: 'Fev/26', invites: 150, amount: 1188.0 },
          { month: 'Mar/26', invites: 95, amount: 760.0 },
          { month: 'Abr/26', invites: 420, amount: 3280.2 },
          { month: 'Mai/26', invites: 310, amount: 2421.1 },
          { month: 'Jun/26', invites: 342, amount: 2671.02 },
        ],
      },
      statement: [
        { id: 'inv-2026-05', monthLabel: 'Maio de 2026', invites: 310, tierName: 'Growth', pricePerInvite: 7.81, amount: 2421.1, status: 'pending', issuedAt: '2026-06-01' },
        { id: 'inv-2026-04', monthLabel: 'Abril de 2026', invites: 420, tierName: 'Growth', pricePerInvite: 7.81, amount: 3280.2, status: 'paid', issuedAt: '2026-05-01' },
        { id: 'inv-2026-03', monthLabel: 'Março de 2026', invites: 95, tierName: 'Basic', pricePerInvite: 8.0, amount: 760.0, status: 'paid', issuedAt: '2026-04-01' },
        { id: 'inv-2026-02', monthLabel: 'Fevereiro de 2026', invites: 150, tierName: 'Starter', pricePerInvite: 7.92, amount: 1188.0, status: 'paid', issuedAt: '2026-03-01' },
        { id: 'inv-2026-01', monthLabel: 'Janeiro de 2026', invites: 80, tierName: 'Basic', pricePerInvite: 8.0, amount: 640.0, status: 'paid', issuedAt: '2026-02-01' },
      ],
    },
    faq: [
      {
        question: 'Como funciona a contratação?',
        answer: 'Ao clicar em Contratar, o acesso ao Plano Pro é liberado automaticamente e a cobrança entra no próximo ciclo. Você pode criar sua primeira pesquisa no mesmo dia, sem esperar.',
      },
      {
        question: 'Como o anonimato é garantido?',
        answer: 'As respostas são armazenadas separadas da identidade do respondente e só aparecem agregadas por área, cargo ou grupo. Áreas com menos de 5 respondentes não têm resultado publicado, impedindo a identificação por cruzamento.',
      },
      {
        question: 'Quais tipos de pesquisa eu posso criar?',
        answer: '8 tipos prontos: Clima, Pulse/Sentimentos, e-NPS/NPS, Preferência, Engajamento, Satisfação, Psicossocial (baseada na NR-1) e Entrevista de Desligamento. Todas com modelos exclusivos Smartleader, editáveis ou usados como estão. Qualquer uma pode ser distribuída internamente ou via link externo.',
      },
      {
        question: 'Posso enviar pesquisas para pessoas fora da empresa?',
        answer: 'Sim. Qualquer um dos 8 tipos pode ser distribuído via link externo com proteção anti-duplicação. Centraliza a escuta de quem não acessa a plataforma no dia a dia: ex-colaboradores, candidatos, fornecedores, clientes internos e parceiros, sem depender de formulários soltos ou planilhas.',
      },
      {
        question: 'Dá para fazer pesquisa de desligamento (offboarding)?',
        answer: 'Sim, é um dos principais usos da pesquisa externa. A Entrevista de Desligamento ajuda a entender os motivos de saída e a identificar padrões de gestão, clima, liderança, carreira e cultura, gerando insumos para reduzir turnover. Além do offboarding, dá para usar com candidatos, satisfação de clientes internos, feedback de treinamentos e diagnósticos com públicos externos.',
      },
      {
        question: 'Como os planos de ação são criados?',
        answer: 'Ao identificar um resultado crítico (nota abaixo do limiar, queda entre ciclos ou área com atenção), você registra um plano de ação com responsável, prazo e marcos de progresso. O status fica visível no dashboard e serve de base para o próximo ciclo.',
      },
      {
        question: 'Tem limite de pesquisas por mês?',
        answer: 'O Plano Básico inclui uma amostra inicial para conhecer a plataforma. O Plano Pro desbloqueia pesquisas ilimitadas em todos os 8 formatos (Clima, Pulse, e-NPS, Preferência, Engajamento, Satisfação, Psicossocial e Entrevista de Desligamento), sem teto mensal.',
      },
      {
        question: 'Posso personalizar as perguntas?',
        answer: 'Sim. Você cria perguntas do zero com múltipla escolha, escalas numéricas, escalas com emojis, texto livre e lógica condicional (mostrar pergunta só se a anterior tiver X resposta). Templates prontos de todos os 8 tipos (Clima, Pulse, e-NPS, Preferência, Engajamento, Satisfação, Psicossocial e Entrevista de Desligamento) aceleram a criação.',
      },
      {
        question: 'Os resultados aparecem em tempo real?',
        answer: 'Sim. Conforme os colaboradores respondem, o dashboard atualiza automaticamente com taxa de participação, distribuição de respostas e indicadores agregados. Você não precisa esperar o fim do ciclo para começar a agir.',
      },
    ],
  },
  {
    id: 'jornada',
    name: 'Jornada',
    description: 'Aumente o engajamento das atividades de gestão com a Jornada Gamificada Smartleader!',
    plan: 'pro',
    status: 'default',
    iconGradientFrom: '#a855f7',
    iconGradientTo: '#ec4899',
    accentColor: '#a855f7',
    gradientFrom: '#7c3aed',
    gradientTo: '#c026d3',
    iconName: 'jornada',
    tagline: 'Transforme as tarefas diárias em missões gamificadas com avatares, emblemas, ranking e SmartCoin (ou o nome que sua empresa quiser dar à moeda) trocável por recompensas no Marketplace.',
    contentTitle: 'Dê um play na sua gestão!',
    contentSubtitle: 'Missões gamificadas conectadas aos módulos do Smartleader · avatares, emblemas, ranking em tempo real e SmartCoin trocável por recompensas no Marketplace.',
    featuresTitle: 'Gamificação completa para engajar liderança e colaboradores',
    featuresSubtitle: 'Avatares, emblemas, missões conectadas aos módulos, ranking e SmartCoin trocável por recompensas. Cada ação da rotina vira XP e engajamento real.',
    contentBlocks: [
      { text: 'Imagine transformar a rotina da liderança e dos colaboradores numa jornada com missões, emblemas, ranking e recompensas reais. O Módulo Jornada faz isso acontecer em poucos passos · sem código, sem ferramenta externa, sem sair do Smartleader.' },

      { heading: 'Comece grátis, escale no PRO' },
      { text: 'O Plano Básico é 100% gratuito · 1 jornada ativa, até 10 usuários, avatares e emblemas prontos. Quando o time crescer, o PRO libera jornadas e usuários ilimitados, missões personalizadas sem teto, flag de evidência obrigatória e conexão completa com o Marketplace.' },

      { heading: 'Ciclos temáticos no ritmo da sua empresa' },
      { text: 'Organize a jornada em ciclos do tamanho que fizer sentido · bimestre, trimestre, semestre, anual, ou o período que a empresa quiser · e dê um tema pra cada rodada (Liderança, Execução, Colaboração, Inovação). No fim de cada ciclo o ranking zera e uma nova jornada começa, dando chance pra quem entrou depois e mantendo a competição sempre fresca.' },

      { heading: 'Evolui com você, sem custo adicional' },
      { text: 'No Plano PRO toda nova funcionalidade do módulo entra automaticamente na sua conta · sem upgrade, sem renegociação de contrato. A Jornada cresce junto com o Smartleader e você tem acesso à versão mais recente desde o dia 1.' },
    ],
    features: [
      {
        label: 'Avatares com linguagem visual de game · mais de 30 personagens exclusivos',
        title: 'Avatares com cara de game',
        description: 'Biblioteca de mais de 30 personagens exclusivos desenhados com a mesma linguagem visual dos jogos que o time joga fora do trabalho · volume, cor saturada e expressividade que convidam a entrar na jornada. Cada colaborador escolhe o seu e esse avatar o representa no ranking, nas missões e nas conquistas do time.',
        visual: 'avatar',
      },
      {
        label: 'Emblemas de conquista por missão cumprida',
        title: 'Emblemas que contam história',
        description: 'Cada missão concluída libera um emblema único. O colaborador constrói uma coleção pessoal, visível no perfil, que mostra a jornada dele ao longo dos ciclos.',
        visual: 'emblem',
      },
      {
        label: 'Ranking dinâmico com níveis e halo de destaque',
        title: 'Ranking dos Jogadores',
        description: 'Tabela de ranking com nível, missões concluídas, SmartCoin acumulada e engajamento percentual. O topo ganha halo neon e status visível pra todo o time.',
        visual: 'leaderboard',
      },
      {
        label: 'Biblioteca pronta + missões customizadas pela empresa',
        title: 'Missões que conectam módulos',
        description: 'Biblioteca pronta conectada a 9 módulos do Smartleader · ou missões personalizadas pela empresa com emblema, valor e flags de liderança e evidência obrigatória.',
        visual: 'mission',
      },
      {
        label: 'Níveis progressivos + SmartCoin personalizável → Marketplace',
        title: 'Níveis, moeda própria e recompensa real',
        description: 'Sistema N1 a N10 e SmartCoin a cada missão · moeda com nome personalizável pela empresa, trocada no Marketplace por recompensas reais.',
        visual: 'level',
      },
      {
        label: 'Feed de conquistas em tempo real no dashboard',
        title: 'Conquistas ao vivo',
        description: 'Toda missão concluída entra num feed público · o time inteiro vê quem desbloqueou qual emblema e quantos pontos ganhou. Pressão social positiva, sem notificação invasiva.',
        visual: 'liveFeed',
      },
      { label: 'Jornadas ilimitadas em qualquer período (bimestre, trimestre, semestre, anual)', proOnly: true },
      { label: 'Usuários ilimitados na jornada', proOnly: true },
      { label: 'SmartCoin trocável no Marketplace por recompensas reais', proOnly: true },
      { label: 'Nome da moeda personalizável pela empresa (SmartCoin, EsquiCoin, ou o que fizer sentido)', proOnly: true },
      { label: 'Biblioteca completa com 30+ avatares em linguagem de game', proOnly: true },
      { label: 'Missões personalizadas ilimitadas · criar com emblema, SmartCoin e evidência obrigatória', proOnly: true },
      { label: 'Missões exclusivas para líderes e flag de evidência obrigatória', proOnly: true },
      { label: 'Conexão automática com 9 módulos (Login, Perfil, Metas, Feedback, PDI, Treinamento, Desempenho, Início, Personalizadas)', proOnly: true },
      { label: 'Dashboard de engajamento e jogadores online em tempo real', proOnly: true },
      { label: 'Novas funcionalidades do módulo sem custo adicional', proOnly: true },
    ],
    mediaItems: [
      {
        type: 'image',
        src: '/assets/images/smartapps/jornada/player-profile.svg',
        alt: 'Perfil gamificado do colaborador com nível N2 Explorador, ranking 1°, progresso 100% e 9 emblemas conquistados',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/jornada/leaderboard.svg',
        alt: 'Ranking dos Jogadores do trimestre com cinco colaboradores, níveis em cristal hexagonal, missões, SmartCoin e barras de engajamento',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/jornada/missions.svg',
        alt: 'Tabela de missões com progresso 100%, SmartCoin, emblemas coloridos, status Concluída e paginação',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/jornada/avatar-selector.svg',
        alt: 'Modal de seleção com grid de avatares em linguagem de game e botão Selecionar em gradient violeta-pink',
      },
    ],
    steps: [
      'Crie sua primeira jornada e defina o período e tema do ciclo',
      'Configure missões e recompensas alinhadas às metas do time',
      'Acompanhe ranking, conquistas e engajamento em tempo real',
    ],
    faq: [
      {
        question: 'O que é a Jornada Gamificada Smartleader?',
        answer: 'É um módulo que transforma as tarefas diárias da liderança e dos colaboradores em missões de um jogo. Cada ação nos módulos do Smartleader gera XP e SmartCoin, cada missão completada libera um emblema, e o time aparece num ranking dinâmico. A gestão do dia a dia vira uma experiência visual e engajante, com recompensas reais no Marketplace.',
      },
      {
        question: 'Como o colaborador ganha pontos e emblemas?',
        answer: 'Completando missões. Há duas fontes: (1) biblioteca pronta de missões organizadas por módulo · Login, Perfil Individual, Metas, Feedback, PDI, Treinamento, Desempenho, Início · que são contabilizadas automaticamente conforme o colaborador usa o Smartleader; (2) missões personalizadas criadas pela empresa pra metas próprias. Cada conclusão libera SmartCoin e o emblema configurado.',
      },
      {
        question: 'O que é SmartCoin e pra que serve?',
        answer: 'SmartCoin é a moeda padrão da Jornada · cada missão concluída gera SmartCoin proporcional à dificuldade configurada. O colaborador acumula ao longo do ciclo (bimestre, trimestre, semestre, anual · o período que a empresa definiu) e troca no SmartApp Marketplace por produtos, folgas, vouchers, cursos e reconhecimentos cadastrados pela empresa.',
      },
      {
        question: 'Posso renomear a moeda pra uma identidade própria?',
        answer: 'Sim · a empresa personaliza o nome da moeda pra refletir sua cultura. No lugar de SmartCoin, o time pode ver EsquiCoin, PontoAlfa, BravoDollar, SuperCoin ou qualquer outro nome que faça sentido. Um toque de identidade que transforma a gamificação em linguagem própria da organização.',
      },
      {
        question: 'A Jornada se conecta automaticamente com os outros módulos?',
        answer: 'Sim. Missões prontas leem eventos nos outros módulos do Smartleader sem o colaborador precisar marcar nada: acessar o sistema (Login), incluir foto no Perfil, criar/aprovar metas, solicitar/assinar feedback, cadastrar PDI, fazer trilhas de Treinamento, realizar Avaliações Expressas/Autoavaliação (Desempenho), reagir/comentar/responder enquetes no Início. O contador atualiza em tempo real.',
      },
      {
        question: 'Como crio missões personalizadas pra minha empresa?',
        answer: 'No painel da Jornada, clique em "Criar missão personalizada". O modal pede: upload do emblema (PNG/SVG com arte da empresa), nome, descrição, link opcional (ex.: vídeo tutorial), valor em SmartCoin, e duas flags · "Missão exclusiva para líderes" (limita quem pode concluir) e "Anexo de evidência obrigatório" (exige comprovante antes de liberar pontos). Zero código, só upload e formulário.',
      },
      {
        question: 'Como funcionam os ciclos temáticos?',
        answer: 'A jornada é organizada em ciclos com período definido pela empresa · bimestre, trimestre, semestre, anual ou qualquer duração que faça sentido pro time. Cada ciclo pode ter um tema (Liderança, Execução, Colaboração, Inovação) que orienta as missões principais. No fim do ciclo, o ranking é zerado e o próximo começa · isso mantém a competição fresca e dá chance pra quem entrou depois.',
      },
      {
        question: 'Qual a diferença entre o Plano Básico e o PRO?',
        answer: 'O Básico é 100% gratuito · inclui 1 jornada, até 10 usuários, avatares/emblemas/ranking/níveis e missões limitadas. O PRO libera jornadas ilimitadas, usuários ilimitados, biblioteca completa de avatares, missões personalizadas sem limite (com evidência obrigatória e exclusividade de liderança), SmartCoin integrada ao Marketplace e todas as novas funcionalidades sem custo adicional.',
      },
      {
        question: 'Como ver o ranking e jogadores online?',
        answer: 'O dashboard da Jornada mostra o Ranking dos Jogadores (com nível em cristal hexagonal, missões concluídas, SmartCoin acumulada e barra de engajamento percentual), o feed de Conquistas dos Jogadores em tempo real e o painel de Jogadores Online (quem está ativo agora). Tudo visível pro time inteiro, criando pressão social positiva.',
      },
    ],
    pricingPlans: [
      {
        id: 'basic',
        name: 'Plano Básico',
        monthlyPrice: 'Grátis',
        priceSecondary: 'sem cartão de crédito',
        ctaLabel: 'Plano ativo',
        ctaVariant: 'success',
        tagline: 'Comece a gamificar o time hoje mesmo · 1 jornada, até 10 usuários, avatares e emblemas prontos.',
        features: [
          '1 jornada ativa',
          'Até 10 usuários',
          'Biblioteca pronta de avatares e emblemas',
          'Ranking dinâmico com níveis (N1 a N10)',
          'Missões da biblioteca conectadas com os módulos do Smartleader',
          'Feed de conquistas em tempo real',
        ],
      },
      {
        id: 'pro',
        name: 'Plano PRO',
        monthlyPrice: 'Sob consulta',
        priceSecondary: 'preço ajustado ao tamanho da operação',
        recommended: true,
        ctaLabel: 'Falar com consultor',
        ctaVariant: 'primary',
        tagline: 'Libere a Jornada em potência total · ilimitado, customizável e conectado ao Marketplace.',
        features: [
          'Inclui tudo do Básico, e mais:',
          'Jornadas e usuários ilimitados',
          'Biblioteca completa com 30+ avatares em linguagem de game',
          'Missões personalizadas ilimitadas · emblema, SmartCoin e evidência obrigatória',
          'Missões exclusivas para líderes',
          'SmartCoin trocável no Marketplace por recompensas reais',
          'Nome da moeda personalizável pela empresa',
          'Dashboard de engajamento e jogadores online em tempo real',
          'Novas funcionalidades sem custo adicional',
        ],
      },
    ],
  },
  {
    id: 'marketplace',
    name: 'Marketplace',
    description: 'Programa de recompensas personalizado para seus colaboradores trocarem pontos por produtos e benefícios.',
    plan: 'basic',
    status: 'default',
    iconGradientFrom: '#17b26a',
    iconGradientTo: '#079455',
    accentColor: '#17b26a',
    gradientFrom: '#f79009',
    gradientTo: '#ef6820',
    iconName: 'marketplace',
    tagline: 'Programa de recompensas com cara de Marketplace · catálogo com variações, moeda com mascote próprio e saldo que vem automático da Jornada. O colaborador escolhe, pede, recebe · sem planilha no meio do caminho.',
    contentTitle: 'Recompense quem faz a diferença!',
    contentSubtitle: 'Catálogo com variações, moeda com mascote próprio e saldo automático da Jornada · recompensa com cara de Marketplace.',
    featuresTitle: 'Tudo que você precisa pra operar um programa de recompensas de verdade',
    featuresSubtitle: 'Catálogo com variações (cor × tamanho), 3 tipos de frete, fluxo de aprovação de pedidos, moeda com mascote personalizável e extrato completo de movimentações. 6 abas de gestão, zero planilha paralela.',
    contentBlocks: [
      { text: 'O Marketplace é a ponta final do engajamento · onde cada moeda ganha uma razão pra existir. Com 6 abas de gestão (Prêmios, Categorias, Pedidos, Colaboradores, Movimentações e Relatórios), toggle global de ativação e um catálogo com cara de Marketplace real, você monta o programa de recompensas da sua empresa sem ferramenta externa, sem spreadsheet, sem cupom perdido na gaveta.' },

      { heading: 'Tudo que você precisa pra operar um programa de recompensas de verdade' },
      { text: 'Catálogo com variações (cor × tamanho), 3 tipos de frete, fluxo de aprovação de pedidos, moeda com mascote personalizável e extrato completo de movimentações. 6 abas de gestão, zero planilha paralela.' },

      { heading: 'Catálogo com variações · Marketplace de verdade' },
      { text: 'Não é lista simples de prêmios · é catálogo com variações de cor × tamanho (ou qualquer categoria customizada), estoque por combinação, produto em destaque, 3 tipos de frete (Empresa/Interno, Terceiro, Ambos) e limite de resgate por colaborador. O colaborador navega, favorita, adiciona ao carrinho e resgata · exatamente como em qualquer vitrine moderna.' },

      { heading: 'Saldo automático · zero planilha' },
      { text: 'O Marketplace lê em tempo real a moeda gerada na Jornada · cada missão concluída já cai como saldo na carteira do colaborador, sem lançamento manual. E ainda tem extrato completo de movimentações (Crédito de Missão, Resgate, bônus manual), pedidos com status claro (Aberto · Aceito · Negado) e relatórios · o RH enxerga o fluxo de moeda inteiro dentro do próprio módulo.' },
    ],
    features: [
      {
        label: 'Catálogo com variações · cor × tamanho, estoque por combinação',
        title: 'Seus prêmios com cara de produto de verdade',
        description: 'Cada prêmio vira um produto completo · variações de cor e tamanho, múltiplas imagens em qualidade de vitrine, estoque e preço independentes por SKU. O colaborador escolhe sua recompensa com o mesmo prazer de uma loja online · cada conquista vira escolha real, não brinde genérico no balcão do RH.',
        visual: 'catalog',
      },
      {
        label: 'Moeda com mascote da sua empresa · esquilo padrão ou upload próprio',
        title: 'Identidade na moeda, saldo automático na carteira',
        description: 'Escolha a moeda padrão (com mascote de esquilo dourado pronto pra uso) ou faça upload do símbolo da sua empresa. Nomeie como quiser · SmartCoin, EsquiCoin, BravoDollar. Cada missão na Jornada credita automaticamente no saldo do colaborador · o Marketplace lê em tempo real, sem delay, sem lançamento manual.',
        visual: 'coin',
      },
      {
        label: 'Fluxo de aprovação de pedidos · Aberto · Aceito · Negado, com rastreabilidade total',
        title: 'Fluxo de pedidos rastreável',
        description: 'Cada pedido nasce em "Aberto" (aguardando validação) e vira "Aceito" (aprovado pelo líder ou RH) ou "Negado". O colaborador acompanha o status em tempo real no histórico · o admin filtra a aba Pedidos por status e vê cargo, área, unidade, endereço de entrega e data. Sem e-mail perdido, sem spreadsheet paralelo.',
        visual: 'approval',
      },
      {
        label: 'Crédito automático (Jornada) + manual (líder reconhece pontual)',
        title: 'Dois caminhos convivendo na mesma carteira',
        description: 'A Jornada gera moeda de forma contínua · cada missão completa credita automaticamente. Mas a liderança também credita manualmente pra reconhecimentos pontuais (um atendimento excepcional, uma ajuda espontânea). Os dois fluxos aparecem juntos no extrato, com tipo (Missão de jornada / Resgate / Crédito manual) e motivo.',
        visual: 'credits',
      },
      {
        label: 'Extrato de movimentações · saldo + entradas + saídas, por colaborador',
        title: 'Aba Movimentações · dashboard financeiro da moeda',
        description: 'Linha por colaborador com saldo atual + cada movimentação colorida (+ verde / − vermelho), período, tipo, status do pedido, status da entrega e motivo. Filtros por data. Tudo exportável na aba Relatórios · o RH enxerga o fluxo inteiro de moeda sem abrir planilha.',
        visual: 'redemption',
      },
      { label: 'Toggle global · ative ou desative o Marketplace pros colaboradores num clique' },
      { label: 'Usuários ilimitados · toda a empresa no mesmo Marketplace' },
      { label: 'Categorias customizáveis · Cor, Tamanho, Voltagem, ou qualquer dimensão sua' },
      { label: '3 tipos de frete configuráveis · Empresa/Interno, Terceiro, Ambos', proOnly: true },
      { label: 'Limite de resgate por colaborador · evita concentração de prêmios', proOnly: true },
      { label: 'Produto em destaque · fixa os prêmios mais desejados no topo do catálogo', proOnly: true },
      { label: 'Criação de produtos ilimitada · catálogo do tamanho da sua operação', proOnly: true },
      { label: 'Upload de imagens com qualidade de Marketplace · múltiplas fotos por variação', proOnly: true },
      { label: 'Integração automática com a Jornada · saldo em tempo real', proOnly: true },
      { label: 'Nome + símbolo da moeda personalizáveis · mascote próprio ou esquilo padrão', proOnly: true },
      { label: 'Colaborador com Favoritos, Carrinho e Histórico · experiência de Marketplace', proOnly: true },
      { label: 'Treinamento do módulo pelo time Smartleader', proOnly: true },
      { label: 'Novas funcionalidades sem custo adicional', proOnly: true },
    ],
    mediaItems: [
      {
        type: 'image',
        src: '/assets/images/smartapps/marketplace/catalog-colaborador.svg',
        alt: 'Vitrine do colaborador · saudação com saldo em SmartCoin e catálogo de prêmios corporativos (cursos, headset, day off, vale-alimentação)',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/marketplace/moeda-esquilo.svg',
        alt: 'Modal de configuração da moeda com SmartCoin padrão e opção de upload de símbolo próprio',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/marketplace/variacoes-wizard.svg',
        alt: 'Modal do wizard de cadastro de produto · variações cor × tamanho com tabela de combinações geradas automaticamente',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/marketplace/movimentacoes.svg',
        alt: 'Aba Movimentações · extrato por colaborador com saldos, entradas de missão da Jornada e resgates',
      },
    ],
    steps: [
      'Configure a moeda (nome + mascote) e ative o Marketplace pros colaboradores',
      'Cadastre prêmios com variações, categorias, frete e limite de resgate',
      'Acompanhe pedidos Aberto → Aceito/Negado e o extrato de movimentações em tempo real',
    ],
    faq: [
      {
        question: 'Como funciona o Marketplace de prêmios?',
        answer: 'É um programa de recompensas com cara de Marketplace dentro do Smartleader. Tem 6 abas de gestão · Prêmios (catálogo), Categorias (Cor, Tamanho, qualquer dimensão), Pedidos (workflow Aberto → Aceito/Negado), Colaboradores (saldo e perfil), Movimentações (extrato completo) e Relatórios. O colaborador entra num catálogo tipo vitrine com Favoritos, Carrinho e Histórico · escolhe, pede, acompanha o status.',
      },
      {
        question: 'Qual a integração com a Jornada?',
        answer: 'O saldo é automático. Cada missão concluída na Jornada gera moeda que entra direto na carteira do colaborador · o Marketplace lê esse saldo em tempo real, sem lançamento manual, sem delay. Na aba Movimentações você vê cada entrada marcada como "Missão de jornada" e cada saída como "Resgate". Quem não contrata a Jornada também usa o Marketplace · nesse caso o crédito acontece só pela via manual.',
      },
      {
        question: 'O catálogo suporta variações (cor, tamanho, voltagem)?',
        answer: 'Sim · o cadastro tem um passo dedicado a variações. Você define as categorias (Cor, Tamanho, ou qualquer dimensão customizada), lista os valores (Azul, Vermelho · P, M, G) e clica em "Gerar todas as combinações" · o sistema cria cada SKU com valor, estoque e quantidade mínima próprios. Upload de imagens distintas por variação, qualidade de vitrine de Marketplace.',
      },
      {
        question: 'Posso vender produtos físicos, digitais e intangíveis?',
        answer: 'Sim · qualquer tipo de recompensa. Físico (camiseta, mochila, tablet · aceita frete Empresa/Interno, Terceiro ou Ambos), digital (voucher de curso, assinatura, plataforma), intangível (folga extra, home office estendido, almoço com liderança, ingresso de jogo). A aba Prêmios aceita tudo com o mesmo fluxo de cadastro.',
      },
      {
        question: 'Qual o mascote da moeda padrão e posso trocar?',
        answer: 'A moeda padrão vem com um mascote de esquilo dourado pronto pra uso · a origem do apelido "EsquiCoin" que muitas empresas usam. Se preferir identidade própria, faça upload do seu símbolo (PNG ou JPEG, mínimo 400×400px) e renomeie a moeda · SmartCoin, BravoDollar, PontoAlfa, qualquer nome que combine com a cultura. A identidade aparece em cada preço, carteira e extrato.',
      },
      {
        question: 'Como funciona o fluxo de pedidos (Aberto → Aceito ou Negado)?',
        answer: 'Cada pedido nasce em "Aberto" e aguarda validação · o líder ou RH vê na aba Pedidos (com cargo, área, unidade, endereço e data) e decide entre "Aceito" (aprovado, saldo descontado) ou "Negado" (recusado, saldo devolvido automaticamente). O colaborador acompanha o status em tempo real no próprio Histórico · sem e-mail, sem spreadsheet.',
      },
      {
        question: 'Dá pra limitar quantos prêmios cada colaborador resgata?',
        answer: 'Sim · no cadastro de cada prêmio você define "Qtd máxima de resgate por colaborador". Isso evita concentração (uma pessoa levando 20 camisetas), garante distribuição justa e permite criar edições limitadas · o colaborador vê o limite exposto na tela de resgate, com quantos ele já pegou do ciclo.',
      },
      {
        question: 'Qual a diferença entre o Plano Básico e o PRO?',
        answer: 'O Básico é 100% gratuito · inclui catálogo da empresa, categorias customizáveis, usuários ilimitados, fluxo de aprovação de pedidos, extrato de movimentações, crédito manual e toggle global de ativação. O PRO libera criação de produtos ilimitada, upload de imagens em qualidade de Marketplace, variações por frete, limite de resgate configurável, produto em destaque, integração automática com a Jornada (saldo em tempo real), personalização completa da moeda + símbolo, experiência Favoritos/Carrinho pro colaborador e treinamento do módulo.',
      },
      {
        question: 'O colaborador pode cancelar um pedido?',
        answer: 'Depende do status. Em "Aberto" (aguardando validação) o colaborador cancela com um clique e o saldo volta automaticamente pra carteira. Depois de "Aceito" o cancelamento precisa ser negociado com o RH · porque o produto pode já estar em separação, trânsito ou entregue, dependendo do tipo de frete configurado.',
      },
    ],
    pricingPlans: [
      {
        id: 'basic',
        name: 'Plano Básico',
        monthlyPrice: 'Grátis',
        priceSecondary: 'sem cartão de crédito',
        ctaLabel: 'Plano ativo',
        ctaVariant: 'success',
        tagline: 'Opere o programa de recompensas da sua empresa hoje mesmo · sem taxa de setup, sem cartão de crédito.',
        features: [
          'Catálogo completo (Prêmios · Categorias · Pedidos · Colaboradores · Movimentações · Relatórios)',
          'Usuários ilimitados',
          'Categorias customizáveis (Cor, Tamanho, ou dimensão sua)',
          'Fluxo de aprovação de pedidos · Aberto · Aceito · Negado',
          'Extrato de movimentações completo',
          'Crédito manual distribuído pela liderança',
          'Toggle global · ativa ou desativa o Marketplace pros colaboradores',
          'Moeda padrão com mascote de esquilo dourado',
        ],
      },
      {
        id: 'pro',
        name: 'Plano PRO',
        monthlyPrice: 'Sob consulta',
        priceSecondary: 'preço ajustado ao tamanho da operação',
        recommended: true,
        ctaLabel: 'Falar com consultor',
        ctaVariant: 'primary',
        tagline: 'Libere o Marketplace em potência total · variações por produto, saldo automático da Jornada e moeda com mascote próprio.',
        features: [
          'Inclui tudo do Básico, e mais:',
          'Variações de produto (cor × tamanho) com estoque por combinação',
          '3 tipos de frete configuráveis (Empresa/Interno, Terceiro, Ambos)',
          'Limite de resgate por colaborador · evita concentração',
          'Produto em destaque · fixa prêmios no topo da vitrine',
          'Upload de imagens em qualidade de Marketplace · múltiplas por variação',
          'Criação de produtos ilimitada',
          'Integração automática com a Jornada · saldo em tempo real',
          'Nome + símbolo da moeda 100% personalizáveis',
          'Experiência Favoritos / Carrinho / Histórico pro colaborador',
          'Treinamento do módulo pelo time Smartleader',
          'Novas funcionalidades sem custo adicional',
        ],
      },
    ],
  },
  {
    id: 'sia',
    name: 'SIA',
    description: 'Desbloqueie todo o potencial e economize tempo. Potencialize sua rotina com o Smartleader IA!',
    plan: 'pro',
    status: 'default',
    iconGradientFrom: '#202939',
    iconGradientTo: '#59729f',
    accentColor: '#59729f',
    gradientFrom: '#252b37',
    gradientTo: '#0a0d12',
    iconName: 'sia',
    tagline: 'Inteligência Artificial de gestão em tempo real · conselhos práticos, apoio na criação de Feedbacks e PDIs, análise de relatórios de Avaliação com plano de ação, e respostas instantâneas sempre que o líder precisar.',
    contentTitle: 'Potencialize sua rotina com o Smartleader IA!',
    contentSubtitle: 'IA de gestão especializada em liderança.\nApoio na criação de Feedbacks e PDIs, análise de relatórios de Avaliação, conselhos práticos e respostas instantâneas.',
    featuresTitle: 'Tudo que você precisa de um copiloto de gestão',
    featuresSubtitle: 'Do apoio na criação de Feedbacks e PDIs à SIA Assistente personalizado · inteligência especializada no contexto da sua equipe, disponível sempre que você precisar.',
    contentBlocks: [
      { text: 'Facilite sua rotina de liderança com Inteligência Artificial especializada em gestão de pessoas · em poucos passos, a SIA passa a ser seu copiloto no dia a dia. Comece grátis no Plano Básico ou fale com um especialista pra liberar a experiência completa no PRO.' },

      { heading: 'Copiloto especializado em Gestão' },
      { text: 'A SIA não é uma IA genérica · é treinada no contexto de gestão de pessoas. Apoia na criação de Feedbacks e PDIs com sugestões personalizadas, analisa relatórios de Avaliação trazendo pontos relevantes e sugerindo planos de ação, oferece conselhos práticos pra problemas complexos e dicas de gestão aplicáveis no mesmo dia.' },

      { heading: 'Respostas instantâneas, 24/7' },
      { text: 'Tire qualquer dúvida sobre gestão em segundos · desde como estruturar uma conversa de feedback difícil até como abordar uma queda de performance. A SIA está disponível sempre que você precisar, sem agenda, sem espera.' },

      { heading: 'Segundo cérebro da sua empresa' },
      { text: 'No Plano PRO, suba a base de conhecimento da sua empresa · políticas internas, manuais, históricos, decisões e documentos próprios · e a SIA cria agentes personalizados que pensam com o DNA da sua organização. Vira atendimento 24/7 pra qualquer colaborador tirar dúvida · de regras de férias a dilema de liderança · com a voz, a cultura e o tom da sua marca.' },
    ],
    features: [
      {
        label: 'Apoio em Feedbacks, PDIs e análise de Avaliações com plano de ação',
        title: 'Copiloto nos documentos de gestão',
        description: 'Ao criar um Feedback ou PDI no Smartleader, a SIA sugere estrutura, tópicos e fraseado apropriado ao contexto do colaborador. Em Avaliações, você sobe o relatório e a SIA analisa, identifica pontos críticos e propõe planos de ação concretos · não é template genérico, é conteúdo adaptado à pessoa, ao histórico e ao objetivo.',
        visual: 'prompt',
      },
      {
        label: 'Conselhos práticos pra problemas reais de liderança',
        title: 'Mentor sênior 24/7',
        description: 'Conselhos práticos pra conversas difíceis, conflitos e desenvolvimento · com passos concretos, exemplos aplicáveis.',
        visual: 'brain',
      },
      {
        label: 'Orientação em problemas complexos · analise múltiplos ângulos',
        title: 'Análise profunda',
        description: 'Mapeia cenários, identifica variáveis esquecidas e apresenta recomendações fundamentadas pra decisões de alto impacto.',
        visual: 'bi',
      },
      {
        label: 'SIA Assistente · bot inteligente treinado com a sua empresa',
        title: 'Assistente personalizado com a cultura da sua empresa',
        description: 'No Plano PRO, a SIA Assistente é parametrizado com o contexto específico da sua organização · políticas, valores, estrutura, ciclos internos. Respostas passam a refletir a linguagem e as práticas da empresa, não recomendações genéricas. Liderança consultiva no DNA da sua marca.',
        visual: 'security',
        proOnly: true,
      },
      { label: 'Sem limite de prompts (perguntas)', proOnly: true },
      { label: 'Utilize por tempo indeterminado', proOnly: true },
      { label: 'Usuários ilimitados', proOnly: true },
      { label: 'Parametrizações customizadas pra demandas da sua empresa', proOnly: true },
      { label: 'Novas funcionalidades do módulo sem custo adicional', proOnly: true },
    ],
    mediaItems: [
      { type: 'youtube', src: 'https://www.youtube.com/watch?v=A8H5WyFUXxk', alt: 'SIA · Smartleader IA' },
      {
        type: 'image',
        src: '/assets/images/smartapps/sia/sia-chat.svg',
        alt: 'Conversa com a SIA sobre como dar feedback de queda de produtividade · resposta estruturada em 3 passos com sugestões contextuais',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/sia/sia-evaluation-analysis.svg',
        alt: 'SIA analisando relatório de Avaliação · identifica padrões críticos e gera plano de ação com responsável e prazo',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/sia/sia-personalized-agent.svg',
        alt: 'SIA Assistente PRO · base de conhecimento da empresa conectada ao hub central · respostas com a voz e cultura da marca',
      },
    ],
    steps: [
      'Ative a SIA pelo Plano Básico · 200 prompts grátis pra testar com seu time',
      'Faça perguntas reais do seu dia a dia · feedback, PDI, conflitos, desempenho',
      'Escale pro Plano PRO quando quiser ilimitado + a SIA Assistente personalizado',
    ],
    faq: [
      {
        question: 'O que é a SIA?',
        answer: 'É uma Inteligência Artificial especializada em gestão de pessoas, integrada ao Smartleader. Funciona como copiloto de liderança · apoia a criação de Feedbacks e PDIs, analisa relatórios de Avaliação trazendo pontos relevantes e planos de ação, responde perguntas sobre gestão, orienta em problemas complexos e traz dicas práticas pro dia a dia do líder. Não é uma IA genérica · é treinada pra o contexto de liderança corporativa.',
      },
      {
        question: 'Como a SIA ajuda em Feedbacks, PDIs e Avaliações?',
        answer: 'Em Feedbacks e PDIs · ao criar no Smartleader, a SIA sugere estrutura, tópicos relevantes e fraseado apropriado ao contexto (quem é o colaborador, qual o histórico, qual o objetivo). Você edita, ajusta e publica · mas começa com uma base sólida em vez de cabeça em branco. Em Avaliações · você sobe o relatório de Avaliação no Smartleader, e a SIA analisa, identifica pontos críticos e padrões, e sugere planos de ação concretos pro líder agir já no próximo ciclo.',
      },
      {
        question: 'Quantos prompts estão inclusos no Plano Básico?',
        answer: 'O Básico gratuito inclui 200 prompts (perguntas) no total, com até 5 usuários ativos. É o suficiente pra que a liderança teste a SIA em cenários reais do dia a dia antes de escalar pro PRO. Os 200 prompts são do pacote total · não é mensal.',
      },
      {
        question: 'O que muda no Plano PRO?',
        answer: 'O PRO libera prompts ilimitados (sem teto de perguntas), usuários ilimitados (a empresa inteira pode consultar), uso por tempo indeterminado, parametrizações customizadas pro contexto da sua empresa (valores, políticas, estrutura) e a SIA Assistente · bot inteligente treinado com respostas personalizadas pra sua marca. Todas as novas funcionalidades do módulo entram sem custo adicional.',
      },
      {
        question: 'O que é a SIA Assistente (PRO)?',
        answer: 'É uma instância da SIA parametrizada especificamente com o contexto da sua empresa · políticas internas, valores, estrutura organizacional, ciclos de avaliação, linguagem da marca. As respostas passam a refletir a cultura da sua organização, não recomendações genéricas. É o salto de "IA genérica de gestão" pra "copiloto que pensa como a sua empresa pensa".',
      },
      {
        question: 'Preciso contratar o PRO pra testar a SIA?',
        answer: 'Não. O Plano Básico é 100% gratuito, sem cartão de crédito, sem período de teste · é grátis permanente dentro dos limites (200 prompts, 5 usuários). Quando quiser escalar, fale com um consultor pro PRO ser ajustado ao tamanho da sua operação.',
      },
      {
        question: 'As minhas perguntas e dados ficam privados?',
        answer: 'Sim. A SIA opera dentro da infraestrutura do Smartleader · perguntas e respostas não treinam modelos externos, não são compartilhadas com outras empresas, não são expostas publicamente. No PRO, a parametrização é isolada por tenant · cada empresa tem o próprio contexto fechado.',
      },
      {
        question: 'Como ativar a SIA?',
        answer: 'O Plano Básico fica disponível com um clique em "Ativar" · não precisa setup, não precisa cartão. Pra o PRO, clique em "Solicitar contato" e um consultor da Smartleader retorna pra entender o tamanho da operação e ajustar a parametrização personalizada.',
      },
    ],
    pricingPlans: [
      {
        id: 'basic',
        name: 'Plano Básico',
        monthlyPrice: 'Grátis',
        priceSecondary: 'sem cartão de crédito',
        ctaLabel: 'Plano ativo',
        ctaVariant: 'success',
        tagline: 'Teste a SIA em cenários reais do seu dia a dia · 200 prompts pra sentir o valor antes de escalar.',
        features: [
          'Até 200 prompts (perguntas)',
          'Até 5 usuários ativos',
          'Apoio na criação de Feedbacks e PDIs',
          'Análise de relatórios de Avaliação · pontos críticos e plano de ação',
          'Conselhos práticos para líderes',
          'Orientação para resolver problemas complexos',
          'Dicas sobre gestão de pessoas e desempenho',
          'Respostas instantâneas para qualquer dúvida',
        ],
      },
      {
        id: 'pro',
        name: 'Plano PRO',
        monthlyPrice: 'Sob consulta',
        priceSecondary: 'preço ajustado ao tamanho da operação',
        recommended: true,
        ctaLabel: 'Falar com consultor',
        ctaVariant: 'primary',
        tagline: 'Libere a SIA em potência total · ilimitado, personalizado e com a SIA Assistente treinado na sua empresa.',
        features: [
          'Inclui tudo do Básico, e mais:',
          'Sem limite de prompts (perguntas)',
          'Usuários ilimitados',
          'Utilize por tempo indeterminado',
          'Parametrizações customizadas pra sua empresa',
          'SIA Assistente · bot inteligente com respostas personalizadas',
          'Novas funcionalidades do módulo sem custo adicional',
        ],
      },
    ],
  },
  {
    id: 'connector',
    name: 'Smart Connector API',
    description: 'Endpoints REST para consumir dados do Smartleader na sua ferramenta de BI ou sistema proprietário.',
    plan: 'basic',
    status: 'new',
    iconGradientFrom: '#7c3aed',
    iconGradientTo: '#5b21b6',
    accentColor: '#7c3aed',
    gradientFrom: '#7c3aed',
    gradientTo: '#5b21b6',
    iconName: 'connector',
    tagline: 'Endpoints REST para consumo de dados de gestão de pessoas em ferramentas de BI, sistemas proprietários e integrações com folha de pagamento.',
    contentTitle: 'Seus dados, onde você precisa',
    contentBlocks: [
      { heading: 'Sincronização com sistema de folha' },
      { text: 'Mantenha a base de colaboradores sempre atualizada via endpoint sync-users. Admissões, desligamentos e alterações refletem automaticamente do seu sistema de folha para o Smartleader.' },
      { heading: 'Endpoints exclusivos por relatório' },
      { text: 'Cada relatório do Smartleader tem uma rota dedicada, facilitando a organização das chamadas na sua ferramenta.' },
      { heading: 'Estado atual a cada chamada' },
      { text: 'As respostas retornam os dados no instante da consulta, sem caches intermediários. A frequência de consumo fica sob seu controle.' },
      { heading: 'Segurança e rastreabilidade' },
      { text: 'Autenticação padrão da API Smartleader, auditoria completa de requisições e rate limiting ajustado ao plano contratado.' },
    ],
    features: [
      {
        label: 'Endpoints prontos para consumo em Power BI, Tableau, Looker e sistemas proprietários',
        title: 'Pronto para consumo em BI',
        description: 'Endpoints REST que você consome em Power BI, Tableau, Looker ou qualquer sistema que leia API.',
        visual: 'bi',
      },
      {
        label: 'Construa sua integração com a folha de pagamento usando a API e elimine a manutenção manual de dados.',
        title: 'Base de colaboradores sempre sincronizada',
        description: 'Use o endpoint sync-users para construir sua integração com a folha de pagamento e manter os dados de colaboradores atualizados automaticamente.',
        visual: 'sync',
      },
      {
        label: 'Resposta com o estado atual a cada chamada',
        title: 'Estado atual a cada chamada',
        description: 'Cada requisição retorna o dado no instante da consulta, sem caches intermediários do nosso lado.',
        visual: 'realtime',
      },
      {
        label: 'Um endpoint exclusivo por relatório',
        title: 'Endpoint por relatório',
        description: 'Cada relatório com sua própria rota, isolada e independente.',
        visual: 'code',
      },
      {
        label: 'Painel de monitoramento de consumo',
        title: 'Painel de consumo',
        description: 'Volume trafegado, projeção de custos e limites visíveis diretamente no painel.',
        visual: 'monitor',
      },
      {
        label: 'Segurança via autenticação padrão da API Smartleader',
        title: 'Segurança em cada requisição',
        description: 'Auth padrão da API Smartleader, auditoria de chamadas e rate limiting por plano.',
        visual: 'security',
      },
      { label: 'Conexão direta via API', proOnly: true },
      { label: 'Exportação automática de dados', proOnly: true },
      { label: 'Suporte dedicado para integração', proOnly: true },
    ],
    mediaItems: [
      {
        type: 'video',
        src: '/assets/videos/smartapps/connector/connector-hero.mov',
        alt: 'Smart Connector API em uso',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/connector/payroll-sync.svg',
        alt: 'Fluxo de sincronização entre sistema de folha e Smartleader via endpoint sync-users',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/connector/performance-extract.svg',
        alt: 'Extração de avaliações de desempenho e Matriz 9Box para ferramenta de BI',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/connector/goals-extract.svg',
        alt: 'Extração de Metas e OKRs (individual e por área) para painel de gestão',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/connector/engagement-extract.svg',
        alt: 'Extração de Feedback contínuo e Pesquisas de clima para analytics de engajamento',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/connector/usage-panel.svg',
        alt: 'Painel de consumo mostrando volume utilizado, projeção de custos e alerta de pacote CAP',
      },
    ],
    steps: [
      'Configure a conexão com sua ferramenta de BI',
      'Selecione os dados que deseja exportar',
      'Visualize seus dashboards integrados',
    ],
    faq: [
      {
        question: 'Como funciona a contratação?',
        answer: 'Ao clicar em Contratar, o acesso é liberado automaticamente e a cobrança fica programada para o próximo ciclo. Você pode começar a construir sua integração no mesmo dia, sem esperar.',
      },
      {
        question: 'Como funciona a sincronização com o sistema de folha?',
        answer: 'Você usa o endpoint sync-users para construir sua integração entre o seu sistema de folha e o Smartleader. A frequência e os campos sincronizados ficam sob seu controle, mantendo a base sempre atualizada com admissões, desligamentos, mudanças de cargo, área e líder direto.',
      },
      {
        question: 'Com quais sistemas de folha posso integrar?',
        answer: 'Qualquer sistema de folha que exponha dados via API, banco, exportação CSV ou JSON. Como você constrói a integração do seu lado, fica livre para usar TOTVS, Senior, Sankhya, ADP, Apdata ou um sistema proprietário. Nossa responsabilidade é receber os dados pelo sync-users.',
      },
      {
        question: 'A sincronização com a folha é bidirecional?',
        answer: 'O endpoint sync-users recebe dados do seu sistema de folha para atualizar a base de colaboradores no Smartleader. Caso queira o caminho inverso (enviar dados do Smartleader para a folha), use os endpoints de relatórios para extrair e alimente seu sistema do seu lado.',
      },
      {
        question: 'Quais dados posso consumir via API?',
        answer: 'Avaliações de desempenho, Metas e OKRs (individual e por área), Matriz 9Box, Feedback contínuo (colaborador e área), PDI, LMS/Treinamentos, Pesquisas de clima e sincronização de usuários para integração com folha. Cada relatório tem um endpoint dedicado.',
      },
      {
        question: 'O que acontece se eu ultrapassar o limite do meu plano?',
        answer: 'Você pode contratar pacotes adicionais de CAP (Consumption Add-on Package) sob demanda, sem precisar trocar de plano. O acesso continua ativo e o consumo extra entra na próxima cobrança.',
      },
      {
        question: 'Como acompanho o consumo do plano?',
        answer: 'Pela área de Uso (em breve no painel), com volume trafegado em tempo real, projeção de custos e alertas conforme você se aproxima do limite contratado. Sem surpresa no fechamento.',
      },
      {
        question: 'Os dados retornados são em tempo real?',
        answer: 'Sim. Cada chamada à API retorna o estado atual da plataforma no momento da consulta, sem caches intermediários do nosso lado. A frequência de consumo fica sob seu controle.',
      },
      {
        question: 'A Matriz 9Box considera múltiplas calibrações no ano?',
        answer: 'Sim. Como podem haver várias matrizes ao longo do ano, o retorno é baseado no ano informado, trazendo a evolução dentro desse período. Inclui posição original e calibrada por colaborador.',
      },
      {
        question: 'Posso filtrar avaliações por colaborador ou ciclo específico?',
        answer: 'Nesta versão, o retorno das Avaliações de desempenho é consolidado por ano. Filtros adicionais (colaborador, ciclo, dimensões customizadas) podem ser evoluídos sob demanda conforme a necessidade do seu cenário.',
      },
      {
        question: 'Como o endpoint trata pesquisas de clima anônimas?',
        answer: 'Para pesquisas anônimas, garantimos que os dados retornados respeitam todos os critérios de anonimização da plataforma. O endpoint permite filtrar por tipo de pesquisa, além do ano.',
      },
      {
        question: 'Como o endpoint considera "equipe" em Metas e OKRs?',
        answer: 'Atualmente, equipe é considerada como área organizacional. Caso seu cenário precise de outro agrupamento (time direto, estrutura por gestor ou modelo customizado), conversamos para evoluir o endpoint conforme a sua estrutura.',
      },
      {
        question: 'Quais ferramentas de BI são compatíveis?',
        answer: 'Qualquer ferramenta que consuma REST: Power BI, Tableau, Looker, Metabase, Qlik, Google Data Studio ou seu sistema proprietário. A construção da integração fica do seu lado, usando nossa API como fonte de dados.',
      },
      {
        question: 'Como funciona a autenticação na API?',
        answer: 'A API usa Bearer Token (JWT). Você gera o token a partir de um par Client ID + Client Secret · ambos disponíveis no painel do Smartleader em Integrações → Client ID and Secret. O token tem validade de 1 ano · ao expirar, basta gerar um novo com as mesmas credenciais. Toda requisição precisa do token no header Authorization.',
      },
      {
        question: 'Tem ambiente sandbox pra testar antes de subir pra produção?',
        answer: 'Sim. O sandbox replica o comportamento da produção sem afetar dados reais · ideal pra homologar a integração antes de virar a chave. Endpoints: produção em https://api.smartleader.com.br e https://app.smartleader.com.br · sandbox em https://api.stg.smartleader.com.br e https://app.stg.smartleader.com.br. As credenciais de cada ambiente são separadas · seu CSM libera os acessos do sandbox.',
      },
      {
        question: 'Quais IPs preciso liberar no firewall pra consumir a API?',
        answer: 'Os 3 IPs da Smartleader que precisam estar liberados no firewall corporativo: 107.22.213.24, 3.92.101.180 e 54.159.127.61. Toda a comunicação roda em HTTPS com TLS · criptografia ponta-a-ponta · então a recomendação adicional é rotação periódica do Client Secret e monitoramento de uso pelo painel.',
      },
      {
        question: 'Tem coleção do Postman pra começar a integração mais rápido?',
        answer: 'Sim. A documentação oficial inclui um botão Run in Postman que importa toda a coleção de endpoints automaticamente · você sai testando em minutos sem precisar montar requisições do zero. A coleção cobre auth, syncUser e todos os endpoints de relatórios.',
      },
      {
        question: 'Os colaboradores existentes são duplicados ou atualizados na sincronização?',
        answer: 'Atualizados · o syncUser é idempotente. Se o e-mail ou CPF (doc) já existir no Smartleader, os dados são atualizados em vez de criar um novo registro · garante sincronização contínua sem risco de duplicar a base. Recomendação: pra manter o organograma íntegro, envie os gestores antes dos liderados (pelo campo leader_email ou leader_doc).',
      },
      {
        question: 'É preciso pré-cadastrar áreas, cargos e unidades antes de sincronizar?',
        answer: 'Não · o sistema cria automaticamente. Ao enviar um colaborador com job_role, department, workplace, board ou sectional que ainda não existem na plataforma, o Smartleader provisiona essas entidades no momento da chamada. Reduz drasticamente o setup inicial e evita erros de sincronização por entidade ausente.',
      },
      {
        question: 'Como inativar um colaborador via API?',
        answer: 'Envia o syncUser com status = 0 · o colaborador fica inativo na plataforma sem ser excluído permanentemente · histórico de avaliações, feedbacks e PDIs preservado pra auditoria. Pra reativar, basta enviar status = 1 numa próxima chamada.',
      },
    ],
    pricingPlans: [
      {
        id: 'basic',
        name: 'Basic',
        monthlyPrice: 'Em contrato',
        priceSecondary: 'Plano ativado em seu contrato',
        ctaLabel: 'Ativar',
        ctaVariant: 'success',
        tagline: 'Ideal para validar a integração técnica e explorar os endpoints do Smartleader.',
        features: [
          'Até 5.000 registros/mês',
          'Endpoints BI completos',
          'Documentação de integração',
          'Suporte via base de conhecimento',
        ],
      },
      {
        id: 'starter',
        name: 'Starter',
        monthlyPrice: 'R$ 599',
        priceSecondary: 'ou R$ 5,99 por 1.000 registros',
        ctaLabel: 'Contratar',
        ctaVariant: 'outline',
        tagline: 'Perfeito para equipes pequenas começando a consumir dados em BI.',
        features: [
          'Até 50.000 registros/mês',
          'Monitoramento de consumo',
          'Endpoints BI completos',
          'Suporte por chat',
        ],
      },
      {
        id: 'growth',
        name: 'Growth',
        monthlyPrice: 'R$ 1.099',
        priceSecondary: 'ou R$ 2,20 por 1.000 registros',
        recommended: true,
        ctaLabel: 'Contratar',
        ctaVariant: 'outline',
        tagline: 'Ideal para empresas em crescimento que precisam escalar análises.',
        features: [
          'Inclui tudo do Starter, e mais:',
          'Até 500.000 registros/mês',
          'Suporte prioritário',
          'Dashboard de consumo avançado',
        ],
      },
      {
        id: 'scale',
        name: 'Scale',
        monthlyPrice: 'R$ 1.799',
        priceSecondary: 'ou R$ 1,80 por 1.000 registros',
        ctaLabel: 'Contratar',
        ctaVariant: 'outline',
        tagline: 'Para operações consolidadas de BI com alto volume de consulta.',
        features: [
          'Inclui tudo do Growth, e mais:',
          'Até 1 milhão de registros/mês',
          'Auditoria de endpoints',
        ],
      },
      {
        id: 'pro',
        name: 'Pro',
        monthlyPrice: 'R$ 3.890',
        priceSecondary: 'ou R$ 0,78 por 1.000 registros',
        ctaLabel: 'Contratar',
        ctaVariant: 'outline',
        tagline: 'Alto volume com o melhor custo unitário do mercado.',
        features: [
          'Inclui tudo do Scale, e mais:',
          'Até 5 milhões de registros/mês',
          'Suporte dedicado',
          'Integrações customizadas',
        ],
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        monthlyPrice: 'Sob consulta',
        priceSecondary: 'volumes customizados',
        ctaLabel: 'Falar com consultor',
        ctaVariant: 'outline',
        tagline: 'Para grandes organizações com requisitos específicos de SLA e volume.',
        features: [
          'Inclui tudo do Pro, e mais:',
          'Volume acima de 5 milhões/mês',
          'SLA 99.9% sob medida',
          'Account manager dedicado',
        ],
      },
    ],
    apiConfig: {
      baseUrl: 'https://api.smartleader.com.br',
      authType: 'bearer',
      authHeaderName: 'Authorization',
      tokenMasked: 'Bearer eyJhbGc••••••••••••2a4f',
      endpoints: [
        {
          id: 'ep-sync-users', method: 'POST', path: '/syncUser',
          description: 'Sincroniza colaboradores com sistema de folha · cria, atualiza e inativa',
          status: 'active', lastCalledAt: '2026-04-17T10:32:00Z',
          docs: {
            summary: 'Cria ou atualiza um colaborador no Smartleader. Se o e-mail ou doc já existir, atualiza os dados em vez de duplicar · ideal pra sincronização contínua a partir de folha de pagamento.',
            requestBody: [
              { name: 'first_name', type: 'string', required: true, description: 'Nome do colaborador.', example: '"Ana"' },
              { name: 'last_name', type: 'string', required: true, description: 'Sobrenome do colaborador.', example: '"Ribeiro Alves"' },
              { name: 'email', type: 'string', required: true, description: 'E-mail corporativo · obrigatório se doc for nulo.', example: '"ana.alves@empresa.com"' },
              { name: 'doc', type: 'string', required: true, description: 'CPF · obrigatório se email for nulo.', example: '"123.456.789-00"' },
              { name: 'is_leader', type: '0 | 1', required: true, description: 'Indica se o colaborador é líder (0 = não, 1 = sim).' },
              { name: 'job_role', type: 'string', required: true, description: 'Cargo do colaborador · cria automaticamente se não existir.', example: '"Analista Sênior"' },
              { name: 'department', type: 'string', required: true, description: 'Área/Departamento · cria automaticamente se não existir.', example: '"Tecnologia"' },
              { name: 'status', type: '0 | 1', required: true, description: 'Define se o colaborador está ativo (0 = inativo, 1 = ativo).' },
              { name: 'leader_email', type: 'string', required: false, description: 'E-mail do gestor imediato · usado pra montar o organograma. Use leader_email OU leader_doc.' },
              { name: 'leader_doc', type: 'string', required: false, description: 'CPF do gestor imediato · alternativa ao leader_email.' },
              { name: 'workplace', type: 'string', required: false, description: 'Unidade · cria automaticamente se não existir.' },
              { name: 'board', type: 'string', required: false, description: 'Diretoria.' },
              { name: 'sectional', type: 'string', required: false, description: 'Regional.' },
              { name: 'job_level', type: 'string', required: false, description: 'Nível de cargo (ex: Júnior, Pleno, Sênior).' },
              { name: 'graduation_level', type: 'string', required: false, description: 'Escolaridade.' },
              { name: 'workshift', type: 'string', required: false, description: 'Turno de trabalho.' },
              { name: 'cell', type: 'string', required: false, description: 'Célula/squad.' },
              { name: 'registry', type: 'string', required: false, description: 'Matrícula interna.', example: '"0034289"' },
              { name: 'birth', type: 'string (YYYY-MM-DD)', required: false, description: 'Data de aniversário.' },
              { name: 'admission', type: 'string (YYYY-MM-DD)', required: false, description: 'Data de admissão.' },
            ],
            responseExample: `{
  "id": "usr_01HX9A7B2C",
  "first_name": "Ana",
  "last_name": "Ribeiro Alves",
  "email": "ana.alves@empresa.com",
  "is_leader": 0,
  "job_role": "Analista Sênior",
  "department": "Tecnologia",
  "status": 1,
  "leader_email": "rafael.p@empresa.com",
  "created_at": "2026-04-17T10:32:00Z",
  "updated": false
}`,
            rateLimit: '10 req/dia (Plano Básico) · ajustável por plano',
            statusCodes: [
              { code: 200, meaning: 'Colaborador atualizado com sucesso' },
              { code: 201, meaning: 'Colaborador criado com sucesso' },
              { code: 400, meaning: 'Payload inválido · campos obrigatórios ausentes ou formato incorreto' },
              { code: 401, meaning: 'Token ausente ou inválido · gere um novo via Client ID + Secret' },
              { code: 403, meaning: 'Token sem permissão pra esse recurso' },
              { code: 409, meaning: 'Conflito · e-mail ou CPF já cadastrado em outro registro' },
              { code: 500, meaning: 'Erro interno · tente novamente ou contate o suporte' },
            ],
          },
        },
        {
          id: 'ep-avaliacoes', method: 'GET', path: '/avaliacoes',
          description: 'Avaliações de desempenho consolidadas por ano',
          status: 'active', lastCalledAt: '2026-04-17T09:11:00Z',
          docs: {
            summary: 'Retorna notas finais e radar de competências por colaborador no ciclo especificado.',
            queryParams: [
              { name: 'ano', type: 'integer', required: true, description: 'Ano do ciclo avaliativo.', example: '2026' },
              { name: 'colaboradorId', type: 'string', required: false, description: 'Filtra por um colaborador específico.' },
              { name: 'area', type: 'string', required: false, description: 'Filtra por área organizacional.' },
              { name: 'page', type: 'integer', required: false, description: 'Número da página (default: 1).' },
              { name: 'pageSize', type: 'integer', required: false, description: 'Registros por página (máx. 200, default: 50).' },
            ],
            responseExample: `{
  "data": [
    {
      "colaboradorId": "0034289",
      "nome": "Ana Ribeiro Alves",
      "ciclo": "2026-anual",
      "notaFinal": 4.2,
      "competencias": [
        { "nome": "Liderança",    "nota": 4.5 },
        { "nome": "Comunicação",  "nota": 4.0 },
        { "nome": "Execução",     "nota": 4.1 }
      ],
      "avaliadoEm": "2026-03-15"
    }
  ],
  "page": 1,
  "total": 248
}`,
            rateLimit: '120 req/min',
            statusCodes: [
              { code: 200, meaning: 'Sucesso' },
              { code: 400, meaning: 'Parâmetros inválidos' },
              { code: 401, meaning: 'Token ausente ou inválido' },
              { code: 404, meaning: 'Ciclo não encontrado para o ano informado' },
            ],
          },
        },
        {
          id: 'ep-9box', method: 'GET', path: '/matriz-9box',
          description: 'Posição atual e histórica na Matriz 9Box',
          status: 'active', lastCalledAt: '2026-04-17T08:40:00Z',
          docs: {
            summary: 'Devolve o quadrante atual de cada colaborador e opcionalmente o histórico de movimentações.',
            queryParams: [
              { name: 'ano', type: 'integer', required: true, description: 'Ano de referência.', example: '2026' },
              { name: 'incluirHistorico', type: 'boolean', required: false, description: 'Se true, inclui array history[] por colaborador.' },
              { name: 'area', type: 'string', required: false, description: 'Filtra por área.' },
            ],
            responseExample: `{
  "data": [
    {
      "colaboradorId": "0034289",
      "quadrante": "Alto Potencial",
      "eixoDesempenho": 4.2,
      "eixoPotencial": 4.6,
      "atualizadoEm": "2026-03-20"
    }
  ]
}`,
            rateLimit: '60 req/min',
            statusCodes: [
              { code: 200, meaning: 'Sucesso' },
              { code: 401, meaning: 'Token ausente ou inválido' },
              { code: 404, meaning: 'Nenhum ciclo 9Box publicado para o ano' },
            ],
          },
        },
        {
          id: 'ep-metas', method: 'GET', path: '/metas',
          description: 'Metas e OKRs (individual e por área)',
          status: 'active', lastCalledAt: '2026-04-16T18:22:00Z',
          docs: {
            summary: 'Retorna metas com progresso agregado. Suporta filtros por tipo (meta | okr), ciclo e escopo.',
            queryParams: [
              { name: 'tipo', type: "'meta' | 'okr'", required: false, description: 'Tipo de objetivo. Default: ambos.' },
              { name: 'cicloId', type: 'string', required: false, description: 'ID do ciclo (ex: ciclo_2026_q1).' },
              { name: 'escopo', type: "'individual' | 'area' | 'empresa'", required: false, description: 'Escopo da meta.' },
              { name: 'colaboradorId', type: 'string', required: false, description: 'Filtra por colaborador.' },
            ],
            responseExample: `{
  "data": [
    {
      "id": "meta_01HX",
      "titulo": "Reduzir turnover em 15% no Q2",
      "tipo": "okr",
      "escopo": "area",
      "progresso": 0.62,
      "status": "em-andamento",
      "cicloId": "ciclo_2026_q2"
    }
  ]
}`,
            rateLimit: '120 req/min',
            statusCodes: [
              { code: 200, meaning: 'Sucesso' },
              { code: 401, meaning: 'Token ausente ou inválido' },
            ],
          },
        },
        {
          id: 'ep-feedback', method: 'GET', path: '/feedback',
          description: 'Feedback contínuo (colaborador e área)',
          status: 'active', lastCalledAt: '2026-04-16T15:04:00Z',
          docs: {
            summary: 'Retorna feedbacks oferecidos e solicitados, com filtros por período e tipo.',
            queryParams: [
              { name: 'desde', type: 'string (YYYY-MM-DD)', required: false, description: 'Data inicial do intervalo.' },
              { name: 'ate', type: 'string (YYYY-MM-DD)', required: false, description: 'Data final do intervalo.' },
              { name: 'tipo', type: "'oferecido' | 'solicitado' | 'empresa'", required: false, description: 'Filtra por tipo de feedback.' },
              { name: 'colaboradorId', type: 'string', required: false, description: 'Filtra por colaborador.' },
            ],
            responseExample: `{
  "data": [
    {
      "id": "fb_01HX",
      "tipo": "oferecido",
      "de": "0034289",
      "para": "0045102",
      "competencia": "Comunicação",
      "mensagem": "Ótima condução na reunião de kickoff.",
      "criadoEm": "2026-04-12T14:22:00Z"
    }
  ]
}`,
            rateLimit: '120 req/min',
            statusCodes: [
              { code: 200, meaning: 'Sucesso' },
              { code: 401, meaning: 'Token ausente ou inválido' },
            ],
          },
        },
        {
          id: 'ep-clima', method: 'GET', path: '/clima',
          description: 'Pesquisas de clima com filtros de ano e tipo',
          status: 'degraded', lastCalledAt: '2026-04-15T23:10:00Z',
          docs: {
            summary: 'Retorna resultados agregados das pesquisas de clima. Sem dados individuais (garante anonimato).',
            queryParams: [
              { name: 'ano', type: 'integer', required: true, description: 'Ano da pesquisa.', example: '2026' },
              { name: 'tipo', type: "'pulse' | 'anual' | 'enps'", required: false, description: 'Tipo de pesquisa.' },
              { name: 'area', type: 'string', required: false, description: 'Filtra por área (mínimo 5 respondentes).' },
            ],
            responseExample: `{
  "pesquisaId": "clima_2026_pulse_q1",
  "periodo": "2026-Q1",
  "respondentes": 412,
  "eNPS": 47,
  "dimensoes": [
    { "nome": "Engajamento",    "nota": 8.3 },
    { "nome": "Liderança",      "nota": 7.9 },
    { "nome": "Reconhecimento", "nota": 7.1 }
  ]
}`,
            rateLimit: '60 req/min',
            statusCodes: [
              { code: 200, meaning: 'Sucesso' },
              { code: 401, meaning: 'Token ausente ou inválido' },
              { code: 404, meaning: 'Nenhuma pesquisa encontrada' },
              { code: 422, meaning: 'Área com menos de 5 respondentes (bloqueado por anonimato)' },
            ],
            notes: 'Endpoint em instabilidade — pode ter latência elevada entre 23h e 2h (janela de ETL).',
          },
        },
        {
          id: 'ep-pdi', method: 'GET', path: '/pdi',
          description: 'Planos de Desenvolvimento Individual',
          status: 'active', lastCalledAt: '2026-04-14T11:48:00Z',
          docs: {
            summary: 'Retorna PDIs ativos com status das ações e competências trabalhadas.',
            queryParams: [
              { name: 'colaboradorId', type: 'string', required: false, description: 'Filtra por colaborador.' },
              { name: 'status', type: "'ativo' | 'concluido' | 'atrasado'", required: false, description: 'Status do PDI.' },
            ],
            responseExample: `{
  "data": [
    {
      "id": "pdi_01HX",
      "colaboradorId": "0034289",
      "competenciaFoco": "Liderança",
      "acoes": [
        { "titulo": "Curso de liderança situacional", "status": "concluido" },
        { "titulo": "Mentoria quinzenal",              "status": "em-andamento" }
      ],
      "progresso": 0.5,
      "prazo": "2026-06-30"
    }
  ]
}`,
            rateLimit: '60 req/min',
            statusCodes: [
              { code: 200, meaning: 'Sucesso' },
              { code: 401, meaning: 'Token ausente ou inválido' },
            ],
          },
        },
        {
          id: 'ep-treinamentos', method: 'GET', path: '/treinamentos',
          description: 'Treinamentos e trilhas de aprendizagem (LMS)',
          status: 'active', lastCalledAt: null,
          docs: {
            summary: 'Lista turmas, trilhas e progresso por colaborador no módulo de Treinamento.',
            queryParams: [
              { name: 'tipo', type: "'turma' | 'trilha' | 'conteudo'", required: false, description: 'Tipo do item.' },
              { name: 'colaboradorId', type: 'string', required: false, description: 'Filtra por colaborador.' },
              { name: 'status', type: "'nao-iniciado' | 'em-andamento' | 'concluido'", required: false, description: 'Status de conclusão.' },
            ],
            responseExample: `{
  "data": [
    {
      "id": "turma_01HX",
      "tipo": "turma",
      "titulo": "Onboarding Comercial 2026",
      "colaboradoresInscritos": 24,
      "conclusao": 0.75,
      "iniciadoEm": "2026-02-01"
    }
  ]
}`,
            rateLimit: '120 req/min',
            statusCodes: [
              { code: 200, meaning: 'Sucesso' },
              { code: 401, meaning: 'Token ausente ou inválido' },
            ],
          },
        },
      ],
    },
    usageData: {
      currentMonthCalls: 4380,
      currentMonthErrors: 18,
      includedCalls: 5000,
      capCalls: 0,
      dailyHistory: buildDailyHistory(),
      perEndpoint: [
        { endpointId: 'ep-sync-users',   totalCalls: 1640, totalErrors: 4 },
        { endpointId: 'ep-avaliacoes',   totalCalls:  920, totalErrors: 6 },
        { endpointId: 'ep-9box',         totalCalls:  610, totalErrors: 2 },
        { endpointId: 'ep-metas',        totalCalls:  480, totalErrors: 1 },
        { endpointId: 'ep-feedback',     totalCalls:  340, totalErrors: 0 },
        { endpointId: 'ep-clima',        totalCalls:  210, totalErrors: 5 },
        { endpointId: 'ep-pdi',          totalCalls:  130, totalErrors: 0 },
        { endpointId: 'ep-treinamentos', totalCalls:   50, totalErrors: 0 },
      ],
    },
    billingData: {
      statement: [
        { id: 'be-2026-04-15', date: '2026-04-15T00:00:00Z', type: 'subscription',  description: 'Mensalidade Starter — Abril 2026',          amount: 599.00, addedBy: 'Sistema',    status: 'pending', receiptUrl: '#' },
        { id: 'be-2026-03-22', date: '2026-03-22T14:12:00Z', type: 'cap-purchase',  description: 'Pacote CAP +50.000 chamadas',               amount: 199.00, addedBy: 'Ana Silva',  status: 'paid',    receiptUrl: '#' },
        { id: 'be-2026-03-15', date: '2026-03-15T00:00:00Z', type: 'subscription',  description: 'Mensalidade Starter — Março 2026',          amount: 599.00, addedBy: 'Sistema',    status: 'paid',    receiptUrl: '#' },
        { id: 'be-2026-03-02', date: '2026-03-02T00:00:00Z', type: 'overage',       description: 'Excedente Fevereiro — 8.400 chamadas extras', amount:  50.40, addedBy: 'Sistema',  status: 'paid',    receiptUrl: '#' },
        { id: 'be-2026-02-15', date: '2026-02-15T00:00:00Z', type: 'subscription',  description: 'Mensalidade Starter — Fevereiro 2026',      amount: 599.00, addedBy: 'Sistema',    status: 'paid',    receiptUrl: '#' },
        { id: 'be-2026-01-15', date: '2026-01-15T00:00:00Z', type: 'subscription',  description: 'Mensalidade Starter — Janeiro 2026',        amount: 599.00, addedBy: 'Sistema',    status: 'paid',    receiptUrl: '#' },
      ],
      capPackages: [
        { id: 'cap-10k',  name: 'CAP +10.000',  additionalCalls:  10000, price:  59.00, tagline: 'Para picos pontuais de consumo' },
        { id: 'cap-50k',  name: 'CAP +50.000',  additionalCalls:  50000, price: 199.00, tagline: 'Mais popular — equilíbrio custo/volume' },
        { id: 'cap-200k', name: 'CAP +200.000', additionalCalls: 200000, price: 599.00, tagline: 'Para operações de alto volume por período' },
      ],
    },
  },
  {
    id: 'rs',
    name: 'R&S',
    description: 'Recrutamento e seleção de ponta a ponta, com IA em cada etapa do processo.',
    plan: 'basic',
    status: 'new',
    iconGradientFrom: '#14b8a6',
    iconGradientTo: '#10b981',
    gradientFrom: '#0d9488',
    gradientTo: '#047857',
    accentColor: '#10b981',
    iconName: 'rs',
    tagline: 'Do anúncio da vaga à contratação, tudo num só lugar. Recrute melhor e mais rápido.',
    contentTitle: 'Recrutamento e seleção com inteligência',
    contentSubtitle:
      'Crie vagas e processos com apoio da IA, receba candidaturas num microsite próprio e conduza triagem, provas e avaliações sem trocar de ferramenta. Tudo com a robustez de quem aguenta 300 mil candidaturas por ano.',
    featuresTitle: 'O que já move o seu recrutamento',
    featuresSubtitle: 'Recursos disponíveis agora para acelerar cada etapa do processo seletivo.',
    mediaItems: [
      { type: 'image', src: '/assets/images/smartapps/rs/job-builder.svg', alt: 'Montagem de vaga e etapas do processo com apoio da IA' },
      { type: 'image', src: '/assets/images/smartapps/rs/candidate-apply.svg', alt: 'Candidato se candidatando a uma vaga pelo microsite' },
      { type: 'image', src: '/assets/images/smartapps/rs/selection-funnel.svg', alt: 'Funil do processo seletivo com conversão por etapa' },
      { type: 'image', src: '/assets/images/smartapps/rs/results-dashboard.svg', alt: 'Dashboard de resultados e métricas de recrutamento' },
    ],
    contentBlocks: [
      { heading: 'IA em cada etapa' },
      { text: 'Da criação da descrição da vaga à geração de perguntas de prova, a inteligência da Smartleader acelera o trabalho do time de R&S.' },
      { heading: 'Experiência do candidato' },
      { text: 'Microsite, portal e comunicação que tornam a candidatura simples e o acompanhamento transparente do início ao fim.' },
      { heading: 'Decisão com dados' },
      { text: 'Funil, efetividade e dashboards mostram onde o processo trava e onde dá pra acelerar a contratação.' },
      { heading: 'Robusto e seguro' },
      { text: 'SSO, LGPD e infraestrutura preparada para 300 mil candidaturas por ano e milhares de processos simultâneos, sem travar.' },
    ],
    features: [
      {
        label: 'IA na jornada de contratação',
        title: 'IA na jornada de contratação',
        description: 'Sugestão de cargos e descrição de vaga a partir de palavras-chave, com autocorretor integrado para uma comunicação impecável.',
        visual: 'rsJobAi',
      },
      {
        label: 'Montagem de vagas e processos em minutos',
        title: 'Vagas e processos em minutos',
        description: 'Modelos de processo reutilizáveis e etapas em ordem livre, arrastar e soltar. Configure uma vez, replique sempre.',
        visual: 'rsStages',
      },
      {
        label: 'Provas e avaliações ilimitadas',
        title: 'Avaliações ilimitadas',
        description: 'Aplique provas, testes e entrevistas sem limite de quantidade, com etapas de avaliação configuráveis por template.',
        visual: 'rsExam',
      },
      {
        label: 'Pareceres e feedback estruturado',
        title: 'Pareceres estruturados',
        description: 'Lance notas, pareceres e feedback dos avaliadores direto no sistema, com histórico e rastreabilidade em cada etapa.',
        visual: 'rsReview',
      },
      {
        label: 'Candidatura sem atrito',
        title: 'Candidatura sem atrito',
        description: 'Fluxo de inscrição simplificado no microsite: o candidato preenche o currículo e participa das etapas sem burocracia.',
        visual: 'rsApply',
      },
      {
        label: 'Visão do funil e efetividade',
        title: 'Funil e efetividade',
        description: 'Indicador de efetividade do processo seletivo e visão do funil para entender onde os candidatos avançam ou param.',
        visual: 'rsFunnel',
      },
    ],
    /* Cobertura completa por tema · itens sem `soon` = disponível agora,
       `soon: true` = "Em breve". "Onda" é termo interno, não aparece na tela. */
    roadmap: [
      {
        theme: 'Criação de vagas e processos',
        icon: 'wand',
        items: [
          { label: 'Descrição de vaga com IA e autocorretor' },
          { label: 'Editor com formatação e destaques' },
          { label: 'Modelos de processo reutilizáveis' },
          { label: 'Sequenciamento de etapas arrastar e soltar' },
          { label: 'Criação de etapas personalizadas', soon: true },
          { label: 'Campos de vaga personalizáveis', soon: true },
          { label: 'Cronograma detalhado por etapa', soon: true },
          { label: 'Edição de vaga no ar: descrição, etapas e provas', soon: true },
          { label: 'Fluxos flexíveis: contínuo, reserva técnica, subprocessos', soon: true },
          { label: 'Processo 100% digital com workflow de aprovação', soon: true },
          { label: 'Atributos por etapa: duração, peso e envio automático', soon: true },
        ],
      },
      {
        theme: 'Provas e avaliações',
        icon: 'clipboard',
        items: [
          { label: 'Provas, testes e entrevistas ilimitados' },
          { label: 'Etapas de avaliação configuráveis por template' },
          { label: 'Notas, pareceres e feedback dos avaliadores' },
          { label: 'Perguntas de prova geradas por IA', soon: true },
          { label: 'Provas randomizadas com correção automática', soon: true },
          { label: 'Banco de cases e questões com gabarito', soon: true },
          { label: 'Perguntas eliminatórias na inscrição', soon: true },
          { label: 'Testes psicométricos e DISC', soon: true },
          { label: 'Agendamento flexível de avaliações', soon: true },
        ],
      },
      {
        theme: 'Triagem e inteligência',
        icon: 'brain',
        items: [
          { label: 'Triagem automática com IA e score', soon: true },
          { label: 'Busca avançada por múltiplos filtros', soon: true },
          { label: 'Análise preditiva e ranqueamento por ML', soon: true },
          { label: 'Sugestão de candidatos do banco de talentos por IA', soon: true },
          { label: 'Banco de talentos e repescagem', soon: true },
          { label: 'Análise de gaps de competências', soon: true },
          { label: 'Previsão de tempo de contratação', soon: true },
        ],
      },
      {
        theme: 'Integridade e antifraude',
        icon: 'shield',
        items: [
          { label: 'Bloqueio de atalhos e múltiplas abas nas provas', soon: true },
          { label: 'Detecção de IA e plágio nas respostas', soon: true },
          { label: 'Entrevista às cegas: omissão de imagem e voz', soon: true },
          { label: 'Entrevistas com análise de vídeo e voz por IA', soon: true },
          { label: 'Monitoramento de prova com webcam e tela', soon: true },
          { label: 'Triagem comportamental por chatbot, vídeo ou voz', soon: true },
          { label: 'Leitura e validação de documentos por OCR', soon: true },
        ],
      },
      {
        theme: 'Portal e microsite do candidato',
        icon: 'globe',
        items: [
          { label: 'Candidatura otimizada e simplificada' },
          { label: 'Microsite com filtros por local, área, cargo e cronograma', soon: true },
          { label: 'Conteúdo institucional e vídeos no portal', soon: true },
          { label: 'CMS administrativo de banners e conteúdo', soon: true },
          { label: 'Portal do candidato aprimorado: status, documentos, benefícios', soon: true },
          { label: 'Acesso multi-dispositivo, mobile responsivo', soon: true },
          { label: 'Acessibilidade universal para PCD', soon: true },
        ],
      },
      {
        theme: 'Comunicação e jornada',
        icon: 'message',
        items: [
          { label: 'E-mails personalizados com IA por etapa', soon: true },
          { label: 'Status por e-mail, SMS e WhatsApp', soon: true },
          { label: 'Notificações automáticas de prazos', soon: true },
          { label: 'Acompanhamento de status em tempo real', soon: true },
          { label: 'Envio e checklist de documentos por etapa', soon: true },
          { label: 'Atualização de currículo sem impactar processos em andamento', soon: true },
          { label: 'Compartilhamento facilitado de currículos', soon: true },
          { label: 'Chatbot para candidatos e chat da equipe', soon: true },
          { label: 'Pesquisas de satisfação na jornada, CX', soon: true },
        ],
      },
      {
        theme: 'Dashboards e analytics',
        icon: 'chart',
        items: [
          { label: 'Indicador de efetividade do processo seletivo' },
          { label: 'Dashboard em tempo real de métricas de R&S', soon: true },
          { label: 'Funil com conversão por etapa', soon: true },
          { label: 'Dashboards por regional com acesso por perfil', soon: true },
          { label: 'Banco de candidatos aprovados com exportação', soon: true },
          { label: 'Dashboards personalizáveis com visão D+1', soon: true },
          { label: 'Taxa de retrabalho: etapas refeitas', soon: true },
        ],
      },
      {
        theme: 'Base de currículos e candidatos',
        icon: 'database',
        items: [
          { label: 'Banco centralizado de currículos com busca', soon: true },
          { label: 'Parsing semântico de currículos com alta acurácia', soon: true },
          { label: 'Armazenamento por 10+ anos com controle de acesso', soon: true },
          { label: 'Gestão de candidaturas por processo com comunicação automática', soon: true },
          { label: 'Recebimento centralizado multicanal com deduplicação', soon: true },
        ],
      },
      {
        theme: 'Governança, regras e integrações',
        icon: 'plug',
        items: [
          { label: 'Perfis e permissões granulares, RBAC', soon: true },
          { label: 'Regras de corte e classificação por etapa', soon: true },
          { label: 'Transições automáticas entre etapas por regra', soon: true },
          { label: 'Divulgação de resultados com fórmulas de nota final', soon: true },
          { label: 'Divulgação de cronogramas e erratas', soon: true },
          { label: 'Publicação automática em LinkedIn e job boards', soon: true },
          { label: 'Integração com sistemas via API', soon: true },
          { label: 'Identificação por CPF: colaborador ativo ou ex', soon: true },
          { label: 'Exportação de dados via API REST', soon: true },
          { label: 'Agendamento inteligente conciliando agendas', soon: true },
          { label: 'Gestão de erros de integração, dead-letter', soon: true },
        ],
      },
    ],
    trust: [
      { label: 'SSO: SAML, LDAP e AD' },
      { label: 'Conformidade com a LGPD' },
      { label: 'Criptografia de ponta a ponta' },
      { label: 'Proteção contra OWASP Top 10' },
      { label: 'Uptime de 99,5%' },
      { label: '300 mil candidaturas por ano' },
      { label: '2.500+ processos simultâneos' },
      { label: 'Alta performance e baixa latência' },
      { label: 'Auditoria e logs completos' },
      { label: 'Atualização contínua em SaaS' },
    ],
    /* Planos · valores placeholder a confirmar com o comercial (a planilha
       de entrega não traz preço). Ativar funciona via activePlanId. */
    /* Copy da seção de planos · o R&S não tem plano grátis nem modelo Básico/PRO
       (é Essencial/Profissional/Enterprise, pagos), então sobrescreve o default
       genérico do PricingSection. */
    pricingTitle: 'Planos que crescem com a sua operação',
    pricingSubtitle: 'Escolha a faixa do tamanho da sua operação · Essencial para começar, Profissional para escalar a triagem e o volume, Enterprise sob medida para alto volume.',
    /* Faixas derivadas do estudo de mercado (.nutshell/product/rs-pricing-research.md).
       Valores em R$ = estimativa de posicionamento competitivo (undercut da Abler, único
       preço público confirmado no BR: Essencial R$ 500/mês). Reconfirmar com o comercial. */
    pricingPlans: [
      {
        id: 'essencial',
        name: 'Essencial',
        monthlyPrice: 'R$ 299',
        priceFrom: true,
        priceSecondary: 'por mês · até 5 vagas ativas · 1 recrutador',
        ctaLabel: 'Ativar',
        ctaVariant: 'outline',
        tagline: 'Para começar a estruturar seu recrutamento com vagas, processos e avaliações.',
        features: [],
      },
      {
        id: 'profissional',
        name: 'Profissional',
        recommended: true,
        monthlyPrice: 'R$ 899',
        priceFrom: true,
        priceSecondary: 'por mês · vagas ilimitadas · até 5 recrutadores · IA de triagem',
        ctaLabel: 'Ativar',
        ctaVariant: 'primary',
        tagline: 'Recrutamento completo com IA, microsite, dashboards e comunicação com o candidato.',
        features: [],
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        monthlyPrice: 'Sob consulta',
        priceSecondary: 'recrutadores e vagas ilimitados · alto volume',
        ctaLabel: 'Falar com consultor',
        ctaVariant: 'outline',
        tagline: 'Recrutadores e processos ilimitados, API aberta, multicanal e RBAC granular para operações de alto volume.',
        features: [],
      },
    ],
    steps: [
      'Crie a vaga e o processo com apoio da IA',
      'Divulgue no microsite e receba candidaturas',
      'Conduza triagem, avaliações e contratação num só lugar',
    ],
    faq: [
      {
        question: 'O R&S dá conta de alto volume de candidaturas?',
        answer: 'Sim. A plataforma foi dimensionada para 300 mil candidaturas por ano e mais de 2.500 processos seletivos simultâneos, com uptime de 99,5%.',
      },
      {
        question: 'Como a IA ajuda no processo seletivo?',
        answer: 'A IA sugere cargos e descrições de vaga, ajuda a gerar perguntas de prova e, nas próximas entregas, apoia a triagem com score e ranqueamento dos candidatos.',
      },
      {
        question: 'E a conformidade com a LGPD?',
        answer: 'O R&S é compatível com a LGPD, com criptografia de ponta a ponta, controle de acesso a dados sensíveis e trilha de auditoria completa.',
      },
      {
        question: 'O que já está disponível e o que vem por aí?',
        answer: 'Criação de vagas e processos, avaliações ilimitadas, pareceres e a candidatura no microsite já estão no ar. Dashboards, triagem por IA, portal do candidato e integrações estão marcados como Em breve.',
      },
      {
        question: 'O R&S substitui a ferramenta de recrutamento que já uso?',
        answer: 'Sim. Ele cobre o processo de ponta a ponta: criação de vagas com apoio da IA, etapas e provas configuráveis, candidatura no microsite e registro de pareceres, num só lugar. Dashboards, triagem por IA e portal do candidato estão marcados como Em breve.',
      },
      {
        question: 'Quais tipos de avaliação posso aplicar?',
        answer: 'Provas, testes e entrevistas ilimitados, com etapas configuráveis por template. Em breve: provas randomizadas com correção automática, banco de cases e questões com gabarito, perguntas eliminatórias na inscrição e testes psicométricos e DISC.',
      },
      {
        question: 'Consigo personalizar a página de vagas?',
        answer: 'A candidatura otimizada já está disponível. Em breve: microsite com filtros por local, área, cargo e cronograma, conteúdo institucional e vídeos, e um CMS para gerenciar banners e conteúdos.',
      },
      {
        question: 'O R&S integra com os meus sistemas?',
        answer: 'No roadmap (Em breve): integração com sistemas via API, exportação de dados via API REST, publicação automática em LinkedIn e job boards, e recebimento centralizado multicanal com deduplicação.',
      },
      {
        question: 'Por onde o candidato se candidata?',
        answer: 'Pelo microsite de vagas da empresa: ele encontra a vaga, anexa o currículo e participa das etapas sem burocracia e sem login corporativo. A candidatura otimizada já está disponível. Em breve: portal do candidato aprimorado (status, documentos e benefícios), acesso multi-dispositivo (mobile) e acessibilidade para PCD.',
      },
      {
        question: 'Por quais canais o candidato recebe as comunicações?',
        answer: 'No roadmap (Em breve): e-mails personalizados por etapa, notificações automáticas de prazos, atualização de status por e-mail, SMS e WhatsApp, e acompanhamento em tempo real. Também previstos chatbot para dúvidas do candidato e pesquisas de satisfação ao longo da jornada (CX).',
      },
      {
        question: 'Como funciona o acesso da equipe de recrutamento?',
        answer: 'O acesso da equipe de RH (recrutadores e gestores) é via SSO, que o Smartleader já oferece por padrão. Perfis e permissões granulares (RBAC) por função e dashboards com acesso por regional estão marcados como Em breve. Candidatos não precisam de login corporativo: se inscrevem direto no microsite.',
      },
    ],
  },
  {
    id: 'smartboarding',
    name: 'SmartBoarding',
    description: 'Admissão 100% digital e onboarding que engaja, conectados à gestão de pessoas.',
    plan: 'basic',
    status: 'new',
    iconGradientFrom: '#6366f1',
    iconGradientTo: '#0ea5e9',
    gradientFrom: '#4f46e5',
    gradientTo: '#0369a1',
    accentColor: '#6366f1',
    iconName: 'smartboarding',
    tagline: 'Admissão digital & onboarding · do aceite da proposta ao primeiro dia produtivo, sem papel.',
    contentTitle: 'Admissão 100% digital e onboarding que engaja, em uma só plataforma',
    contentSubtitle:
      'Admita novos colaboradores sem papel, com assinatura eletrônica e qualificação cadastral no eSocial, e integre cada pessoa com trilhas de onboarding conectadas à gestão de desempenho, metas e desenvolvimento da Smartleader.',
    featuresTitle: 'Tudo o que a admissão e o onboarding precisam',
    mediaItems: [
      { type: 'image', src: '/assets/images/smartapps/smartboarding/admissions-pipeline.svg', alt: 'Lista de admissões com status Aguardando, Em andamento e Concluído, processo aplicado a cada pessoa e progresso nos passos' },
      { type: 'image', src: '/assets/images/smartapps/smartboarding/onboarding-process-builder.svg', alt: 'Editor de processos por cargo e vínculo com itens ordenados: documentos, campos pessoais, assinatura, termos, checklist e treinamento' },
      { type: 'image', src: '/assets/images/smartapps/smartboarding/digital-signature-evidence.svg', alt: 'Assinatura digital com código de verificação por e-mail, CPF confirmado e trilha de auditoria com data, IP e hash do envelope' },
      { type: 'image', src: '/assets/images/smartapps/smartboarding/collaborator-player.svg', alt: 'Experiência do novo colaborador no celular, no passo 5 de 13, com a lista de etapas e o acompanhamento do RH' },
    ],
    featuresSubtitle: 'Do envio dos documentos ao acompanhamento das primeiras semanas, num fluxo só.',
    contentBlocks: [
      { heading: 'Sem papel, sem retrabalho' },
      { text: 'O candidato envia documentos e dados pelo celular. O DP recebe tudo organizado, validado e pronto para o cadastro.' },
      { heading: 'Assinatura com validade jurídica' },
      { text: 'Contrato e termos assinados eletronicamente, com trilha de evidências (CPF, código por e-mail ou SMS, data e IP).' },
      { heading: 'eSocial sem surpresa' },
      { text: 'Qualificação cadastral antes do envio evita rejeição de evento e retrabalho na folha.' },
      { heading: 'Onboarding que engaja' },
      { text: 'Trilhas e checklists conectados a desempenho, metas e PDI fazem o novo colaborador render desde a primeira semana.' },
    ],
    features: [
      {
        label: 'Coleta digital de documentos',
        title: 'Coleta digital de documentos',
        description: 'Formulário e upload guiados pelo celular, com campos pessoais configuráveis e validação automática.',
        visual: 'sbDocs',
      },
      {
        label: 'Assinatura eletrônica',
        title: 'Assinatura eletrônica',
        description: 'Contrato, políticas e termos assinados em minutos, com evidências completas para auditoria.',
        visual: 'sbSign',
      },
      {
        label: 'Qualificação cadastral eSocial',
        title: 'Qualificação cadastral eSocial',
        description: 'CPF, NIS e dados cadastrais conferidos antes da admissão, sem evento rejeitado.',
        visual: 'sbEsocial',
      },
      {
        label: 'Checklist de onboarding',
        title: 'Checklist de onboarding',
        description: 'Tarefas do RH, do gestor e do novo colaborador num só lugar, com prazo e responsável.',
        visual: 'sbChecklist',
      },
      {
        label: 'Trilhas de onboarding',
        title: 'Trilhas de onboarding',
        description: 'Treinamentos, vídeos e marcos por cargo ou área, integrados à universidade corporativa.',
        visual: 'sbTrail',
      },
      {
        label: 'Acompanhamento do novo colaborador',
        title: 'Acompanhamento do novo colaborador',
        description: 'Visão por pessoa do que já foi feito e do que está atrasado, para agir antes do problema.',
        visual: 'sbFollowUp',
      },
    ],
    roadmap: [
      {
        theme: 'Admissão digital',
        icon: 'clipboard',
        items: [
          { label: 'Coleta de documentos pelo celular' },
          { label: 'Campos pessoais configuráveis por processo' },
          { label: 'Assinatura eletrônica com trilha de evidências' },
          { label: 'Processos de admissão por grupo e cargo' },
          { label: 'Leitura automática de documentos com IA', soon: true },
        ],
      },
      {
        theme: 'Onboarding',
        icon: 'wand',
        items: [
          { label: 'Checklist de onboarding com responsáveis' },
          { label: 'Trilhas de onboarding por cargo ou área' },
          { label: 'Acompanhamento do novo colaborador' },
          { label: 'Pesquisa de experiência de 30, 60 e 90 dias', soon: true },
        ],
      },
      {
        theme: 'Conformidade',
        icon: 'shield',
        items: [
          { label: 'Qualificação cadastral eSocial' },
          { label: 'Armazenamento seguro de documentos' },
          { label: 'Conformidade com a LGPD' },
        ],
      },
      {
        theme: 'Integrações',
        icon: 'plug',
        items: [
          { label: 'Conectado a desempenho, metas e PDI da Smartleader' },
          { label: 'Integração com o R&S (candidato aprovado vira admissão)', soon: true },
          { label: 'Envio para a folha via Smart Connector', soon: true },
        ],
      },
    ],
    trust: [
      { label: 'Implantação grátis em todos os planos' },
      { label: 'Franquia anual de uso livre' },
      { label: '100% sem papel' },
      { label: 'Conformidade com a LGPD' },
      { label: 'Assinatura com validade jurídica' },
      { label: 'Qualificação cadastral eSocial' },
    ],
    pricingTitle: 'Escolha o plano do tamanho das suas contratações',
    pricingSubtitle: 'Contrato anual com pagamento mensal · a franquia é anual e de uso livre, e a implantação é grátis em todos os planos.',
    pricingPlans: toPricingPlans(),
    admissionPricing: true,
    steps: [
      'Escolha o plano pela quantidade de admissões por ano',
      'Configure processos, documentos e trilhas com o nosso time',
      'Envie o link e admita sem papel',
    ],
    faq: [
      {
        question: 'Como funciona a franquia anual?',
        answer: 'Cada plano traz um número de admissões por ciclo de 12 meses, para usar no seu ritmo: todas num mês de pico ou distribuídas ao longo do ano. O saldo não utilizado é zerado ao fim do ciclo e a franquia renova inteira no ciclo seguinte. Consumiu tudo antes? Contrate um pacote de admissões extras na gestão de uso, pelo valor de excedente do seu plano.',
      },
      {
        question: 'O que muda entre os planos?',
        answer: 'Só o volume. Todos os planos têm o SmartBoarding completo: coleta digital de documentos, assinatura eletrônica, qualificação cadastral eSocial, armazenamento, checklist, trilhas e acompanhamento do novo colaborador. O que muda é a quantidade de admissões por ano e o valor da admissão extra.',
      },
      {
        question: 'O que conta como uma admissão?',
        answer: 'Um processo de admissão digital concluído. Processos em andamento ou cancelados não consomem a franquia.',
      },
      {
        question: 'Posso usar toda a franquia de uma vez?',
        answer: 'Sim. A franquia é anual e de uso livre: use tudo num mês de pico ou distribua ao longo do ano.',
      },
      {
        question: 'O que acontece com as admissões que eu não usar?',
        answer: 'São zeradas ao fim de cada ciclo de 12 meses, e a franquia renova inteira no ciclo seguinte.',
      },
      {
        question: 'E se a franquia acabar antes do fim do ciclo?',
        answer: 'Você contrata um pacote de admissões extras direto na gestão de uso, pelo valor de excedente do seu plano. O pacote entra na hora e aparece na próxima fatura.',
      },
      {
        question: 'Como funciona o plano Ilimitado?',
        answer: 'Admissões sem limite dentro da política de uso justo: até o equivalente a 100% do quadro ativo da empresa por ano, para os CNPJs do próprio cliente (não inclui admissões feitas para terceiros).',
      },
      {
        question: 'Tem custo de implantação?',
        answer: 'Não. A implantação é grátis em todos os planos.',
      },
      {
        question: 'Qual o prazo de contrato?',
        answer: 'Contrato anual com pagamento mensal e renovação automática. O preço é revisado anualmente.',
      },
      {
        question: 'Posso cancelar antes de 12 meses?',
        answer: 'Sim. Nesse caso, as admissões utilizadas acima da proporção do período pago são cobradas pelo valor de excedente do plano.',
      },
      {
        question: 'Posso trocar de plano?',
        answer: 'Sim, o upgrade pode ser feito a qualquer momento. As admissões já usadas são descontadas da nova franquia e o valor é ajustado proporcionalmente.',
      },
    ],
  },
];
