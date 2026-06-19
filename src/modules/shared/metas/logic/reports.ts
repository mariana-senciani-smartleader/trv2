import type { Cycle, CycleStatus, KeyResult, OKR } from '../types';
import { calculateKRProgress, calculateOKRProgress } from './progress';
import { getTeamLabel } from './teams';
import { computeConsolidatedGoals } from './consolidated';
import type { MetasViewProfile } from './visibility';

export type ReportGroupBy = 'Ciclo' | 'Objetivo' | 'KR' | 'Responsável' | 'Time' | 'Diretoria';

export interface ReportType {
  id: string;
  label: string;
}

export interface ReportRow {
  id: string;
  name: string;
  period: string;
  groupedBy: ReportGroupBy;
  createdBy: string;
  isPredefined: boolean;
  updatedAt: string;
}

export const REPORT_TYPES: ReportType[] = [
  { id: 'resumo-okrs', label: 'Relatório por Colaborador' },
  { id: 'relatorio-por-time', label: 'Relatório por Time' },
  { id: 'relatorio-completo-ciclo', label: 'Relatório Completo do Ciclo' },
];

/** Linha do Relatório Completo do Ciclo · uma por ciclo, derivada dos dados reais. */
export interface CycleReportRow {
  id: string;
  name: string;
  status: CycleStatus;
  /** OKRs do ciclo (ativos + encerrados · resultado contabilizado). */
  okrCount: number;
  /** KRs do ciclo (ativos + encerrados · resultado contabilizado). */
  krCount: number;
  /** Times (setor/área) com OKR de Time que têm KRs no ciclo. */
  teams: string[];
  /** Resultado consolidado do ciclo (média dos OKRs). */
  progress: number;
}

/**
 * Monta as linhas do Relatório Completo do Ciclo a partir dos dados reais
 * (useMetas) · ordenado do ciclo atual (ativo) para o mais antigo.
 */
export function computeCycleReportRows(
  cycles: Cycle[],
  okrs: OKR[],
  krs: KeyResult[],
): CycleReportRow[] {
  const ordered = [...cycles].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
    return b.startDate.localeCompare(a.startDate); // ISO · mais recente primeiro
  });

  return ordered.map(cycle => {
    // Conta OKRs/KRs ativos E encerrados do ciclo · o resultado do encerrado segue
    // contabilizado (card OKR V2 · CRUD). Excluídos já vêm de fora (caller filtra).
    const cycleOkrs = okrs.filter(o => o.cycleId === cycle.id);
    const okrIds = new Set(cycleOkrs.map(o => o.id));
    const cycleKrs = krs.filter(kr => okrIds.has(kr.okrId));

    // Times com OKR de Time que têm pelo menos um KR no ciclo.
    const teamLabels = new Set<string>();
    cycleOkrs.forEach(okr => {
      if (okr.ownerType !== 'team') return;
      if (!cycleKrs.some(kr => kr.okrId === okr.id)) return;
      teamLabels.add(getTeamLabel(okr, cycleOkrs) ?? okr.owner);
    });

    const sum = cycleOkrs.reduce((acc, o) => acc + calculateOKRProgress(o.id, cycleKrs), 0);
    const progress = cycleOkrs.length === 0 ? 0 : Math.round(sum / cycleOkrs.length);

    return {
      id: cycle.id,
      name: cycle.name,
      status: cycle.status,
      okrCount: cycleOkrs.length,
      krCount: cycleKrs.length,
      teams: [...teamLabels],
      progress,
    };
  });
}

