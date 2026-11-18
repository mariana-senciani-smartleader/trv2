import type { AdminShare, ShareException, ShareRow } from '../rules/share';

export interface MatrixSummary {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  rows: number;
  cols: number;
}

export const MATRICES: MatrixSummary[] = [
  { id: 'm-1', name: 'Teste compartilhamento', createdBy: 'Admin', createdAt: '2026-10-15', updatedAt: '2026-10-15', rows: 3, cols: 3 },
  { id: 'm-2', name: 'Andressa Outubro 2026', createdBy: 'Andressa', createdAt: '2026-10-07', updatedAt: '2026-10-07', rows: 3, cols: 3 },
  { id: 'm-3', name: 'teste gabi serra', createdBy: 'Admin', createdAt: '2026-09-01', updatedAt: '2026-09-01', rows: 3, cols: 3 },
  { id: 'm-4', name: 'Matriz de Competências 2026', createdBy: 'Admin', createdAt: '2026-07-31', updatedAt: '2026-10-14', rows: 3, cols: 3 },
  { id: 'm-5', name: 'Teste Sucessão', createdBy: 'Diogo', createdAt: '2026-07-22', updatedAt: '2026-10-06', rows: 3, cols: 3 },
  { id: 'm-6', name: 'teste sustentec', createdBy: 'Admin', createdAt: '2026-06-25', updatedAt: '2026-07-15', rows: 3, cols: 3 },
];

/** Regra já salva, igual para todas as matrizes do protótipo. */
export function initialRule(): ShareRow {
  return { self: 'none', leader: 'view', coleader: 'none', indirect: 'none' };
}

export function initialExceptions(): ShareException[] {
  return [
    {
      id: 'exc-1',
      evaluateeId: 'bianca',
      entries: [
        { role: 'leader', access: 'calibrate' },
        { role: 'indirect', access: 'view' },
      ],
    },
    { id: 'exc-3', evaluateeId: 'bryan', entries: [{ role: 'self', access: 'view' }] },
  ];
}

export function initialAdminShare(): Record<string, AdminShare> {
  return {
    'adm-andressa': { view: true, edit: true, calibrate: false },
    'adm-diogo': { view: true, edit: false, calibrate: false },
  };
}
