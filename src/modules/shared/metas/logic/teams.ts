import type { OKR } from '../types';

/**
 * Rótulo do time/área de um OKR de Time pra exibição.
 *
 * Setores nomeados (Marketing, Produto, ...) retornam o próprio nome. O setor
 * genérico "Squad" (squad multidisciplinar · ver visibility.ts) é enumerado por
 * ordem de criação dentro do ciclo: "Squad 1", "Squad 2"... assim o usuário
 * identifica de qual squad ele faz parte.
 *
 * Retorna `undefined` pra OKR de Organização (sem time).
 */
export function getTeamLabel(okr: OKR, cycleOkrs: OKR[]): string | undefined {
  if (okr.ownerType !== 'team') return undefined;
  if (okr.sector !== 'Squad') return okr.sector;
  const squads = cycleOkrs
    .filter(o => o.ownerType === 'team' && o.sector === 'Squad')
    .slice()
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const idx = squads.findIndex(o => o.id === okr.id);
  return idx >= 0 ? `Squad ${idx + 1}` : 'Squad';
}
