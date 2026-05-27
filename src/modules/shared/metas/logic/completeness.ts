import type { OKR, KeyResult } from '../types';

/* Um card é "completo" quando os dados essenciais foram preenchidos via modal
 * de edição. A criação inline grava só o nome (responsável/unidade ficam vazios),
 * então esses campos servem de sinal confiável de "ainda não configurado".
 *
 * - OKR: precisa de responsável · OKR de Time também precisa de setor/área.
 * - KR: precisa de responsável e unidade de medida (valor final e tipo são
 *   garantidos pela validação do KrFormModal quando esses dois estão preenchidos). */

export function isOkrComplete(okr: OKR): boolean {
  if (!okr.responsible?.trim()) return false;
  if (okr.ownerType === 'team' && !okr.sector) return false;
  return true;
}

export function isKrComplete(kr: KeyResult): boolean {
  return Boolean(kr.responsible?.trim()) && Boolean(kr.unit);
}
