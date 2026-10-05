import type { FaqItem } from '../data';
import { formatBRL, formatNumber } from '../format';
import {
  SIA_ACTIONS,
  SIA_ALERT_THRESHOLDS,
  SIA_ANNUAL_DISCOUNT_LABEL,
  SIA_CREDIT_PACKS,
  SIA_MIN_SEATS_TEXT,
  SIA_PLANS,
  SIA_SEAT_TIERS,
  findSiaAction,
} from './plans';

/* ===================================================================
   SIA · textos da página que dependem do modelo de créditos.
   Números sempre vindos de sia/plans.ts (nada solto no texto).
   =================================================================== */

const basic = SIA_PLANS[0];
const enterprise = SIA_PLANS[SIA_PLANS.length - 1];
const tiers = SIA_SEAT_TIERS;
const tierList = `${tiers.slice(0, -1).map((p) => p.name).join(', ')} e ${tiers[tiers.length - 1].name}`;
const tierLadder = tiers.map((p) => `${p.name} ${formatNumber(p.creditsPerSeat ?? 0)} por ${formatBRL(p.pricePerSeat ?? 0)}`).join(', ');
const validity = SIA_CREDIT_PACKS[0].validityMonths;

function cost(id: Parameters<typeof findSiaAction>[0]): string {
  const credits = findSiaAction(id).credits;
  return `${formatNumber(credits)} ${credits === 1 ? 'crédito' : 'créditos'}`;
}

/** Quantidade de ações de IA disponíveis hoje (stat do callout). */
export const SIA_ACTION_COUNT = SIA_ACTIONS.length;

export const SIA_OVERVIEW_INTRO = `Facilite sua rotina de liderança com Inteligência Artificial especializada em gestão de pessoas · em poucos passos, a SIA passa a ser seu copiloto no dia a dia. Comece grátis no ${basic.name} e cresça pagando por usuário, no nível de uso que cada pessoa precisa.`;

export const SIA_OVERVIEW_KNOWLEDGE = `Em qualquer plano pago, suba a base de conhecimento da sua empresa · políticas internas, manuais, históricos, decisões e documentos próprios · e a SIA cria assistentes personalizados que pensam com o DNA da sua organização. Vira atendimento 24/7 pra qualquer colaborador tirar dúvida · de regras de férias a dilema de liderança · com a voz, a cultura e o tom da sua marca.`;

export const SIA_ASSISTANT_FEATURE = `Em qualquer plano pago, a SIA Assistente é parametrizada com o contexto específico da sua organização · políticas, valores, estrutura, ciclos internos. Respostas passam a refletir a linguagem e as práticas da empresa, não recomendações genéricas. Liderança consultiva no DNA da sua marca.`;

export const SIA_STEPS = [
  `A SIA já vem ativa no ${basic.name} · grátis pra até ${basic.maxSeats ?? 0} usuários testarem com o time`,
  'Use nas tarefas reais do dia a dia · feedback, 1:1, PDI, avaliações e pesquisas',
  'Escolha o nível de uso por usuário e pague só pelos usuários habilitados',
];

