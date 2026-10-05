import type { BillingEntry, SiaCreditPlan, SiaLedgerEntry, SiaUsageData } from '../data';
import { SIA_ACTIONS, SIA_CREDIT_PACKS, planMonthlyTotal, siaPlanRank } from './plans';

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

const USERS = [
  'Ana Silva', 'Bruno Costa', 'Carla Mendes', 'Diego Rocha', 'Elisa Prado', 'Felipe Nunes',
  'Gabi Torres', 'Hugo Lima', 'Isabela Reis', 'João Pires', 'Karen Souza', 'Lucas Melo',
  'Marina Alves', 'Nina Castro', 'Otávio Dias', 'Paula Freitas', 'Rafael Gomes', 'Sara Lopes',
  'Tiago Moura', 'Úrsula Neves', 'Vitor Ramos', 'Wanda Teles', 'Yara Vieira', 'Zeca Barros',
];

/* Uso de cada usuário em % da cota · poucos usam muito, muitos usam pouco (curva real). */
const PAID_USAGE = [1.4, 1.1, 1, 0.96, 0.9, 0.82, 0.75, 0.6, 0.5, 0.45, 0.4, 0.3, 0.25, 0.2, 0.15, 0.1, 0.1, 0.05, 0, 0, 0, 0, 0, 0];
const BASIC_USAGE = [1, 1, 0.6];
/** Enterprise · cota sob medida no mock. */
const ENTERPRISE_MOCK_QUOTA = 200;
const ENTERPRISE_MOCK_MONTHLY = 4950;

/** Divide `total` pelos pesos sem perder unidades (maior resto). */
function distribute(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, w) => a + w, 0);
  const exact = weights.map((w) => (total * w) / sum);
  const out = exact.map(Math.floor);
  const order = exact.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < total - out.reduce((a, v) => a + v, 0); k++) out[order[k % order.length].i] += 1;
  return out;
}

/** Uso do ciclo por usuário · cota individual; quem passa da cota usa a reserva de recargas. */
export function buildSiaUsage(plan: SiaCreditPlan): SiaUsageData {
  const quota = plan.creditsPerSeat ?? ENTERPRISE_MOCK_QUOTA;
  const hasPacks = plan.caps.canBuyPacks;
  const pack = SIA_CREDIT_PACKS[0];
  const ratios = plan.maxSeats !== null ? BASIC_USAGE.slice(0, plan.maxSeats) : PAID_USAGE;
  const perUser = ratios.map((r, i) => {
    const want = Math.round(r * quota);
    return {
      userName: USERS[i % USERS.length],
      quota,
      used: Math.min(quota, want),
      fromPack: hasPacks ? Math.max(0, want - quota) : 0,
    };
  });
  const used = perUser.reduce((sum, u) => sum + u.used + u.fromPack, 0);
  const packUsed = perUser.reduce((sum, u) => sum + u.fromPack, 0);
  /* Reserva comprada · menor recarga que cobre o uso da reserva com folga. */
  const reserve = SIA_CREDIT_PACKS.find((p) => p.credits >= packUsed * 1.25) ?? SIA_CREDIT_PACKS[SIA_CREDIT_PACKS.length - 1];

  /* Histórico diário do ciclo · dias úteis consomem mais. */
  const raw = Array.from({ length: DAYS_ELAPSED }, (_, i) => {
    const d = new Date(CYCLE_START);
    d.setDate(d.getDate() + i);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    return { date: d.toISOString().slice(0, 10), weight: weekend ? 0.3 : 1 + ((i * 7) % 5) / 10 };
  });
  const dayCredits = distribute(used, raw.map((r) => r.weight));
  const dailyHistory = raw.map((r, i) => ({ date: r.date, credits: dayCredits[i] }));

  /* 12 meses · adoção crescendo até o ciclo atual. */
  const ramp = [0.32, 0.36, 0.41, 0.38, 0.47, 0.52, 0.58, 0.61, 0.69, 0.74, 0.88];
  const monthLabels = ['Out/25', 'Nov/25', 'Dez/25', 'Jan/26', 'Fev/26', 'Mar/26', 'Abr/26', 'Mai/26', 'Jun/26', 'Jul/26', 'Ago/26', 'Set/26'];
  const monthlyHistory = [
    ...ramp.map((r, i) => ({ month: monthLabels[i], credits: Math.round(used * r) })),
    { month: monthLabels[11], credits: used },
  ];

  return {
    cycleStart: CYCLE_START,
    renewsAt: RENEWS_AT,
    seatsEnabled: perUser.length,
    perUser,
    packCredits: hasPacks ? reserve.credits : 0,
    packUsed,
    /* Básico: 2 de 3 usuários esgotaram a cota nos 2 últimos meses (dispara sugestão de upgrade). */
    previousMonths: hasPacks
      ? [{ month: 'Jul/26', exhaustedShare: 0.08, packSpend: 0 }, { month: 'Ago/26', exhaustedShare: 0.12, packSpend: pack.price }]
      : [{ month: 'Jul/26', exhaustedShare: 0.67, packSpend: 0 }, { month: 'Ago/26', exhaustedShare: 0.67, packSpend: 0 }],
    packSpendThisCycle: 0,
    dailyHistory,
    monthlyHistory,
    failedActions: Math.max(1, Math.round(used * 0.02)),
    autoCap: { enabled: false, packId: SIA_CREDIT_PACKS[1].id, monthlyCeiling: SIA_CREDIT_PACKS[1].price * 2 },
  };
}

/** Extrato de débitos do ciclo · soma exatamente `totalCredits` (o mesmo
    consumo do painel de uso), ações liberadas no plano, mais recentes primeiro. */
export function buildSiaLedger(plan: SiaCreditPlan, totalCredits: number, userNames: string[] = USERS): SiaLedgerEntry[] {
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
      userName: userNames[(i * 3) % userNames.length],
      action: action.action,
      module: action.module,
      credits: action.credits,
      source: 'plan' as const,
    };
  });
}

/** Cobrança · mensalidades dos últimos 6 meses (planos pagos) + 2 recargas.
    Base do extrato financeiro mensal · o mês em aberto é o ciclo atual. */
export function buildSiaStatement(plan: SiaCreditPlan, seats: number): BillingEntry[] {
  if (plan.pricePerSeat === 0) return [];
  const amount = plan.pricePerSeat === null ? ENTERPRISE_MOCK_MONTHLY : planMonthlyTotal(plan, seats);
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
    description: `Mensalidade SIA ${plan.name} · ${seats} usuários · ${m.label}`,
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
