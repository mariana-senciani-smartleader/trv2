import type { BillingEntry, SiaBillingPeriod, SiaCreditPlan, SiaLedgerEntry, SiaUsageData } from '../data';
import { SIA_ACTIONS, SIA_ANNUAL_DISCOUNT, SIA_CREDIT_PACKS, siaMonthlyPrice, siaPlanRank } from './plans';

/* ===================================================================
   SIA · mock do estado contratado (não há backend de créditos ainda).
   Trocar pela API = substituir estas 3 funções pelos fetches
   (uso do ciclo, extrato de créditos, cobrança). Consumo derivado do
   plano ativo pra que qualquer plano mostre alertas e o banner de upgrade.
   =================================================================== */

/* Horário local (sem Z) · evita o dia anterior em fusos negativos. */
const CYCLE_START = '2026-09-15T12:00:00';
const RENEWS_AT = '2026-10-15T12:00:00';
const TODAY = new Date('2026-10-01T12:00:00');
const DAYS_ELAPSED = 16;
/* Plano anual · ciclo de 12 meses, com o total do ano disponível desde o início. */
const ANNUAL_START = '2026-03-15T12:00:00';
const ANNUAL_RENEWS_AT = '2027-03-15T12:00:00';
/* Consumo de Mar a Set/26 em "meses de faixa" · pico em Jun (ciclo de avaliação) · Set inclui o mês corrente. */
const ANNUAL_MONTHS = [
  { month: 'Mar/26', share: 0.6 }, { month: 'Abr/26', share: 0.7 }, { month: 'Mai/26', share: 0.8 },
  { month: 'Jun/26', share: 2.2 }, { month: 'Jul/26', share: 0.9 }, { month: 'Ago/26', share: 0.8 },
  { month: 'Set/26', share: 1.25 },
];

const USERS = [
  'Ana Silva', 'Bruno Costa', 'Carla Mendes', 'Diego Rocha', 'Elisa Prado', 'Felipe Nunes',
  'Gabi Torres', 'Hugo Lima', 'Isabela Reis', 'João Pires', 'Karen Souza', 'Lucas Melo',
  'Marina Alves', 'Nina Castro', 'Otávio Dias', 'Paula Freitas', 'Rafael Gomes', 'Sara Lopes',
  'Tiago Moura', 'Úrsula Neves', 'Vitor Ramos', 'Wanda Teles', 'Yara Vieira', 'Zeca Barros',
];

/** Diretório da empresa (mock) · quem pode ser adicionado à SIA no controle por usuário.
    Os 24 primeiros já usam a SIA; o restante entra pelo "Adicionar pessoas". */
const ROLES = ['Gerente de Vendas', 'Coordenadora de RH', 'Analista Financeiro', 'Líder de Operações', 'Head de Produto', 'Supervisora de Atendimento'];
const AREAS = ['Comercial', 'Pessoas', 'Financeiro', 'Operações', 'Produto', 'Atendimento'];
const EXTRA_PEOPLE = [
  'Alice Martins', 'Bernardo Lopes', 'Camila Duarte', 'Daniel Farias', 'Eduarda Pinto', 'Fábio Correia',
  'Giovana Araújo', 'Henrique Batista', 'Iara Monteiro', 'Júlio Cardoso', 'Larissa Moreira', 'Mateus Ribeiro',
  'Natália Campos', 'Otávio Lacerda', 'Priscila Rocha', 'Renato Siqueira', 'Sabrina Teixeira', 'Thiago Barreto',
];
export const SIA_COMPANY_PEOPLE: { id: string; name: string; description: string }[] = [...USERS, ...EXTRA_PEOPLE].map((name, i) => ({
  id: name,
  name,
  description: `${ROLES[i % ROLES.length]} · ${AREAS[(i * 5) % AREAS.length]}`,
}));

/* Peso de uso de cada usuário · poucos usam muito, muitos usam pouco (curva real). */
const USAGE_WEIGHTS = [14, 11, 10, 9.6, 9, 8.2, 7.5, 6, 5, 4.5, 4, 3, 2.5, 2, 1.5, 1, 1, 0.5, 0, 0, 0, 0, 0, 0];
const BASIC_USERS = 6;
/** Faixa contratada no mock do Pro e créditos do Enterprise. */
export const SIA_MOCK_PRO_CREDITS = 2000;
const ENTERPRISE_MOCK_CREDITS = 15000;
const ENTERPRISE_MOCK_MONTHLY = 11900;

/** Divide `total` pelos pesos sem perder unidades (maior resto). */
function distribute(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, w) => a + w, 0);
  if (sum === 0) return weights.map(() => 0);
  const exact = weights.map((w) => (total * w) / sum);
  const out = exact.map(Math.floor);
  const order = exact.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac);
  const missing = total - out.reduce((a, v) => a + v, 0);
  for (let k = 0; k < missing; k++) out[order[k % order.length].i] += 1;
  return out;
}

