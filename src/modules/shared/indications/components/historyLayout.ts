/**
 * Larguras das colunas da Validação das Indicações a partir da largura da área
 * das tabelas. Todas as tabelas (uma por avaliado) recebem os mesmos números,
 * então as colunas ficam alinhadas entre as caixas.
 *
 * - Com espaço: "Cargo" e "Área · Unidade" separadas, e a sobra se divide entre
 *   Indicado, Cargo e Área.
 * - Sem espaço: as duas viram "Cargo · Área", em duas linhas, para a tabela não
 *   rolar na horizontal (revisão de DS do PR #98).
 */

/** Colunas de largura fixa: Relação, Status, Validado por, Aceite e Histórico. */
export const FIXED_WIDTHS = { relation: 110, status: 150, decision: 120, acceptance: 160, history: 100 } as const;

const FIXED_TOTAL = Object.values(FIXED_WIDTHS).reduce((sum, width) => sum + width, 0);

/** Mínimos das colunas que crescem · o Indicado inclui o padding da célula. */
const MIN = { person: 178, merged: 160, splitPerson: 200, jobRole: 150, place: 160 } as const;

/** Largura da grade a partir da qual Cargo e Área · Unidade ficam em colunas separadas. */
export const SPLIT_FROM = FIXED_TOTAL + MIN.splitPerson + MIN.jobRole + MIN.place;

export type HistoryLayout =
  | { kind: 'merged'; person: number; role: number }
  | { kind: 'split'; person: number; jobRole: number; place: number };

/** Borda de 1px da caixa da tabela, dos dois lados · a grade cabe dentro dela. */
const BOX_BORDER = 2;

/** `areaWidth` é a largura da área das tabelas, com a borda da caixa. */
export function historyLayout(areaWidth: number): HistoryLayout {
  const width = areaWidth - BOX_BORDER;
  if (width >= SPLIT_FROM) {
    const extra = width - SPLIT_FROM;
    const jobRole = MIN.jobRole + Math.floor(extra * 0.3);
    const place = MIN.place + Math.floor(extra * 0.3);
    /* O Indicado fica com o resto exato · pixel sobrando o navegador espalha
       de um jeito diferente em cada tabela e as colunas desalinham. */
    return { kind: 'split', person: width - FIXED_TOTAL - jobRole - place, jobRole, place };
  }
  const extra = Math.max(0, width - FIXED_TOTAL - MIN.person - MIN.merged);
  const role = MIN.merged + Math.floor(extra * 0.4);
  return { kind: 'merged', person: Math.max(MIN.person, width - FIXED_TOTAL - role), role };
}
