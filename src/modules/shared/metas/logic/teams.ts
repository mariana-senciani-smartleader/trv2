import type { OKR } from '../types';

/**
 * Rótulo do grupo dos OKRs de Organização · o que o `teamGroupKey` devolve pra eles.
 *
 * Exportado porque virou VALOR comparado fora daqui: com o card de KRs organizacionais
 * filtrando (22/08/2026), a tela precisa saber quando o recorte ativo é a organização (o
 * chip diz "Organização", não "Setor: Organização"). Comparar com a string solta em cada
 * lugar é o tipo de acoplamento que quebra quieto no dia em que o rótulo muda.
 */
export const ORG_GROUP_LABEL = 'Organização';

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