export const MOCK_REPORTS: ReportRow[] = [
  {
    id: 'r1',
    name: 'Relatório personalizado',
    period: 'Últimos 30 dias',
    groupedBy: 'Ciclo',
    createdBy: 'Heverton Andrade',
    isPredefined: false,
    updatedAt: '14/07/2026 11:50',
  },
  {
    id: 'r2',
    name: 'Relatório personalizado',
    period: 'Última semana',
    groupedBy: 'Responsável',
    createdBy: 'Heverton Andrade',
    isPredefined: false,
    updatedAt: '14/07/2026 11:50',
  },
  {
    id: 'r3',
    name: 'Relatório personalizado',
    period: 'Este ano',
    groupedBy: 'Objetivo',
    createdBy: 'Heverton Andrade',
    isPredefined: false,
    updatedAt: '14/07/2026 11:50',
  },
  {
    id: 'r4',
    name: 'Progresso de OKRs por ciclo',
    period: 'Último trimestre',
    groupedBy: 'Diretoria',
    createdBy: 'Pré-definido',
    isPredefined: true,
    updatedAt: '14/07/2026 11:50',
  },
  {
    id: 'r5',
    name: 'Status de Key Results',
    period: '02/12/2025 · 12/12/2025',
    groupedBy: 'KR',
    createdBy: 'Pré-definido',
    isPredefined: true,
    updatedAt: '14/07/2026 11:50',
  },
  {
    id: 'r6',
    name: 'Atingimento por diretoria',
    period: '02/12/2025 · 12/12/2025',
    groupedBy: 'Diretoria',
    createdBy: 'Pré-definido',
    isPredefined: true,
    updatedAt: '14/07/2026 11:50',
  },
  {
    id: 'r7',
    name: 'Histórico de check-ins',
    period: '02/12/2025 · 12/12/2025',
    groupedBy: 'Responsável',
    createdBy: 'Pré-definido',
    isPredefined: true,
    updatedAt: '14/07/2026 11:50',
  },
  {
    id: 'r8',
    name: 'OKRs em risco',
    period: '02/12/2025 · 12/12/2025',
    groupedBy: 'Objetivo',
    createdBy: 'Pré-definido',
    isPredefined: true,
    updatedAt: '14/07/2026 11:50',
  },
  {
    id: 'r9',
    name: 'Confiança média do time',
    period: '02/12/2025 · 12/12/2025',
    groupedBy: 'Time',
    createdBy: 'Pré-definido',
    isPredefined: true,
    updatedAt: '14/07/2026 11:50',
  },
  {
    id: 'r10',
    name: 'Ranking de responsáveis',
    period: '02/12/2025 · 12/12/2025',
    groupedBy: 'Responsável',
    createdBy: 'Pré-definido',
    isPredefined: true,
    updatedAt: '14/07/2026 11:50',
  },
];

export const REPORTS_TOTAL_PAGES = 10;

/* ============================================================
   Relatórios plugados nos dados reais (escopo = ciclo ativo · passado pelo caller)
   ============================================================ */

/** Linha do Relatório por Colaborador · derivada da meta consolidada + times. */
export interface CollaboratorReportRow {
  name: string;
  isSelf: boolean;
  /** Times/áreas em que o colaborador atua (OKR de time onde é responsável). */
  teams: string[];
  /** Meta consolidada (%) · direta + indireta. */
  progress: number;
}

export function computeCollaboratorReportRows(
  view: MetasViewProfile,
  okrs: OKR[],
  krs: KeyResult[],
): CollaboratorReportRow[] {
  const goals = computeConsolidatedGoals(view, okrs, krs);
  return goals.map(g => {
    const teamLabels = new Set<string>();
    okrs.forEach(okr => {
      if (okr.ownerType !== 'team') return;
      const inThisTeam =
        okr.responsible === g.name ||
        krs.some(kr => kr.okrId === okr.id && kr.responsible === g.name);
      if (inThisTeam) teamLabels.add(getTeamLabel(okr, okrs) ?? okr.owner);
    });
    return { name: g.name, isSelf: g.isSelf, teams: [...teamLabels], progress: g.percent };
  });
}

/** Linha do Relatório por Time · um por setor/área com OKR de Time (ou só KRs). */
export interface TeamReportRow {
  name: string;
  /** Setor possui OKR de Time no ciclo. */
  hasTeamOkr: boolean;
  okrCount: number;
  krCount: number;
  /** Com OKR de Time · média dos OKRs de time. Sem · média dos KRs do setor. */
  progress: number;
}

export function computeTeamReportRows(okrs: OKR[], krs: KeyResult[]): TeamReportRow[] {
  const teamOkrs = okrs.filter(o => o.ownerType === 'team');
  const labelOf = (o: OKR) => getTeamLabel(o, okrs) ?? o.owner;

  const labels = new Set<string>();
  teamOkrs.forEach(o => labels.add(labelOf(o)));
  // Setores que aparecem só via KR (time sem OKR próprio mas com KRs).
  krs.forEach(kr => {
    if (kr.sector) labels.add(kr.sector);
  });

  return [...labels].map(label => {
    const okrsOfTeam = teamOkrs.filter(o => labelOf(o) === label);
    if (okrsOfTeam.length > 0) {
      const okrIds = new Set(okrsOfTeam.map(o => o.id));
      const teamKrs = krs.filter(kr => okrIds.has(kr.okrId));
      const sum = okrsOfTeam.reduce((acc, o) => acc + calculateOKRProgress(o.id, krs), 0);
      return {
        name: label,
        hasTeamOkr: true,
        okrCount: okrsOfTeam.length,
        krCount: teamKrs.length,
        progress: Math.round(sum / okrsOfTeam.length),
      };
    }
    // Sem OKR de Time · 0 OKRs, KRs tagueados com o setor, progresso = média deles.
    const sectorKrs = krs.filter(kr => kr.sector === label);
    const sum = sectorKrs.reduce((acc, kr) => acc + calculateKRProgress(kr), 0);
    return {
      name: label,
      hasTeamOkr: false,
      okrCount: 0,
      krCount: sectorKrs.length,
      progress: sectorKrs.length === 0 ? 0 : Math.round(sum / sectorKrs.length),
    };
  });
}
