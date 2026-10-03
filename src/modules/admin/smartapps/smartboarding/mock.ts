import type { AdmissionUsageData, BillingEntry } from '../data';
import type { SmartboardingPlan } from './plans';

/* Mock do estado pós-contratação · em produção vem do backend de metering.
   O consumo é derivado da franquia do plano ativo pra que qualquer plano
   contratado já mostre o alerta de fim de franquia (~87% usado). */

/* Horário local (sem Z) · evita o dia anterior em fusos negativos. */
const CYCLE_START = '2026-01-01T12:00:00';
const CYCLE_END = '2026-12-31T12:00:00';
const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set'];
/* Pico em fevereiro/março (contratações do início do ano) e em julho. */
const MONTH_WEIGHTS = [0.9, 1.6, 1.4, 0.8, 0.7, 0.9, 1.3, 1.0, 0.6];
const ACTIVE_HEADCOUNT = 1200;

export function buildAdmissionUsage(plan: SmartboardingPlan): AdmissionUsageData {
  const target = plan.franchise === null ? 540 : Math.round(plan.franchise * 0.87);
  const totalWeight = MONTH_WEIGHTS.reduce((a, b) => a + b, 0);
  const monthly = MONTH_WEIGHTS.map((w) => Math.floor((target * w) / totalWeight));
  /* Resto do arredondamento vai pro mês de maior peso · soma fecha no alvo. */
  monthly[1] += target - monthly.reduce((a, b) => a + b, 0);
  return {
    cycleStart: CYCLE_START,
    cycleEnd: CYCLE_END,
    used: target,
    inProgress: Math.max(1, Math.round(target * 0.04)),
    extraAdmissions: 0,
    activeHeadcount: ACTIVE_HEADCOUNT,
    monthlyHistory: MONTHS.map((m, i) => ({ month: `${m}/26`, admissions: monthly[i] })),
  };
}

export function buildAdmissionStatement(plan: SmartboardingPlan): BillingEntry[] {
  const months = [
    { label: 'Setembro 2026', date: '2026-09-10T12:00:00Z', status: 'pending' as const },
    { label: 'Agosto 2026', date: '2026-08-10T12:00:00Z', status: 'paid' as const },
    { label: 'Julho 2026', date: '2026-07-10T12:00:00Z', status: 'paid' as const },
  ];
  return months.map((m) => ({
    id: `sb-sub-${m.date.slice(0, 7)}`,
    date: m.date,
    type: 'subscription',
    description: `Mensalidade SmartBoarding ${plan.name} · ${m.label}`,
    amount: plan.monthly,
    addedBy: 'Sistema',
    status: m.status,
    receiptUrl: '#',
  }));
}
