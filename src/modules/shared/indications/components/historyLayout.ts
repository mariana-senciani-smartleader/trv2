/**
 * Larguras das colunas da Validação das Indicações a partir da largura da área
 * das tabelas. Todas as tabelas (uma por avaliado) recebem os mesmos números,
 * então as colunas ficam alinhadas entre as caixas.
 *
 * - Com espaço: "Matrícula" e "Unidade" separadas, e a sobra se divide entre
 *   Indicado, Unidade e Validado por (este até caber nome e data em duas
 *   linhas). A área (setor) já está no Indicado, embaixo do nome.
 * - Sem espaço: as duas viram "Matrícula · Unidade", em duas linhas, com a
 *   menor largura possível, para o Indicado ficar com o resto e a tabela não
 *   rolar na horizontal (revisão de DS do PR #98).
 *
 * Os mínimos vêm do maior conteúdo de cada coluna mais o padding da célula
 * (24px de cada lado): Status cabe o selo "Avaliação cruzada" (135px, card
 * 86ajjhzty · maior que o "Avaliado ciente", de 101px), Relação
 * cabe "Autoavaliação" e Aceite cabe "Desfazer" (107px). Coluna mais estreita
 * que o conteúdo cresce só na caixa em que ele aparece e desalinha.
 */

/** Colunas de largura fixa: Relação, Status, Aceite e Histórico. */
export const FIXED_WIDTHS = { relation: 110, status: 184, acceptance: 160, history: 100 } as const;

const FIXED_TOTAL = Object.values(FIXED_WIDTHS).reduce((sum, width) => sum + width, 0);

/** Mínimos das colunas que crescem · o Indicado inclui o padding da célula. */
const MIN = { person: 178, merged: 120, splitPerson: 220, registration: 110, unit: 130, decision: 130 } as const;

/** Até onde "Validado por" cresce · "Patrícia Gomes" em uma linha e a data na outra. */
const MAX_DECISION = 170;

/** Largura da grade a partir da qual Matrícula e Unidade ficam em colunas separadas. */
export const SPLIT_FROM = FIXED_TOTAL + MIN.decision + MIN.splitPerson + MIN.registration + MIN.unit;

export type HistoryLayout =
  | { kind: 'merged'; person: number; role: number; decision: number }
  | { kind: 'split'; person: number; registration: number; unit: number; decision: number };

/** Borda de 1px da caixa da tabela, dos dois lados · a grade cabe dentro dela. */
const BOX_BORDER = 2;

/** `areaWidth` é a largura da área das tabelas, com a borda da caixa. */
export function historyLayout(areaWidth: number): HistoryLayout {
  const width = areaWidth - BOX_BORDER;
  if (width >= SPLIT_FROM) {
    const extra = width - SPLIT_FROM;
    const registration = MIN.registration;
    const decision = Math.min(MAX_DECISION, MIN.decision + Math.floor(extra * 0.15));
    const unit = MIN.unit + Math.floor(extra * 0.25);
    /* O Indicado fica com o resto exato · pixel sobrando o navegador espalha
       de um jeito diferente em cada tabela e as colunas desalinham. */
    return {
      kind: 'split',
      person: width - FIXED_TOTAL - decision - registration - unit,
      registration,
      unit,
      decision,
    };
  }
  const decision = MIN.decision;
  const role = MIN.merged;
  return { kind: 'merged', person: Math.max(MIN.person, width - FIXED_TOTAL - decision - role), role, decision };
}
