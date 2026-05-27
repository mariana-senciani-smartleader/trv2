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
  { id: 'resumo-okrs', label: 'Resumo dos OKRs' },
  { id: 'progresso-colaboradores', label: 'Progresso de Colaboradores em OKRs' },
  { id: 'checkins', label: 'Check-ins de OKRs' },
  { id: 'completo', label: 'Relatório Completo de OKRs' },
  { id: 'resumo-ciclos', label: 'Resumo de Ciclos' },
  { id: 'progresso-equipes', label: 'Progresso por Equipe ou Diretoria' },
  { id: 'engajamento', label: 'Engajamento em OKRs' },
];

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
