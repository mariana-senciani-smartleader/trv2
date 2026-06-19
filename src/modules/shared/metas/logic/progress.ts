import type { KeyResult, UpdateStatus } from '../types';

const DAY_MS = 1000 * 60 * 60 * 24;
const UPDATED_THRESHOLD_DAYS = 7;
const LATE_THRESHOLD_DAYS = 14;

export function calculateKRProgress(kr: KeyResult): number {
  // Progresso medido da linha de base (valor inicial · obrigatório) até a meta · PRD §10.
  // SEM teto de 100: superávit (passar da meta) aparece no número (ex.: 180%). Piso 0.
  // Quem desenha barra/anel é que trava o PREENCHIMENTO visual em 100%, não o número.
  if (kr.type === 'growth') {
    const denominator = kr.targetValue - kr.initialValue;
    if (denominator === 0) return 100;
    return Math.max(0, Math.round(((kr.currentValue - kr.initialValue) / denominator) * 100));
  }
  const denominator = kr.initialValue - kr.targetValue;
  if (denominator === 0) return 100;
  return Math.max(0, Math.round(((kr.initialValue - kr.currentValue) / denominator) * 100));
}

export function getKRUpdateStatus(kr: KeyResult, now: Date = new Date()): UpdateStatus {
  if (!kr.lastCheckinDate) return 'pending';
  const last = new Date(kr.lastCheckinDate);
  const diffDays = Math.floor((now.getTime() - last.getTime()) / DAY_MS);
  if (diffDays <= UPDATED_THRESHOLD_DAYS) return 'updated';
  if (diffDays <= LATE_THRESHOLD_DAYS) return 'late';
  return 'pending';
}

/**
 * Progresso de um OKR · média dos KRs raiz. Conta tanto os KRs ativos quanto os
 * ENCERRADOS (active:false) · encerrar um KR/OKR congela o resultado mas ele segue
 * contabilizado no ciclo (card OKR V2 · CRUD de OKR). Só os EXCLUÍDOS ficam de fora,
 * e isso é garantido por quem monta a lista `krs` (filtra `deletedOkrIds`).
 */
/**
 * Progresso do KR com contribuição limitada a 100% · usado em MÉDIAS (OKR, ciclo,
 * consolidado, relatórios). O número EXIBIDO do KR continua o real (calculateKRProgress,
 * pode passar de 100): superávit de um KR não compensa o déficit de outro na média.
 */
export function krProgressCapped(kr: KeyResult): number {
  return Math.min(100, calculateKRProgress(kr));
}

export function calculateOKRProgress(okrId: string, krs: KeyResult[]): number {
  const okrKrs = krs.filter(kr => kr.okrId === okrId && !kr.parentKrId);
  if (okrKrs.length === 0) return 0;
  const sum = okrKrs.reduce((acc, kr) => acc + krProgressCapped(kr), 0);
  return Math.round(sum / okrKrs.length);
}
