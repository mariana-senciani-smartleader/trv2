import type { FaqItem } from '../data';
import { formatBRL, formatNumber } from '../format';
import {
  SIA_ACTIONS,
  SIA_ALERT_THRESHOLDS,
  SIA_ANNUAL_DISCOUNT_LABEL,
  SIA_BASIC_CREDITS,
  SIA_CREDIT_PACKS,
  SIA_MAX_STEP,
  SIA_MIN_STEP,
  SIA_PLANS,
  SIA_VOLUME_TEXT,
  findSiaAction,
} from './plans';

/* ===================================================================
   SIA · textos da página que dependem do modelo de créditos.
   Números sempre vindos de sia/plans.ts (nada solto no texto).
   =================================================================== */

const basic = SIA_PLANS[0];
const pro = SIA_PLANS[1];
const enterprise = SIA_PLANS[SIA_PLANS.length - 1];
const validity = SIA_CREDIT_PACKS[0].validityMonths;

function cost(id: Parameters<typeof findSiaAction>[0]): string {
  const credits = findSiaAction(id).credits;
  return `${formatNumber(credits)} ${credits === 1 ? 'crédito' : 'créditos'}`;
}

/** Quantidade de ações de IA disponíveis hoje (stat do callout). */
export const SIA_ACTION_COUNT = SIA_ACTIONS.length;

export const SIA_OVERVIEW_INTRO = `Facilite sua rotina de liderança com Inteligência Artificial especializada em gestão de pessoas · em poucos passos, a SIA passa a ser seu copiloto no dia a dia. Experimente grátis no ${basic.name} e, no ${pro.name}, escolha quantos créditos a empresa usa por mês.`;

export const SIA_OVERVIEW_KNOWLEDGE = `No ${pro.name}, suba a base de conhecimento da sua empresa · políticas internas, manuais, históricos, decisões e documentos próprios · e a SIA cria assistentes personalizados que pensam com o DNA da sua organização. Vira atendimento 24/7 pra qualquer colaborador tirar dúvida · de regras de férias a dilema de liderança · com a voz, a cultura e o tom da sua marca.`;

export const SIA_ASSISTANT_FEATURE = `No ${pro.name}, a SIA Assistente é parametrizada com o contexto específico da sua organização · políticas, valores, estrutura, ciclos internos. Respostas passam a refletir a linguagem e as práticas da empresa, não recomendações genéricas. Liderança consultiva no DNA da sua marca.`;

