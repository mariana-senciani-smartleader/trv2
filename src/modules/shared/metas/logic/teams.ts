import type { OKR } from '../types';

/**
 * Rótulo do time/área de um OKR de Time pra exibição.
 *
 * Setores nomeados (Marketing, Produto, ...) retornam o próprio nome. O setor
 * genérico "Outro" (squad multidisciplinar · ver visibility.ts) é enumerado por
 * ordem de criação dentro do ciclo: "Outro 1", "Outro 2"... assim o usuário
 * identifica de qual squad ele faz parte.
 *
 * Retorna `undefined` pra OKR de Organização (sem time).
 */
export function getTeamLabel(okr: OKR, cycleOkrs: OKR[]): string | undefined {
  if (okr.ownerType !== 'team') return undefined;
  if (okr.sector !== 'Outro') return okr.sector;
  const outros = cycleOkrs
    .filter(o => o.ownerType === 'team' && o.sector === 'Outro')
    .slice()
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const idx = outros.findIndex(o => o.id === okr.id);
  return idx >= 0 ? `Outro ${idx + 1}` : 'Outro';
}
