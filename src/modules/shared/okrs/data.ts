import type { CheckIn, Cycle, KeyResult, OKR } from './types';

const now = new Date();
const DAY_MS = 1000 * 60 * 60 * 24;

/* Ciclos são períodos de MESES REDONDOS: começam no dia 1 e terminam no último dia do
   mês. A DURAÇÃO é configuração do cliente · mensal, bimestral, trimestral, quadrimestral,
   semestral ou anual · e nada na lógica de ciclo depende dela: validação, janela de ajuste,
   burn-up e status efetivo derivam das datas. Trocar `CYCLE_LENGTH_MONTHS` aqui exercita
   qualquer cadência no protótipo sem tocar em mais nada.
   Contíguos de propósito: o sucessor começa no dia seguinte ao fim do anterior. A
   sobreposição de 1 mês da regra de negócio NÃO é de datas · é a janela de ajuste, que
   roda automática no primeiro mês do sucessor (ver `resolveAutoClosedCycleIds` em
   `logic/cycles.ts`).
   O nome sai das datas, nunca hardcoded: o seed é relativo a hoje pra não envelhecer,
   então rótulo na mão dessincroniza · era o caso antes, com um "Q1 2026" de junho a agosto. */

/** Cadências suportadas · divisores de 12, pra o ciclo alinhar com o ano. */
type CycleLengthMonths = 1 | 2 | 3 | 4 | 6 | 12;

/** Duração do ciclo em meses · trocar aqui exercita a cadência inteira no protótipo. */
const CYCLE_LENGTH_MONTHS: CycleLengthMonths = 3;

const MONTHS_SHORT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

interface CyclePeriod {
  label: string;
  start: Date;
  end: Date;
}

/* Rótulo default por cadência · `year` e `index` (posição do ciclo dentro do ano). No
   produto o nome é digitado pelo usuário no modal, isso é só o texto do seed. O
   quadrimestral usa o formato por mês ("Mai a Ago 2026") em vez de inventar sigla ambígua
   (T1 se confunde com trimestre). Mapa em vez de `switch` porque o TS estreita
   `CYCLE_LENGTH_MONTHS` pro literal do default e daria case inalcançável. */
const CYCLE_LABEL: Record<CycleLengthMonths, (year: number, index: number) => string> = {
  1: (year, index) => `${MONTHS_SHORT[index]} ${year}`,
  2: (year, index) => `B${index + 1} ${year}`,
  3: (year, index) => `Q${index + 1} ${year}`,
  4: (year, index) => `${MONTHS_SHORT[index * 4]} a ${MONTHS_SHORT[index * 4 + 3]} ${year}`,
  6: (year, index) => `S${index + 1} ${year}`,
  12: year => `${year}`,
};

/** Período de ciclo deslocado em `offset` ciclos a partir do que contém hoje. */
const cycleFromNow = (offset: number): CyclePeriod => {
  const perYear = 12 / CYCLE_LENGTH_MONTHS;
  const index = Math.floor(now.getMonth() / CYCLE_LENGTH_MONTHS) + offset;
  const year = now.getFullYear() + Math.floor(index / perYear);
  const normalized = ((index % perYear) + perYear) % perYear; // offset negativo vira o ano
  const firstMonth = normalized * CYCLE_LENGTH_MONTHS;
  return {
    label: CYCLE_LABEL[CYCLE_LENGTH_MONTHS](year, normalized),
    start: new Date(year, firstMonth, 1),
    // Dia 0 do mês seguinte ao último do período = último dia do período.
    end: new Date(year, firstMonth + CYCLE_LENGTH_MONTHS, 0),
  };
};

// Ciclo corrente · ativo. O burn-up deriva o total de semanas das datas (~13 num
// trimestre, ~4 num mensal, ~52 num anual), então não há semana fixa pra manter aqui.
const currentCycle = cycleFromNow(0);
// Próximo ciclo · agendado (standby), porque o início ainda é futuro. Exercita o estado
// derivado `standby` no seletor e na Overview sem precisar simular data, e vira `active`
// sozinho quando a data simulada passar do startDate.
const nextCycle = cycleFromNow(1);
// Ciclos passados · encerrados. Existem pra exercitar o seletor: dá pra removê-los do
// dropdown (X · só em encerrado) e reabilitá-los em Configurações.
const prevCycle = cycleFromNow(-1);
const prev2Cycle = cycleFromNow(-2);

