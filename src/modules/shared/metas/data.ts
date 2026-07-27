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
    lastCheckinDate: daysAgo(11),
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
    lastCheckinDate: daysAgo(7),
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
    lastCheckinDate: daysAgo(9),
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
    lastCheckinDate: daysAgo(11),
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

export const mockCheckIns: CheckIn[] = [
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
    previousValue: 0,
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