export const SIA_STEPS = [
  `A SIA já vem ativa no ${basic.name} · ${formatNumber(SIA_BASIC_CREDITS)} créditos grátis por mês para a empresa experimentar`,
  'Use nas tarefas reais do dia a dia · feedback, 1:1, PDI, avaliações e pesquisas',
  `No ${pro.name}, escolha quantos créditos usar e como distribuir entre as pessoas`,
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
    answer: `Cada ação da SIA usa créditos, em média: uma pergunta no chat usa ${cost('chat')}, um relatório individual da avaliação ${cost('individual-report')} e um relatório consolidado ${cost('consolidated-report')}. O consumo exato varia com o tamanho do conteúdo, o idioma e o modelo de IA usado. Os exemplos estão em "Como funcionam os créditos", na seção de planos.`,
  },
  {
    question: 'Ler um relatório que a SIA já gerou consome crédito?',
    answer: 'Não. Ver de novo um relatório já gerado é grátis · só gerar ou gerar de novo consome créditos. E se a IA falhar, a ação não consome.',
  },
  {
    question: 'Como a SIA é cobrada?',
    answer: `Por créditos da empresa. No ${pro.name}, você assina a quantidade de créditos por mês, de ${formatNumber(SIA_MIN_STEP.credits)} a ${formatNumber(SIA_MAX_STEP.credits)}, e quanto mais créditos, menor o preço de cada um: ${SIA_VOLUME_TEXT}. Acima disso, o ${enterprise.name} tem condições sob medida. No plano anual você tem ${SIA_ANNUAL_DISCOUNT_LABEL} e recebe o total do ano de uma vez.`,
  },
  {
    question: 'Os créditos são da empresa ou de cada usuário?',
    answer: 'Da empresa. O admin escolhe como distribuir: no piloto automático, todos os usuários usam o mesmo saldo; no controle por usuário, ele escolhe quem pode usar a SIA e define um limite mensal para cada pessoa, para ninguém consumir o saldo dos colegas.',
  },
  {
    question: `O ${basic.name} é grátis mesmo?`,
    answer: `Sim. O ${basic.name} dá ${formatNumber(SIA_BASIC_CREDITS)} créditos por mês para a empresa experimentar a SIA, sem cartão de crédito e sem prazo. Ele não tem recarga: quando precisar de mais, é só escolher quantos créditos usar no ${pro.name}.`,
  },
  {
    question: 'Quantos créditos minha empresa precisa?',
    answer: 'Use a calculadora na seção de planos: informe quantas pessoas vão usar a SIA e o uso de uma pessoa típica no mês, e ela indica a faixa de créditos e o valor por mês. Você pode mudar de faixa quando quiser.',
  },
  {
    question: 'O que acontece quando os créditos acabam?',
    answer: `As ações da SIA ficam bloqueadas até a renovação, uma recarga ou a troca para uma faixa maior · nunca cobramos parcial. As recargas são ${SIA_CREDIT_PACKS.map((p) => `${formatNumber(p.credits)} créditos por ${formatBRL(p.price)}`).join(', ')}, e a recarga automática (Auto-CAP) compra créditos sozinha até o teto mensal definido pelo admin. O admin recebe alertas quando a empresa usa ${SIA_ALERT_THRESHOLDS.slice(0, -1).map((t) => `${t}%`).join(', ')} e ${SIA_ALERT_THRESHOLDS[SIA_ALERT_THRESHOLDS.length - 1]}% do saldo.`,
  },
  {
    question: 'Os créditos acumulam de um mês pro outro?',
    answer: `No plano mensal, não: os créditos renovam todo mês, no dia de aniversário da contratação, e o que sobra não passa para o mês seguinte. No plano anual, a empresa recebe de uma vez o total do ano (12 vezes a faixa) e usa como quiser até a renovação, inclusive tudo em um mês de ciclo de avaliação; o que sobrar no fim do ano não acumula. Os créditos de recarga valem ${validity} meses.`,
  },
  {
    question: 'Quem da empresa pode usar a SIA?',
    answer: 'Todos os usuários, no piloto automático. Se preferir, o admin ativa o controle por usuário e escolhe quem pode usar e quanto cada pessoa pode gastar por mês.',
  },
  {
    question: 'O que é a SIA Assistente?',
    answer: `É uma instância da SIA parametrizada com o contexto da sua empresa · políticas internas, valores, estrutura organizacional, ciclos de avaliação, linguagem da marca. As respostas passam a refletir a cultura da sua organização, não recomendações genéricas. O ${pro.name} inclui assistentes personalizados e base de conhecimento própria · no ${enterprise.name}, sob medida.`,
  },
  {
    question: 'As minhas perguntas e dados ficam privados?',
    answer: 'Sim. A SIA opera dentro da infraestrutura do Smartleader · perguntas e respostas não treinam modelos externos, não são compartilhadas com outras empresas, não são expostas publicamente. Os assistentes personalizados são isolados por empresa · cada uma tem o próprio contexto fechado.',
  },
  {
    question: 'Como contratar ou mudar a quantidade de créditos?',
    answer: `O ${basic.name} já vem ativo. Para o ${pro.name}, clique em "Escolher créditos" e selecione a faixa · uma faixa maior libera os créditos na hora, com cobrança proporcional, e uma menor vale a partir do próximo ciclo. No ${enterprise.name}, clique em "Falar com consultor".`,
  },
];