const cycleStartDate = currentCycle.start;
const cycleStart = cycleStartDate.toISOString();
const cycleEnd = currentCycle.end.toISOString();
const nextCycleStart = nextCycle.start.toISOString();
const nextCycleEnd = nextCycle.end.toISOString();
const prevCycleStart = prevCycle.start.toISOString();
const prevCycleEnd = prevCycle.end.toISOString();
const prev2CycleStart = prev2Cycle.start.toISOString();
const prev2CycleEnd = prev2Cycle.end.toISOString();

const daysAgo = (n: number) => new Date(now.getTime() - n * DAY_MS).toISOString();

export const mockCycles: Cycle[] = [
  {
    id: 'cycle-1',
    name: currentCycle.label,
    description: 'Ciclo corrente · foco em crescimento e retenção',
    startDate: cycleStart,
    endDate: cycleEnd,
    status: 'active',
    createdAt: cycleStart,
  },
  {
    id: 'cycle-next',
    name: nextCycle.label,
    description: 'Próximo ciclo · agendado, inicia no dia seguinte ao fim do atual',
    startDate: nextCycleStart,
    endDate: nextCycleEnd,
    status: 'active',
    createdAt: cycleStart,
  },
  {
    id: 'cycle-prev',
    name: prevCycle.label,
    description: 'Ciclo anterior · encerrado',
    startDate: prevCycleStart,
    endDate: prevCycleEnd,
    status: 'closed',
    createdAt: prevCycleStart,
  },
  {
    id: 'cycle-prev2',
    name: prev2Cycle.label,
    description: 'Dois ciclos atrás · encerrado',
    startDate: prev2CycleStart,
    endDate: prev2CycleEnd,
    status: 'closed',
    createdAt: prev2CycleStart,
  },
];

export const mockOKRs: OKR[] = [
  {
    id: 'okr-1',
    cycleId: 'cycle-1',
    title: 'Aumentar a receita recorrente da empresa',
    description: 'Garantir crescimento sustentável de MRR',
    owner: 'Organização',
    ownerType: 'organization',
    responsible: 'Roberto Almeida',
    active: true,
    createdAt: cycleStart,
  },
  {
    id: 'okr-2',
    cycleId: 'cycle-1',
    title: 'Melhorar a experiência do cliente',
    description: 'Reduzir atritos e aumentar satisfação',
    owner: 'Organização',
    ownerType: 'organization',
    responsible: 'Roberta Souza',
    active: true,
    createdAt: cycleStart,
  },
  {
    id: 'okr-3',
    cycleId: 'cycle-1',
    title: 'Escalar aquisição de novos clientes',
    owner: 'Mariana Costa',
    ownerType: 'team',
    responsible: 'Mariana Costa',
    sector: 'Marketing',
    parentOkrId: 'okr-1',
    active: true,
    createdAt: cycleStart,
  },
  {
    id: 'okr-4',
    cycleId: 'cycle-1',
    title: 'Reduzir churn de clientes enterprise',
    owner: 'Rafael Souza',
    ownerType: 'team',
    responsible: 'Rafael Souza',
    sector: 'CS',
    parentOkrId: 'okr-2',
    active: true,
    createdAt: cycleStart,
  },
  {
    id: 'okr-7',
    cycleId: 'cycle-1',
    title: 'Elevar a qualidade do atendimento de suporte',
    owner: 'Tatiane Ramos',
    ownerType: 'team',
    responsible: 'Tatiane Ramos',
    sector: 'Suporte',
    parentOkrId: 'okr-2',
    active: true,
    createdAt: cycleStart,
  },
  {
    id: 'okr-5',
    cycleId: 'cycle-1',
    title: 'Aumentar a velocidade de entrega de funcionalidades',
    owner: 'Juliana Lima',
    ownerType: 'team',
    responsible: 'Juliana Lima',
    sector: 'Produto',
    parentOkrId: 'okr-2',
    active: true,
    createdAt: cycleStart,
  },
  {
    id: 'okr-6',
    cycleId: 'cycle-1',
    title: 'Lançar o produto Smartleader Copilot',
    description: 'Squad multidisciplinar para o go-to-market do novo produto',
    owner: 'Patrícia Gomes',
    ownerType: 'team',
    responsible: 'Patrícia Gomes',
    sector: 'Squad',
    parentOkrId: 'okr-1',
    active: true,
    createdAt: cycleStart,
  },
];

