import type { KeyResult, OKR } from '../types';

export interface VisibilityMaps {
  visibleOkrIds: Set<string>;
  visibleKrIds: Set<string>;
  /** KRs que casaram DIRETO com a busca (sem os KRs de origem/ancestrais agregados). */
  matchedKrIds: Set<string>;
  /** OKRs que devem virar CARD na busca · os que casaram direto + seus ancestrais
   *  OKR. NÃO inclui OKR que só aparece por ser container de um KR casado · esse KR
   *  é mostrado achatado no topo (card OKR V2 · busca mostra só o item casado). */
  okrCardIds: Set<string>;
}

/**
 * Match em busca livre · expande ancestrais (não descendentes).
 * Retorna sets vazios se não há query · caller deve checar `query.length === 0`.
 */
export function computeSearchVisibility(
  query: string,
  okrs: OKR[],
  krs: KeyResult[],
): VisibilityMaps {
  const q = query.trim().toLowerCase();
  if (q.length === 0) {
    return {
      visibleOkrIds: new Set(),
      visibleKrIds: new Set(),
      matchedKrIds: new Set(),
      okrCardIds: new Set(),
    };
  }

  const matches = (text?: string) => !!text && text.toLowerCase().includes(q);

  const matchedKrIds = new Set<string>();
  const matchedOkrIds = new Set<string>();

  krs.forEach(kr => {
    if (matches(kr.title) || matches(kr.responsible)) matchedKrIds.add(kr.id);
  });
  okrs.forEach(okr => {
    if (matches(okr.title) || matches(okr.owner) || matches(okr.responsible)) {
      matchedOkrIds.add(okr.id);
    }
  });

  const visibleKrIds = new Set<string>(matchedKrIds);
  const visibleOkrIds = new Set<string>(matchedOkrIds);

  matchedKrIds.forEach(krId => {
    const kr = krs.find(k => k.id === krId);
    if (!kr) return;
    if (kr.parentKrId) visibleKrIds.add(kr.parentKrId);
    visibleOkrIds.add(kr.okrId);
  });

  matchedOkrIds.forEach(okrId => {
    const okr = okrs.find(o => o.id === okrId);
    if (okr?.parentOkrId) visibleOkrIds.add(okr.parentOkrId);
  });

  visibleKrIds.forEach(krId => {
    const kr = krs.find(k => k.id === krId);
    if (kr) visibleOkrIds.add(kr.okrId);
  });

  visibleOkrIds.forEach(okrId => {
    const okr = okrs.find(o => o.id === okrId);
    if (okr?.parentOkrId) visibleOkrIds.add(okr.parentOkrId);
  });

  // OKRs que viram CARD · só os que casaram direto + seus ancestrais OKR. Um OKR que
  // entrou em visibleOkrIds apenas por conter um KR casado NÃO vira card · o KR é
  // mostrado achatado no topo (busca surfaceia o item casado, não o pai container).
  const okrCardIds = new Set<string>(matchedOkrIds);
  matchedOkrIds.forEach(okrId => {
    let okr = okrs.find(o => o.id === okrId);
    while (okr?.parentOkrId && !okrCardIds.has(okr.parentOkrId)) {
      okrCardIds.add(okr.parentOkrId);
      okr = okrs.find(o => o.id === okr!.parentOkrId);
    }
  });

  return { visibleOkrIds, visibleKrIds, matchedKrIds, okrCardIds };
}