/** Créditos do plano no mock · Pro usa a faixa contratada. */
export function siaMockPlanCredits(plan: SiaCreditPlan, contracted?: number): number {
  if (plan.monthlyCredits !== null) return plan.monthlyCredits;
  if (plan.contact) return ENTERPRISE_MOCK_CREDITS;
  return contracted ?? SIA_MOCK_PRO_CREDITS;
}

/** Uso do ciclo · saldo da empresa (plano + recargas), distribuído pelos usuários no piloto automático.
    Anual (só Pro): o ciclo é o ano, o saldo é 12x a faixa e o consumo varia mês a mês. */
export function buildSiaUsage(plan: SiaCreditPlan, contracted?: number, requestedPeriod: SiaBillingPeriod = 'monthly'): SiaUsageData {
  const period: SiaBillingPeriod = plan.monthlyPrice === null && !plan.contact ? requestedPeriod : 'monthly';
  const annual = period === 'annual';
  const monthlyCredits = siaMockPlanCredits(plan, contracted);
  const planCredits = annual ? monthlyCredits * 12 : monthlyCredits;
  const hasPacks = plan.caps.canBuyPacks;
  const pack = SIA_CREDIT_PACKS[0];
  /* Básico: 86% do saldo (dispara o alerta de 80%) · pagos: 78% no dia 16 do ciclo ·
     anual: o que foi usado de Mar a hoje (com o pico do ciclo de avaliação). */
  const usedFromPlan = annual
    ? Math.round(ANNUAL_MONTHS.reduce((sum, m) => sum + m.share, 0) * monthlyCredits)
    : Math.round(planCredits * (plan.monthlyPrice === 0 ? 0.86 : 0.78));
  const usedFromPack = hasPacks && !annual ? Math.round(pack.credits * 0.3) : 0;
  const used = usedFromPlan + usedFromPack;
  const weights = plan.monthlyPrice === 0 ? USAGE_WEIGHTS.slice(0, BASIC_USERS) : USAGE_WEIGHTS;
  const perUserUsed = distribute(used, weights);
  const perUser = perUserUsed.map((u, i) => ({ userName: USERS[i % USERS.length], used: u, enabled: true, limit: null }));
  /* Limite padrão sugerido no controle por usuário: 2x a média, arredondado para dezenas. */
  const defaultLimit = Math.max(10, Math.round(((planCredits / perUser.length) * 2) / 10) * 10);

  /* Histórico diário do ciclo · dias úteis consomem mais. */
  const raw = Array.from({ length: DAYS_ELAPSED }, (_, i) => {
    const d = new Date(CYCLE_START);
    d.setDate(d.getDate() + i);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    return { date: d.toISOString().slice(0, 10), weight: weekend ? 0.3 : 1 + ((i * 7) % 5) / 10 };
  });
  /* No anual, o gráfico diário mostra só o mês corrente (o resto está no histórico mensal). */
  const dayCredits = distribute(annual ? Math.round(monthlyCredits * 0.78) : used, raw.map((r) => r.weight));
  const dailyHistory = raw.map((r, i) => ({ date: r.date, credits: dayCredits[i] }));

  /* 12 meses · adoção crescendo até o ciclo atual. */
  const ramp = [0.32, 0.36, 0.41, 0.38, 0.47, 0.52, 0.58, 0.61, 0.69, 0.74, 0.88];
  const monthLabels = ['Out/25', 'Nov/25', 'Dez/25', 'Jan/26', 'Fev/26', 'Mar/26', 'Abr/26', 'Mai/26', 'Jun/26', 'Jul/26', 'Ago/26', 'Set/26'];
  const annualMonths = distribute(usedFromPlan, ANNUAL_MONTHS.map((m) => m.share));
  const monthlyHistory = annual
    ? [
        ...monthLabels.slice(0, 12 - ANNUAL_MONTHS.length).map((month, i) => ({ month, credits: Math.round(monthlyCredits * ramp[i]) })),
        ...ANNUAL_MONTHS.map((m, i) => ({ month: m.month, credits: annualMonths[i] })),
      ]
    : [
        ...ramp.map((r, i) => ({ month: monthLabels[i], credits: Math.round(used * r) })),
        { month: monthLabels[11], credits: used },
      ];

  return {
    period,
    cycleStart: annual ? ANNUAL_START : CYCLE_START,
    renewsAt: annual ? ANNUAL_RENEWS_AT : RENEWS_AT,
    planCredits,
    usedFromPlan,
    packCredits: hasPacks ? pack.credits : 0,
    usedFromPack,
    distribution: { mode: 'auto', defaultLimit },
    perUser,
    /* Básico: saldo esgotado nos 2 últimos meses (dispara a sugestão do Pro). */
    previousMonths: hasPacks
      ? [{ month: 'Jul/26', usedShare: 0.82, packSpend: 0 }, { month: 'Ago/26', usedShare: 0.95, packSpend: pack.price }]
      : [{ month: 'Jul/26', usedShare: 1, packSpend: 0 }, { month: 'Ago/26', usedShare: 1, packSpend: 0 }],
    packSpendThisCycle: 0,
    dailyHistory,
    monthlyHistory,
    failedActions: Math.max(1, Math.round(used * 0.02)),
    autoCap: { enabled: false, packId: SIA_CREDIT_PACKS[1].id, monthlyCeiling: SIA_CREDIT_PACKS[1].price * 2 },
  };
}