export const mockKRs: KeyResult[] = [
  {
    id: 'kr-1',
    okrId: 'okr-1',
    title: 'Atingir R$ 500k de MRR',
    responsible: 'Carlos Silva',
    targetValue: 500000,
    currentValue: 320000,
    initialValue: 250000,
    type: 'growth',
    unit: 'R$',
    active: true,
    // Seed do "Nível de confiança" (feature opcional) · log com o MAIS RECENTE
    // PRIMEIRO. Dois KRs semeados pra pill aparecer na árvore sem declarar na mão.
    confidenceLog: [
      {
        id: 'conf-kr1-2',
        level: 'high',
        justification:
          'Pipeline coberto para o restante do ciclo e dois contratos grandes em assinatura.',
        declaredAt: daysAgo(11),
        declaredBy: 'Carlos Silva',
      },
      {
        id: 'conf-kr1-1',
        level: 'medium',
        justification: 'Começo de ciclo com pipeline ainda em formação.',
        declaredAt: daysAgo(45),
        declaredBy: 'Carlos Silva',
      },
    ],
    /* Alinhado ao check-in mais recente do seed (`ci-1`, daysAgo(2)) · estava em
       daysAgo(11) e a mesma tela dizia "11 dias sem atualização" pra um KR cujo último
       check-in no histórico era de 2 dias atrás. */
    lastCheckinDate: daysAgo(2),
    createdAt: cycleStart,
  },
  {
    id: 'kr-2',
    okrId: 'okr-1',
    title: 'Fechar 30 novos contratos enterprise',
    responsible: 'Ana Oliveira',
    targetValue: 30,
    currentValue: 12,
    initialValue: 0,
    type: 'growth',
    unit: 'UN',
    active: true,
    lastCheckinDate: daysAgo(12),
    createdAt: cycleStart,
  },
  {
    id: 'kr-3',
    okrId: 'okr-2',
    title: 'Reduzir NPS detratores para 5%',
    responsible: 'Marina Costa',
    targetValue: 5,
    currentValue: 12,
    initialValue: 18,
    type: 'reduction',
    unit: '%',
    active: true,
    // Três entradas · o KR que PIORA ao longo do ciclo é o caso que o histórico
    // de confiança existe pra tornar visível (alta → média → baixa).
    confidenceLog: [
      {
        id: 'conf-kr3-3',
        level: 'low',
        justification:
          'A queda estacionou depois da última release · depende da correção dos tickets de suporte.',
        declaredAt: daysAgo(7),
        declaredBy: 'Marina Costa',
      },
      {
        id: 'conf-kr3-2',
        level: 'medium',
        justification: 'Ritmo de queda desacelerou · acompanhando semana a semana.',
        declaredAt: daysAgo(28),
        declaredBy: 'Marina Costa',
      },
      {
        id: 'conf-kr3-1',
        level: 'high',
        justification: 'Plano de ação aprovado e time alocado desde o início do ciclo.',
        declaredAt: daysAgo(52),
        declaredBy: 'Marina Costa',
      },
    ],
    /* Único KR da subárvore do Líder de Org (`okr-2`) com check-in na semana CORRENTE ·
       sem ele o zoom da semana atual abre vazio nessa perspectiva, e o líder é o perfil
       que mais usa a Overview. Já era 'atualizado' em daysAgo(7), então o status e a lista
       de pendências não mudam. */
    lastCheckinDate: daysAgo(2),
    createdAt: cycleStart,
  },
  {
    id: 'kr-4',
    okrId: 'okr-2',
    title: 'Atingir CSAT de 92%',
    responsible: 'Pedro Santos',
    targetValue: 92,
    currentValue: 85,
    initialValue: 78,
    type: 'growth',
    unit: '%',
    active: true,
    lastCheckinDate: daysAgo(10),
    createdAt: cycleStart,
  },
  {
    id: 'kr-5',
    okrId: 'okr-3',
    title: 'Gerar 5.000 leads qualificados',
    responsible: 'Julia Mendes',
    targetValue: 5000,
    currentValue: 2100,
    initialValue: 0,
    type: 'growth',
    unit: 'UN',
    active: true,
    lastCheckinDate: daysAgo(2),
    createdAt: cycleStart,
  },
  {
    id: 'kr-7',
    okrId: 'okr-3',
    parentKrId: 'kr-5',
    title: 'Gerar 3.000 leads via campanhas de LinkedIn',
    responsible: 'Fernanda Alves',
    targetValue: 3000,
    currentValue: 1400,
    initialValue: 0,
    type: 'growth',
    unit: 'UN',
    active: true,
    lastCheckinDate: daysAgo(12),
    createdAt: cycleStart,
  },
  {
    id: 'kr-8',
    okrId: 'okr-3',
    parentKrId: 'kr-5',
    title: 'Gerar 2.000 leads via Google Ads',
    responsible: 'Bruno Tavares',
    targetValue: 2000,
    currentValue: 3000,
    initialValue: 0,
    type: 'growth',
    unit: 'UN',
    // Exemplo de sub-KR com Visibilidade restrita · visível só ao responsável
    // (Bruno), gestor (Mariana · dona do okr-3) e admin. A colaboradora sibling
    // Fernanda (dona do kr-7, mesmo KR de origem kr-5) NÃO enxerga este KR.
    restricted: true,
    active: true,
    lastCheckinDate: daysAgo(7),
    createdAt: cycleStart,
  },
  {
    id: 'kr-14',
    okrId: 'okr-3',
    title: 'Elevar taxa de conversão das landing pages para 4%',
    responsible: 'Mariana Costa',
    targetValue: 4,
    currentValue: 2.1,
    initialValue: 1.5,
    type: 'growth',
    unit: '%',
    active: true,
    /* daysAgo(4) · é o único KR raiz de Marketing dentro da janela de 7 dias, e é ele que
       tira o card de "Status por time" de um zero seco: com todo mundo em 0% o gráfico não
       exercita os três tons (verde/âmbar/vermelho) que a régua tem. Marketing fica em 33%
       (1 de 3 · vermelho COM número), Squad 1 em 67% (âmbar) e Produto em 100% (verde). */
    lastCheckinDate: daysAgo(4),
    createdAt: cycleStart,
  },
  {
    id: 'kr-6',
    okrId: 'okr-4',
    title: 'Reduzir churn para 2%',
    responsible: 'Rafael Lima',
    targetValue: 2,
    currentValue: 4.5,
    initialValue: 6,
    type: 'reduction',
    unit: '%',
    active: true,
    lastCheckinDate: daysAgo(9),
    createdAt: cycleStart,
  },
  {
    id: 'kr-9',
    okrId: 'okr-5',
    title: 'Reduzir tempo médio de ciclo de desenvolvimento para 5 dias',
    responsible: 'Lucas Ferreira',
    targetValue: 5,
    currentValue: 8,
    initialValue: 12,
    type: 'reduction',
    unit: 'dias',
    active: true,
    lastCheckinDate: daysAgo(2),
    createdAt: cycleStart,
  },
  {
    id: 'kr-10',
    okrId: 'okr-5',
    parentKrId: 'kr-9',
    title: 'Automatizar pipeline de deploy reduzindo para 1h',
    responsible: 'Camila Rocha',
    targetValue: 1,
    currentValue: 3,
    initialValue: 6,
    type: 'reduction',
    unit: 'horas',
    active: true,
    lastCheckinDate: daysAgo(7),
    createdAt: cycleStart,
  },
  {
    id: 'kr-11',
    okrId: 'okr-5',
    parentKrId: 'kr-9',
    title: 'Reduzir bugs em produção para 2 por sprint',
    responsible: 'Diego Martins',
    targetValue: 2,
    currentValue: 5,
    initialValue: 9,
    type: 'reduction',
    unit: 'bugs',
    active: true,
    lastCheckinDate: daysAgo(14),
    createdAt: cycleStart,
  },
  {
    id: 'kr-12',
    okrId: 'okr-4',
    title: 'Aumentar NPS de clientes enterprise para 70',
    responsible: 'Rafael Lima',
    targetValue: 70,
    currentValue: 45,
    initialValue: 30,
    type: 'growth',
    unit: 'UN',
    active: true,
    lastCheckinDate: daysAgo(9),
    createdAt: cycleStart,
  },
  {
    id: 'kr-13',
    okrId: 'okr-4',
    title: 'Realizar 50 reuniões de sucesso com clientes',
    responsible: 'Rafael Lima',
    targetValue: 50,
    currentValue: 15,
    initialValue: 0,
    type: 'growth',
    unit: 'UN',
    active: true,
    lastCheckinDate: daysAgo(9),
    createdAt: cycleStart,
  },
  {
    id: 'kr-15',
    okrId: 'okr-6',
    title: 'Gerar 1.000 leads qualificados para o lançamento',
    responsible: 'Julia Mendes',
    targetValue: 1000,
    currentValue: 350,
    initialValue: 0,
    type: 'growth',
    unit: 'UN',
    sector: 'Marketing',
    active: true,
    lastCheckinDate: daysAgo(3),
    createdAt: cycleStart,
  },
  {
    id: 'kr-16',
    okrId: 'okr-6',
    title: 'Entregar o MVP em produção até a data de lançamento',
    responsible: 'Lucas Ferreira',
    targetValue: 100,
    currentValue: 60,
    initialValue: 0,
    type: 'growth',
    unit: '%',
    sector: 'Tecnologia',
    active: true,
    lastCheckinDate: daysAgo(5),
    createdAt: cycleStart,
  },
  /* Segundo KR pendente do Diego Martins, agora num SQUAD (`okr-6`) e não na área dele.
     `computeResponsibleMap` agrupa por responsável + TIME, então ele passa a aparecer em
     duas linhas de "Responsáveis por KRs sem atualização" (Produto, 14 dias · Squad 1, 10
     dias). Era o caso que faltava no seed: pessoa emprestada a um squad continua
     respondendo pela área de origem, e a cobrança de check-in tem que mostrar os dois
     contextos em vez de somar tudo num card só. Folha (sem `parentKrId`) · é o que dá a
     ele histórico semanal gerado, ver `buildWeeklyCheckInHistory`. */
  {
    id: 'kr-21',
    okrId: 'okr-6',
    title: 'Cobrir 80% do Copilot com testes automatizados',
    responsible: 'Diego Martins',
    targetValue: 80,
    currentValue: 45,
    initialValue: 20,
    type: 'growth',
    unit: '%',
    /* `sector` do KR é a área de ORIGEM de quem responde (mesmo padrão do `kr-16`, que é
       'Tecnologia' num OKR de squad) · não é o time do OKR. */
    sector: 'Produto',
    active: true,
    lastCheckinDate: daysAgo(10),
    createdAt: cycleStart,
  },
  {
    id: 'kr-17',
    okrId: 'okr-7',
    title: 'Resolver 95% dos tickets dentro do SLA',
    responsible: 'Tatiane Ramos',
    targetValue: 95,
    currentValue: 82,
    initialValue: 70,
    type: 'growth',
    unit: '%',
    sector: 'Suporte',
    active: true,
    /* daysAgo(3) · Suporte tem UM KR raiz, então ele é 0% ou 100%: é o time que consegue
       pintar o verde no card de status sem inventar KR novo. Ver a nota do `kr-14` sobre os
       três tons.
       ⚠️ Não usar daysAgo(7) pra "atualizado" · 7 é exatamente o limite (`<= 7`), então o
       KR vira atrasado sozinho na virada do dia e o seed muda de cor sem ninguém mexer. */
    lastCheckinDate: daysAgo(3),
    createdAt: cycleStart,
  },
  // Decomposição SEM check-in ainda · progresso ZERO nos sub-KRs (nenhum tem
  // lastCheckinDate). Demonstra o KR de origem com a unidade de medida ainda EDITÁVEL · a
  // trava de unidade só passa a valer após o primeiro check-in num sub-KR (card 86ahbgzaa).
  {
    id: 'kr-18',
    okrId: 'okr-3',
    title: 'Publicar 4 estudos de caso de clientes',
    responsible: 'Mariana Costa',
    targetValue: 4,
    currentValue: 0,
    initialValue: 0,
    type: 'growth',
    unit: 'UN',
    active: true,
    createdAt: cycleStart,
  },
  {
    id: 'kr-19',
    okrId: 'okr-3',
    parentKrId: 'kr-18',
    title: 'Publicar 2 estudos do setor financeiro',
    responsible: 'Fernanda Alves',
    targetValue: 2,
    currentValue: 0,
    initialValue: 0,
    type: 'growth',
    unit: 'UN',
    active: true,
    createdAt: cycleStart,
  },
  {
    id: 'kr-20',
    okrId: 'okr-3',
    parentKrId: 'kr-18',
    title: 'Publicar 2 estudos do setor varejo',
    responsible: 'Bruno Tavares',
    targetValue: 2,
    currentValue: 0,
    initialValue: 0,
    type: 'growth',
    unit: 'UN',
    active: true,
    createdAt: cycleStart,
  },
];

