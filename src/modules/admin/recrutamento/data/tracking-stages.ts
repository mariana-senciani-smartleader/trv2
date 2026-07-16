/* Etapas do processo seletivo exibidas na tela "Acompanhar vaga" (Figma
   148-21315). Conjunto canônico mockado · numa fase futura virá das etapas
   reais cadastradas no workflow da vaga (hoje não há vínculo Job→Workflow
   persistido). A aba "Finalizados" não é uma etapa · agrega aprovados +
   desqualificados (ver `data/candidates.ts`). */
export interface TrackingStage {
  id: string;
  label: string;
}

export const TRACKING_STAGES: TrackingStage[] = [
  { id: 'triagem', label: 'Triagem' },
  { id: 'bate-papo-inicial', label: 'Bate papo inicial' },
  { id: 'fit-cultural', label: 'Fit Cultural' },
  { id: 'entrevista-time', label: 'Entrevista com o time' },
  { id: 'fit-tecnico', label: 'Fit técnico' },
  { id: 'oferta-final', label: 'Oferta final' },
];

export const FINALIZADOS_TAB_ID = 'finalizados';
export const FINALIZADOS_TAB_LABEL = 'Finalizados';

/* Próxima etapa do funil · null quando já está na última (mover daqui aprova
   o candidato · vira "Finalizados" com outcome 'aprovado'). */
export function nextStageId(id: string): string | null {
  const idx = TRACKING_STAGES.findIndex((s) => s.id === id);
  if (idx === -1 || idx >= TRACKING_STAGES.length - 1) return null;
  return TRACKING_STAGES[idx + 1].id;
}

/* ── Colunas do Kanban (Figma 175-25835 / 180-25760) ──────────────────────
   As 6 etapas do processo + "Aprovados" (candidatos com outcome 'aprovado').
   Desqualificados não aparecem no board (saíram do processo). */
export const APROVADOS_COLUMN_ID = 'aprovados';

export interface KanbanColumn {
  id: string;
  label: string;
}

export const KANBAN_COLUMNS: KanbanColumn[] = [
  ...TRACKING_STAGES,
  { id: APROVADOS_COLUMN_ID, label: 'Aprovados' },
];

export function getColumnLabel(id: string): string {
  return KANBAN_COLUMNS.find((c) => c.id === id)?.label ?? id;
}
