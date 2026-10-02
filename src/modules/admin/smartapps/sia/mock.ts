import type { BillingEntry, SiaCreditPlan, SiaLedgerEntry, SiaUsageData } from '../data';
import { SIA_ACTIONS, SIA_CREDIT_PACKS, siaPlanRank } from './plans';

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

const USERS = ['Ana Silva', 'Bruno Costa', 'Carla Mendes', 'Diego Rocha', 'Elisa Prado', 'Felipe Nunes', 'Gabi Torres'];

/** Divide `total` pelos pesos sem perder unidades (maior resto). */
function distribute(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, w) => a + w, 0);
  const exact = weights.map((w) => (total * w) / sum);
  const out = exact.map(Math.floor);
  const order = exact.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < total - out.reduce((a, v) => a + v, 0); k++) out[order[k % order.length].i] += 1;
  return out;
}

/** Uso do ciclo · ~82% do plano consumido (alertas de 50% e 80% disparados). */
export function buildSiaUsage(plan: SiaCreditPlan): SiaUsageData {
  const used = Math.round(plan.credits * 0.82);

  /* Histórico diário do ciclo · dias úteis consomem mais. */
  const raw = Array.from({ length: DAYS_ELAPSED }, (_, i) => {
    const d = new Date(CYCLE_START);
    d.setDate(d.getDate() + i);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    return { date: d.toISOString().slice(0, 10), weight: weekend ? 0.3 : 1 + ((i * 7) % 5) / 10 };
  });
  const dayCredits = distribute(used, raw.map((r) => r.weight));
  const dailyHistory = raw.map((r, i) => ({ date: r.date, credits: dayCredits[i] }));

  /* Básico: bateu o teto nos 2 últimos meses (dispara sugestão de upgrade). */
  const previousRatio = plan.caps.canBuyPacks ? [0.74, 0.88] : [1, 1];
  const pack = SIA_CREDIT_PACKS[0];
  /* 12 meses · adoção crescendo até os 2 meses anteriores e o ciclo atual. */
  const ramp = [0.32, 0.36, 0.41, 0.38, 0.47, 0.52, 0.58, 0.61, 0.69];
  const monthLabels = ['Out/25', 'Nov/25', 'Dez/25', 'Jan/26', 'Fev/26', 'Mar/26', 'Abr/26', 'Mai/26', 'Jun/26', 'Jul/26', 'Ago/26', 'Set/26'];
  const ratios = [...ramp.map((r) => Math.min(r, previousRatio[0])), previousRatio[0], previousRatio[1]];
  const monthlyHistory = [
    ...ratios.map((r, i) => ({ month: monthLabels[i], credits: Math.round(plan.credits * r) })),
    { month: monthLabels[11], credits: used },
  ];

  return {
    cycleStart: CYCLE_START,
    renewsAt: RENEWS_AT,
    planCredits: plan.credits,
    packCredits: plan.caps.canBuyPacks ? pack.credits : 0,
    usedFromPlan: used,
    usedFromPack: 0,
    previousMonths: [
      { month: 'Jul/26', credits: Math.round(plan.credits * previousRatio[0]), packSpend: 0 },
      { month: 'Ago/26', credits: Math.round(plan.credits * previousRatio[1]), packSpend: plan.caps.canBuyPacks ? pack.price : 0 },
    ],
    packSpendThisCycle: 0,
    dailyHistory,
    monthlyHistory,
    failedActions: Math.max(1, Math.round(used * 0.02)),
    seatsEnabled: plan.seats === 'unlimited' ? 640 : Math.max(1, Math.round(plan.seats * 0.7)),
    autoCap: { enabled: false, packId: SIA_CREDIT_PACKS[1].id, monthlyCeiling: SIA_CREDIT_PACKS[1].price * 2 },
  };
}

/** Extrato de débitos do ciclo · soma exatamente `totalCredits` (o mesmo
    consumo do painel de uso), ações liberadas no plano, mais recentes primeiro. */
export function buildSiaLedger(plan: SiaCreditPlan, totalCredits: number): SiaLedgerEntry[] {
  const actions = SIA_ACTIONS.filter((a) => siaPlanRank(a.minPlan) <= siaPlanRank(plan.id) && a.credits > 0);
  const oneCredit = actions.find((a) => a.credits === 1) ?? actions[0];
  const picked: typeof actions = [];
  let remaining = totalCredits;
  for (let i = 0; remaining > 0; i++) {
    const candidate = actions[(i * 5) % actions.length];
    const action = candidate.credits <= remaining ? candidate : oneCredit;
    picked.push(action);
    remaining -= action.credits;
  }
  const stepHours = (DAYS_ELAPSED * 24) / Math.max(1, picked.length);
  return picked.map((action, i) => {
    const at = new Date(TODAY);
    at.setMinutes(at.getMinutes() - Math.round(i * stepHours * 60) - (i % 3) * 37);
    return {
      id: `sia-led-${i}`,
      at: at.toISOString(),
      userName: USERS[(i * 3) % USERS.length],
      action: action.action,
      module: action.module,
      credits: action.credits,
      source: 'plan' as const,
    };
  });
}

/** Cobrança · mensalidades dos últimos 6 meses (planos pagos) + 2 recargas.
    Base do extrato financeiro mensal · o mês em aberto é o ciclo atual. */
export function buildSiaStatement(plan: SiaCreditPlan): BillingEntry[] {
  if (plan.monthlyPrice === 0) return [];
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
    description: `Mensalidade SIA ${plan.name} · ${m.label}`,
    amount: plan.monthlyPrice,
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