/**
 * Check-ins escritos à mão · existem pelos DETALHES que a geração não produz: evidência
 * anexada, thread de análise do gestor, consolidação de sub-KR. São poucos de propósito.
 * O histórico de cadência semanal vem depois, derivado dos KRs (ver
 * `buildWeeklyCheckInHistory`).
 */
const seededCheckIns: CheckIn[] = [
  {
    id: 'ci-1',
    krId: 'kr-1',
    value: 320000,
    previousValue: 290000,
    responsible: 'Carlos Silva',
    comment: 'Fechamos 3 novos contratos esta semana',
    // Exemplo de evidência · data URLs abrem/baixam de verdade na sessão (protótipo).
    attachments: [
      {
        id: 'att-ci1-1',
        name: 'contratos-fechados-junho.csv',
        size: 412,
        type: 'text/csv',
        url: 'data:text/csv;charset=utf-8,Cliente,Plano,MRR%0AAcme%20Corp,Enterprise,12000%0ANimbus%20Ltda,Growth,8000%0AOrbita%20SA,Growth,10000',
      },
      {
        id: 'att-ci1-2',
        name: 'resumo-fechamento.txt',
        size: 96,
        type: 'text/plain',
        url: 'data:text/plain;charset=utf-8,Resumo%20da%20semana:%203%20contratos%20fechados,%20MRR%20de%20290k%20para%20320k.',
      },
    ],
    // Análise do gestor no histórico · thread visível ao colaborador (exemplo).
    managerComments: [
      {
        id: 'cic-ci1-1',
        author: 'Roberto Almeida',
        text: 'Ótimo avanço. Anexa o pipeline do próximo mês pra acompanharmos a tendência.',
        createdAt: daysAgo(1),
      },
    ],
    createdAt: daysAgo(2),
  },
  {
    id: 'ci-2',
    krId: 'kr-1',
    value: 290000,
    previousValue: 270000,
    responsible: 'Carlos Silva',
    createdAt: daysAgo(7),
  },
  // Check-ins da decomposição de kr-5 · vivem nos sub-KRs (o KR de origem não recebe
  // check-in direto). O detalhe do KR de origem mostra estes de forma consolidada (read-only).
  {
    id: 'ci-3',
    krId: 'kr-7',
    value: 800,
    /* Não zero de propósito · `previousValue: 0` (igual ao `initialValue` do KR) travava a
       geração de histórico deste KR: sem folga entre a linha de base e o primeiro
       check-in à mão, não há valor pra interpolar. Como `kr-7` é o ÚNICO KR da persona
       Colaborador (Fernanda Alves) com check-in, o efeito era a Overview dela abrir vazia
       nas 4 primeiras semanas do ciclo · o mesmo sintoma que o Líder tinha. Com folga, as
       semanas iniciais ganham a rampa de 0 a 250. */
    previousValue: 250,
    responsible: 'Fernanda Alves',
    createdAt: daysAgo(20),
  },
  {
    id: 'ci-4',
    krId: 'kr-7',
    value: 1400,
    previousValue: 800,
    responsible: 'Fernanda Alves',
    comment: 'Campanha de LinkedIn performando bem',
    createdAt: daysAgo(12),
  },
  {
    id: 'ci-5',
    krId: 'kr-8',
    value: 3000,
    previousValue: 1200,
    responsible: 'Bruno Tavares',
    comment: 'Google Ads escalou acima do previsto',
    createdAt: daysAgo(7),
  },
];