/** Extrato de débitos do ciclo · cada usuário gera ações até somar o que usou no painel
    (mesmo total do saldo), ações liberadas no plano, mais recentes primeiro. Os créditos
    mais recentes, até o total usado da recarga, saem com origem "Recarga". */
export function buildSiaLedger(plan: SiaCreditPlan, usage: SiaUsageData): SiaLedgerEntry[] {
  const actions = SIA_ACTIONS.filter((a) => siaPlanRank(a.minPlan) <= siaPlanRank(plan.id) && a.credits > 0);
  const oneCredit = actions.find((a) => a.credits === 1) ?? actions[0];
  const picked: { action: (typeof actions)[number]; userName: string }[] = [];
  usage.perUser.forEach((u, ui) => {
    let remaining = u.used;
    for (let i = 0; remaining > 0; i++) {
      const candidate = actions[(i * 5 + ui * 3) % actions.length];
      const action = candidate.credits <= remaining ? candidate : oneCredit;
      picked.push({ action, userName: u.userName });
      remaining -= action.credits;
    }
  });
  /* Embaralha de forma determinística para os usuários se alternarem no tempo. */
  const ordered = picked
    .map((p, i) => ({ p, key: (i * 7919) % (picked.length || 1) }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.p);
  const stepHours = (DAYS_ELAPSED * 24) / Math.max(1, ordered.length);
  let fromPack = usage.usedFromPack;
  return ordered.map(({ action, userName }, i) => {
    const at = new Date(TODAY);
    at.setMinutes(at.getMinutes() - Math.round(i * stepHours * 60) - (i % 3) * 37);
    const source: SiaLedgerEntry['source'] = fromPack > 0 ? 'pack' : 'plan';
    fromPack -= action.credits;
    return {
      id: `sia-led-${i}`,
      at: at.toISOString(),
      userName,
      action: action.action,
      module: action.module,
      credits: action.credits,
      source,
    };
  });
}

/** Cobrança · mensalidades dos últimos 6 meses (planos pagos) + 2 recargas.
    Base do extrato financeiro mensal · o mês em aberto é o ciclo atual. */
export function buildSiaStatement(plan: SiaCreditPlan, usage: SiaUsageData): BillingEntry[] {
  if (plan.monthlyPrice === 0) return [];
  const annual = usage.period === 'annual';
  const monthlyCredits = annual ? Math.round(usage.planCredits / 12) : usage.planCredits;
  const base = siaMonthlyPrice(plan, monthlyCredits) ?? ENTERPRISE_MOCK_MONTHLY;
  const amount = annual ? Math.round(base * (1 - SIA_ANNUAL_DISCOUNT) * 100) / 100 : base;
  const planCredits = usage.planCredits;
  const months: { key: string; label: string }[] = [
    { key: '2026-09', label: 'Setembro 2026' },
    { key: '2026-08', label: 'Agosto 2026' },
    { key: '2026-07', label: 'Julho 2026' },
    { key: '2026-06', label: 'Junho 2026' },
    { key: '2026-05', label: 'Maio 2026' },
    { key: '2026-04', label: 'Abril 2026' },
  ];
  const subscriptions: BillingEntry[] = months.map((m, i) => ({
    id: `sia-sub-${m.key}`,
    date: `${m.key}-15T12:00:00Z`,
    type: 'subscription',
    description: annual
      ? `Parcela SIA ${plan.name} anual · ${planCredits.toLocaleString('pt-BR')} créditos no ano · ${m.label}`
      : `Mensalidade SIA ${plan.name} · ${planCredits.toLocaleString('pt-BR')} créditos · ${m.label}`,
    amount,
    addedBy: 'Sistema',
    status: i === 0 ? 'pending' : 'paid',
    receiptUrl: '#',
  }));
  const packs: BillingEntry[] = [
    { pack: SIA_CREDIT_PACKS[0], date: '2026-08-27T15:20:00Z' },
    { pack: SIA_CREDIT_PACKS[0], date: '2026-05-22T10:05:00Z' },
  ].map(({ pack, date }) => ({
    id: `sia-pack-${date.slice(0, 10)}`,
    date,
    type: 'cap-purchase',
    description: `Recarga ${pack.credits.toLocaleString('pt-BR')} créditos`,
    amount: pack.price,
    addedBy: 'Ana Silva',
    status: 'paid',
    receiptUrl: '#',
  }));
  return [...subscriptions, ...packs].sort((a, b) => b.date.localeCompare(a.date));
}

/** "Hoje" do mock · base da previsão de fim de saldo. */
export const SIA_MOCK_TODAY = TODAY.toISOString();