export const SIA_FAQ: FaqItem[] = [
  {
    question: 'O que é a SIA?',
    answer: 'É uma Inteligência Artificial especializada em gestão de pessoas, integrada ao Smartleader. Funciona como copiloto de liderança · apoia a criação de Feedbacks e PDIs, analisa relatórios de Avaliação trazendo pontos relevantes e planos de ação, responde perguntas sobre gestão, orienta em problemas complexos e traz dicas práticas pro dia a dia do líder. Não é uma IA genérica · é treinada pra o contexto de liderança corporativa.',
  },
  {
    question: 'Como a SIA ajuda em Feedbacks, PDIs e Avaliações?',
    answer: 'Em Feedbacks e PDIs · ao criar no Smartleader, a SIA sugere estrutura, tópicos relevantes e fraseado apropriado ao contexto (quem é o colaborador, qual o histórico, qual o objetivo). Você edita, ajusta e publica · mas começa com uma base sólida em vez de cabeça em branco. Em Avaliações · a SIA gera o relatório, identifica pontos críticos e padrões, e sugere planos de ação concretos pro líder agir já no próximo ciclo.',
  },
  {
    question: 'Como funcionam os créditos?',
    answer: `Cada ação da SIA consome créditos a partir de um mínimo: uma pergunta no chat a partir de ${cost('chat')}, um relatório individual da avaliação a partir de ${cost('individual-report')} e um relatório consolidado a partir de ${cost('consolidated-report')}. São estimativas: o consumo exato varia com o tamanho do conteúdo, o idioma e o modelo de IA usado. Os exemplos estão em "Como funcionam os créditos", na seção de planos.`,
  },
  {
    question: 'Ler um relatório que a SIA já gerou consome crédito?',
    answer: 'Não. Ver de novo um relatório já gerado é grátis · só gerar ou gerar de novo consome créditos. E se a IA falhar, a ação não consome.',
  },
  {
    question: 'Como a SIA é cobrada?',
    answer: `Por usuário habilitado na SIA, por mês, com mínimo de usuários cobrados (${SIA_MIN_SEATS_TEXT}). O admin escolhe quem usa a SIA e o plano define quantos créditos cada pessoa tem por mês: ${tierLadder} por usuário. No plano anual você tem ${SIA_ANNUAL_DISCOUNT_LABEL}.`,
  },
  {
    question: 'Os créditos são de cada usuário ou da empresa?',
    answer: 'De cada usuário. Cada pessoa tem a própria cota do mês, então quem usa mais não consome os créditos dos colegas. Créditos não usados não passam para outro usuário.',
  },
  {
    question: `O ${basic.name} é grátis mesmo?`,
    answer: `Sim. O ${basic.name} é para até ${basic.maxSeats ?? 0} usuários, com ${formatNumber(basic.creditsPerSeat ?? 0)} créditos por usuário por mês, sem cartão de crédito e sem prazo. Ele não tem recarga: quando precisar de mais, é só escolher um plano pago.`,
  },
  {
    question: 'O que muda entre os planos?',
    answer: `Só o nível de uso de cada usuário, ou seja, quantos créditos cada pessoa tem por mês. Os planos ${tierList} têm todos os recursos de IA da SIA, recarga e recarga automática, assistentes personalizados e base de conhecimento.`,
  },
  {
    question: 'Qual plano escolher?',
    answer: 'Pense no uso típico de cada pessoa. Quem tira dúvidas, melhora textos e prepara 1:1 cabe no Essencial; quem gera relatórios e PDIs, no Profissional ou no Business. Use a calculadora na seção de planos para comparar.',
  },
  {
    question: 'O que acontece quando a cota de um usuário acaba?',
    answer: `Ele passa a usar a reserva de recargas da empresa, se houver. Sem reserva, a ação fica bloqueada só para essa pessoa até a renovação, um upgrade ou uma recarga · nunca cobramos parcial. As recargas são ${SIA_CREDIT_PACKS.map((p) => `${formatNumber(p.credits)} créditos por ${formatBRL(p.price)}`).join(', ')}, e a recarga automática (Auto-CAP) compra créditos sozinha até o teto mensal definido pelo admin. O admin recebe alertas quando um usuário chega a ${SIA_ALERT_THRESHOLDS.slice(0, -1).map((t) => `${t}%`).join(', ')} e ${SIA_ALERT_THRESHOLDS[SIA_ALERT_THRESHOLDS.length - 1]}% da cota.`,
  },
  {
    question: 'Os créditos acumulam de um mês pro outro?',
    answer: `As cotas renovam todo mês, no dia de aniversário da contratação, e não acumulam. Os créditos de recarga valem ${validity} meses e ficam na reserva da empresa.`,
  },
  {
    question: 'Quem da empresa pode usar a SIA?',
    answer: `Quem o admin habilitar · ele liga e desliga cada usuário, e a cobrança acompanha os usuários habilitados (com o mínimo de cada plano: ${SIA_MIN_SEATS_TEXT}). No ${enterprise.name}, as cotas são definidas sob medida por área ou perfil.`,
  },
  {
    question: 'O que é a SIA Assistente?',
    answer: `É uma instância da SIA parametrizada com o contexto da sua empresa · políticas internas, valores, estrutura organizacional, ciclos de avaliação, linguagem da marca. As respostas passam a refletir a cultura da sua organização, não recomendações genéricas. Todos os planos pagos incluem assistentes personalizados e base de conhecimento própria · no ${enterprise.name}, sob medida.`,
  },
  {
    question: 'As minhas perguntas e dados ficam privados?',
    answer: 'Sim. A SIA opera dentro da infraestrutura do Smartleader · perguntas e respostas não treinam modelos externos, não são compartilhadas com outras empresas, não são expostas publicamente. Os assistentes personalizados são isolados por empresa · cada uma tem o próprio contexto fechado.',
  },
  {
    question: 'Como contratar ou trocar de plano?',
    answer: `O ${basic.name} já vem ativo. Pra um plano pago, clique em "Contratar" no card do plano · o upgrade libera a nova cota de cada usuário na hora, com cobrança proporcional, e o downgrade vale a partir do próximo ciclo. No ${enterprise.name}, clique em "Falar com consultor".`,
  },
];