/** Cadência de check-in do seed · um por semana, a mesma que o burn-up divide no eixo. */
const CHECK_IN_CADENCE_DAYS = 7;

/**
 * Observações do histórico gerado · pool curto, sorteado por KR. Existe porque um
 * histórico inteiro sem nenhuma observação não é o que o usuário vê no produto: o campo é
 * opcional, então o realista é a maioria preenchida e algumas em branco.
 */
const CHECK_IN_NOTES = [
  'Avanço da semana dentro do previsto.',
  'Ritmo mantido, sem bloqueio novo.',
  'Semana mais lenta · dependência externa ainda em aberto.',
  'Recuperamos parte do atraso da semana anterior.',
  'Número conferido com o time na revisão semanal.',
  'Ajuste de rota já refletido neste resultado.',
  'Sem movimento relevante, mantendo o acompanhamento.',
];

/**
 * PRNG determinístico (mulberry32 com hash do id) · o seed do protótipo tem que ser o
 * MESMO a cada reload. Com `Math.random` o histórico mudava a cada F5 e dois prints da
 * mesma tela não batiam, o que inviabiliza teste de usabilidade e comparação A/B.
 */
const seededRandom = (seed: string): (() => number) => {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Arredonda como o KR · inteiro se a base do KR é inteira, senão uma decimal. */
const roundLikeKr = (kr: KeyResult, value: number): number =>
  [kr.initialValue, kr.currentValue, kr.targetValue].every(n => Number.isInteger(n))
    ? Math.round(value)
    : Math.round(value * 10) / 10;

/**
 * Histórico semanal de check-in · DERIVADO dos próprios KRs.
 *
 * O seed escrito à mão cobria 3 KRs, todos em `okr-1`/`okr-3`. O efeito colateral era o
 * ciclo quase vazio: das ~8 semanas decorridas só 3 tinham movimento, e nenhuma delas na
 * subárvore de `okr-2` · exatamente o domínio do Líder de Org. Resultado: o zoom da
 * semana respondia "Nenhum KR foi atualizado nesta semana" em TODA semana na perspectiva
 * de Líder, enquanto Admin e Colaborador mostravam movimento. A mesma tela contava
 * histórias diferentes por perfil, e a diferença era falta de dado, não regra de
 * visibilidade.
 *
 * Derivar do KR (em vez de escrever mais 70 objetos na mão) tem duas propriedades que
 * importam mais que o volume:
 *
 * - **Não contradiz nada que a tela já dizia.** O último check-in gerado cai EXATAMENTE
 *   no `lastCheckinDate` do KR e fecha no `currentValue`, então "9 dias sem atualização" e
 *   a lista de pendências continuam valendo. Onde já existe check-in à mão, a geração
 *   para na véspera do mais antigo e fecha no `previousValue` dele · a cadeia de valores
 *   do histórico não dá salto.
 * - **Segue o KR.** Mudar `currentValue`, `initialValue` ou `lastCheckinDate` de um KR
 *   reescreve o histórico dele junto. Um seed na mão dessincronizaria no primeiro ajuste.
 *
 * Só folha: KR de origem (com sub-KR) não recebe check-in direto · resultado e data dele
 * são consolidados dos filhos pelo Provider.
 */
function buildWeeklyCheckInHistory(krs: KeyResult[], seeded: CheckIn[]): CheckIn[] {
  const parentIds = new Set(krs.filter(kr => kr.parentKrId).map(kr => kr.parentKrId));
  const cadenceMs = CHECK_IN_CADENCE_DAYS * DAY_MS;
  const generated: CheckIn[] = [];

  krs.forEach(kr => {
    // Nunca atualizado (`kr-18`/`kr-19`/`kr-20`) é caso de teste da lista de pendências ·
    // gerar histórico pra ele apagaria o estado que ele existe pra exercitar.
    if (!kr.active || parentIds.has(kr.id) || !kr.lastCheckinDate) return;

    const own = [...seeded]
      .filter(checkIn => checkIn.krId === kr.id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    const oldestSeeded = own[0];
    /* Com check-in à mão, o gerado para na VÉSPERA dele e fecha no `previousValue` ·
       mesmo dia daria dois registros na mesma data pro mesmo KR. */
    const lastMs = oldestSeeded
      ? new Date(oldestSeeded.createdAt).getTime() - DAY_MS
      : new Date(kr.lastCheckinDate).getTime();
    const endValue = oldestSeeded ? oldestSeeded.previousValue : kr.currentValue;
    // Nada a interpolar (o check-in à mão já começa na linha de base) · caso do `kr-7`.
    if (endValue === kr.initialValue) return;

    const spanMs = lastMs - cycleStartDate.getTime();
    if (spanMs < cadenceMs) return;
    /* Passo de ATÉ uma semana, dividindo o span · com passo fixo de
       7 dias contado de trás pra frente, a sobra do começo do ciclo virava buraco: um KR
       com 40 dias de span rendia 5 semanas cheias e as duas PRIMEIRAS semanas do ciclo
       ficavam sem check-in em nenhum KR. Aqui a série cobre do início do ciclo até o
       `lastCheckinDate` sem pular semana, o último ponto cai exatamente na data que o KR
       declara, e o dia da semana varia entre KRs (o passo não é múltiplo de 7) · o que dá
       ao zoom diário do burn-up algo pra distribuir. */
    const points = Math.ceil(spanMs / cadenceMs) + 1;
    const stepMs = spanMs / (points - 1);
    const random = seededRandom(kr.id);
    /* Fase própria por KR · desloca a série INTEIRA dentro da semana. Sem ela o passo saía
       do mesmo cálculo pra todo mundo e os KRs caíam no mesmo dia: a S1 do ciclo abria com
       os 7 KRs do líder empilhados no sábado 4/07, e o zoom diário virava um degrau único
       em vez de uma subida. A fase preserva o espaçamento (logo nenhuma semana fica sem
       check-in) e só escolhe em QUE dia dela o KR aparece · de passagem, é ela que faz uns
       KRs abrirem já na primeira semana e outros só na segunda. O último ponto é imune:
       ele tem que cair no `lastCheckinDate` que o KR declara. */
    const phase = 0.15 + random() * 0.7;
    const stampAt = (index: number) =>
      index === points - 1
        ? lastMs
        : cycleStartDate.getTime() + Math.round((index + phase) * stepMs);
    /* Pesos acumulados · é o que mantém a curva MONOTÔNICA com jitter. Sortear o valor de
       cada semana à parte deixaria a série andar pra trás em algum ponto, e check-in que
       regride sem ser KR de redução lê como bug na tela. */
    const weights = Array.from({ length: points }, () => 0.6 + random() * 0.8);
    const totalWeight = weights.reduce((acc, weight) => acc + weight, 0);
    let accumulated = 0;
    const progress = weights.map(weight => {
      accumulated += weight;
      return accumulated / totalWeight;
    });

    let previousValue = kr.initialValue;
    for (let i = 0; i < points; i++) {
      /* Semana sem check-in · sem isso TODO KR aparece em TODA semana, e a lista "KRs
         atualizados na semana" repete o mesmo elenco de ponta a ponta do ciclo. Falha
         quieta, mas cara em teste de usabilidade: o participante lê cadência perfeita e
         para de acreditar na tela. A última entrada nunca é pulada · é ela que ancora o
         `lastCheckinDate`. */
      if (i < points - 1 && random() < 0.22) continue;
      const value = roundLikeKr(
        kr,
        kr.initialValue + (endValue - kr.initialValue) * progress[i],
      );
      const note = random() < 0.6 ? CHECK_IN_NOTES[Math.floor(random() * CHECK_IN_NOTES.length)] : undefined;
      generated.push({
        id: `ci-${kr.id}-w${i + 1}`,
        krId: kr.id,
        value,
        previousValue,
        responsible: kr.responsible,
        ...(note ? { comment: note } : {}),
        createdAt: new Date(stampAt(i)).toISOString(),
      });
      previousValue = value;
    }
  });

  return generated;
}

/** Seed à mão + histórico semanal derivado · mais recente primeiro. */
export const mockCheckIns: CheckIn[] = [
  ...seededCheckIns,
  ...buildWeeklyCheckInHistory(mockKRs, seededCheckIns),
].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
