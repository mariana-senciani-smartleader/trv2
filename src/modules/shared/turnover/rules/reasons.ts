import type { ReasonCount, TurnoverReasonId } from '../types';

interface ReasonDefinition {
  id: TurnoverReasonId;
  label: string;
  /** Rótulo curto da coluna "Motivo" da tabela. */
  shortLabel: string;
}

/**
 * Motivos de inativação, na ordem do gráfico "Inativações por tipo".
 * Ids e rótulos do legado (`turnover-reasons.mixin.js`).
 */
export const TURNOVER_REASONS: readonly ReasonDefinition[] = [
  { id: 1, label: 'Sem motivo', shortLabel: 'Sem motivo' },
  { id: 2, label: 'Demissão por justa causa', shortLabel: 'Justa causa' },
  { id: 3, label: 'Demissão sem justa causa', shortLabel: 'Sem justa causa' },
  { id: 4, label: 'Por decisão do colaborador', shortLabel: 'Por decisão do colaborador' },
  { id: 5, label: 'Desligamento por acordo entre as partes', shortLabel: 'Acordo entre as partes' },
  { id: 6, label: 'Falecimento', shortLabel: 'Falecimento' },
  { id: 7, label: 'Movimentação interna', shortLabel: 'Movimentação interna' },
  { id: 8, label: 'Outros', shortLabel: 'Outros' },
  { id: 9, label: 'Afastamento', shortLabel: 'Afastamento' },
  { id: 10, label: 'Licença Maternidade', shortLabel: 'Licença Maternidade' },
];

/** Motivo sem cadastro cai em "Sem motivo", como no legado. */
export function reasonShortLabel(id: TurnoverReasonId | undefined): string {
  return TURNOVER_REASONS.find((r) => r.id === id)?.shortLabel ?? 'Sem motivo';
}

export interface ReasonShare {
  reasonId: TurnoverReasonId;
  label: string;
  count: number;
  /** % das inativações do período, duas casas. */
  percentage: number;
}

/**
 * Uma linha por motivo, todos os motivos (inclusive os zerados), com a
 * participação de cada um nas inativações do período.
 */
export function reasonShares(counts: readonly ReasonCount[]): ReasonShare[] {
  const total = counts.reduce((sum, c) => sum + c.count, 0);
  return TURNOVER_REASONS.map((reason) => {
    const count = counts.find((c) => c.reasonId === reason.id)?.count ?? 0;
    const percentage = total > 0 ? Math.round((count / total) * 10000) / 100 : 0;
    return { reasonId: reason.id, label: reason.label, count, percentage };
  });
}
