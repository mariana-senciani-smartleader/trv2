import type { KeyResult, OKR } from '../types';

const ORG_OWNER = 'Organização';

function okrResponsible(okr: OKR): string | undefined {
  return okr.responsible ?? okr.owner;
}

/**
 * Gestor do responsável de um KR.
 *
 * Regra:
 *   - sub-KR → gestor é o responsável do KR de origem.
 *   - Senão → gestor é o responsável do OKR ao qual o KR está ligado.
 *   - Exceção: quando o responsável do KR é o PRÓPRIO dono do OKR (ex.: o dono
 *     de um OKR de Time pegou um KR direto), sobe um nível e usa o responsável
 *     do OKR de Org pai. Assim ninguém é "gestor de si mesmo".
 *   - Só fica sem gestor (1 avatar) quando for um KR de OKR de Org cujo
 *     responsável é a própria pessoa · aí não há nível acima.
 */
export function getManagerForKr(
  kr: KeyResult,
  okrs: OKR[],
  krs: KeyResult[],
): string | undefined {
  if (kr.parentKrId) {
    const parentKr = krs.find(k => k.id === kr.parentKrId);
    if (parentKr && parentKr.responsible !== kr.responsible) {
      return parentKr.responsible;
    }
  }

  const okr = okrs.find(o => o.id === kr.okrId);
  if (!okr) return undefined;

  const okrResp = okrResponsible(okr);
  if (okrResp && okrResp !== ORG_OWNER && okrResp !== kr.responsible) {
    return okrResp;
  }

  // Responsável == dono do OKR · sobe pro dono do OKR de Org pai.
  if (okr.parentOkrId) {
    const parentOkr = okrs.find(o => o.id === okr.parentOkrId);
    const parentResp = parentOkr ? okrResponsible(parentOkr) : undefined;
    if (parentResp && parentResp !== ORG_OWNER && parentResp !== kr.responsible) {
      return parentResp;
    }
  }

  return undefined;
}
