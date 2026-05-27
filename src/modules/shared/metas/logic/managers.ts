import type { KeyResult, OKR } from '../types';

export function getManagerForKr(
  kr: KeyResult,
  okrs: OKR[],
  krs: KeyResult[],
): string | undefined {
  if (kr.parentKrId) {
    const parentKr = krs.find(k => k.id === kr.parentKrId);
    if (parentKr) return parentKr.responsible;
  }
  const okr = okrs.find(o => o.id === kr.okrId);
  return okr?.responsible ?? okr?.owner;
}
