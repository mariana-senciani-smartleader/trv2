import type { KeyResult, OKR, UpdateStatus } from '../types';

const DAY_MS = 1000 * 60 * 60 * 24;
const UPDATED_THRESHOLD_DAYS = 7;
const LATE_THRESHOLD_DAYS = 14;

/**
 * Fração de progresso (0..∞, piso 0) SEM arredondar · base do % exibido e da
 * consolidação ponderada do KR de origem. Resolve aumento (growth) e redução na mesma
 * direção "distância percorrida ÷ distância planejada".
 */
export function krProgressFraction(kr: KeyResult): number {
  if (kr.type === 'growth') {
    const denominator = kr.targetValue - kr.initialValue;
    if (denominator === 0) return 1;
    return Math.max(0, (kr.currentValue - kr.initialValue) / denominator);
  }
  const denominator = kr.initialValue - kr.targetValue;
  if (denominator === 0) return 1;
  return Math.max(0, (kr.initialValue - kr.currentValue) / denominator);
}

export function calculateKRProgress(kr: KeyResult): number {
  // Progresso medido da linha de base (valor inicial · obrigatório) até a meta · PRD §10.
  // SEM teto de 100: superávit (passar da meta) aparece no número (ex.: 180%). Piso 0.
  // Quem desenha barra/anel é que trava o PREENCHIMENTO visual em 100%, não o número.
  return Math.round(krProgressFraction(kr) * 100);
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
  // Encerrado segue contabilizado (card OKR V2); excluído (soft-delete) NÃO conta.
  const okrKrs = krs.filter(kr => kr.okrId === okrId && !kr.parentKrId && !kr.deleted);
  if (okrKrs.length === 0) return 0;
  const sum = okrKrs.reduce((acc, kr) => acc + krProgressCapped(kr), 0);
  return Math.round(sum / okrKrs.length);
}

/**
 * Superávit · o resultado do KR passou da meta (progresso real > 100%, SEM teto).
 * O CÁLCULO NÃO MUDA: isto só lê o número que calculateKRProgress já entrega · serve
 * pra dar visibilidade de que alguém entregou acima do combinado.
 */
export function isKrSurplus(kr: KeyResult): boolean {
  return calculateKRProgress(kr) > 100;
}

/**
 * KR que é superávit OU contém um descendente (sub-KR) em superávit · o marcador
 * "nasce" na folha e PROPAGA subindo a árvore de KR. Um KR de origem cujo número próprio não
 * passou de 100 ainda acende se um sub-KR dele estourou a meta.
 */
export function krTreeHasSurplus(krId: string, krs: KeyResult[]): boolean {
  const self = krs.find(k => k.id === krId);
  if (self?.deleted) return false; // excluído (soft-delete) não propaga superávit.
  if (self && isKrSurplus(self)) return true;
  return krs.some(k => k.parentKrId === krId && !k.deleted && krTreeHasSurplus(k.id, krs));
}

/**
 * OKR que contém superávit · em qualquer KR próprio OU em qualquer OKR de Time
 * descendente. Propaga até o OKR de Org (nível da alta gestão), senão o destaque do
 * colaborador ficaria enterrado fundo na árvore. Progresso (média com teto) não muda.
 */
export function okrTreeHasSurplus(okrId: string, okrs: OKR[], krs: KeyResult[]): boolean {
  if (krs.some(kr => kr.okrId === okrId && !kr.deleted && isKrSurplus(kr))) return true;
  return okrs.some(o => o.parentOkrId === okrId && okrTreeHasSurplus(o.id, okrs, krs));
}
