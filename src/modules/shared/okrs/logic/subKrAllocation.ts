import type { KeyResult } from '../types';

/** Uma linha da distribuição · sub-KR já salvo ou o rascunho em edição no form. */
export interface SubKrAllocationRow {
  id: string;
  title: string;
  responsible: string;
  /** Meta EFETIVA · com o rascunho de edição aplicado, quando houver. */
  target: number;
  /** Meta como está persistida hoje · base pra detectar alteração pendente. */
  savedTarget: number;
  /** É a linha do sub-KR que está sendo criado/editado agora no formulário. */
  isDraft: boolean;
  /** Rascunho ainda sem meta preenchida · entra na lista, soma zero. */
  isPending: boolean;
  /** Irmão com meta alterada no painel e ainda não salva. */
  isChanged: boolean;
}

export interface SubKrAllocation {
  rows: SubKrAllocationRow[];
  /** Soma das metas dos sub-KRs (irmãos ativos + o rascunho). */
  consolidated: number;
  /** Meta do KR de origem · o total previsto a distribuir. */
  parentTarget: number;
  /** `parentTarget - consolidated` · positivo falta, negativo excede. */
  remaining: number;
  status: 'complete' | 'short' | 'exceeded';
}

/** Rascunhos das metas dos irmãos, crus do input (`krId` → texto digitado). */
export type SiblingTargetDrafts = Record<string, string>;

/** Duas casas · metas em dinheiro/percentual não comportam dízima. */
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Separa os rascunhos dos irmãos em valores utilizáveis e ids inválidos. Campo
 * limpo ou não numérico NÃO vira 0 · viraria uma meta zerada salva sem querer.
 * Fica como inválido e trava o Salvar.
 */
export function parseSiblingTargetDrafts(drafts: SiblingTargetDrafts): {
  values: Record<string, number>;
  invalidIds: string[];
} {
  const values: Record<string, number> = {};
  const invalidIds: string[] = [];
  for (const [id, raw] of Object.entries(drafts)) {
    const parsed = parseFloat(raw);
    if (raw.trim() === '' || !Number.isFinite(parsed)) invalidIds.push(id);
    else values[id] = parsed;
  }
  return { values, invalidIds };
}

/**
 * Distribuição das metas dos sub-KRs contra a meta do KR de origem.
 *
 * A regra de comparação é a MESMA aplicada na validação do form de sub-KR
 * (soma dos `targetValue` dos filhos ATIVOS × `targetValue` do pai) · calcular
 * aqui e validar lá com contas diferentes faria o painel contradizer o bloqueio
 * do Salvar. O filtro `active` também é o mesmo: sub-KR encerrado ou excluído
 * sai da conta.
 *
 * `draft` é a linha em edição: na criação é um sub-KR que ainda não existe; na
 * edição substitui o valor salvo do próprio sub-KR (por isso ele sai dos irmãos
 * por `id`). `overrides` são as metas dos IRMÃOS ajustadas no painel e ainda não
 * salvas · entram na conta pra o consolidado refletir o que o Salvar vai gravar.
 */
export function computeSubKrAllocation(
  parentKr: KeyResult,
  krs: KeyResult[],
  draft: { id: string | null; title: string; responsible: string; target: number | null },
  overrides: Record<string, number> = {},
): SubKrAllocation {
  const siblings = krs.filter(
    k => k.active && k.parentKrId === parentKr.id && k.id !== draft.id,
  );

  const rows: SubKrAllocationRow[] = siblings.map(k => {
    const override = overrides[k.id];
    const hasOverride = override !== undefined;
    return {
      id: k.id,
      title: k.title,
      responsible: k.responsible,
      target: hasOverride ? override : k.targetValue,
      savedTarget: k.targetValue,
      isDraft: false,
      isPending: false,
      isChanged: hasOverride && override !== k.targetValue,
    };
  });

  rows.push({
    id: draft.id ?? 'draft',
    title: draft.title.trim() === '' ? 'Este sub-KR' : draft.title.trim(),
    responsible: draft.responsible,
    target: draft.target ?? 0,
    savedTarget: draft.target ?? 0,
    isDraft: true,
    isPending: draft.target === null,
    isChanged: false,
  });

  /* Arredondar a soma e a diferença NÃO é cosmético · é o que evita o falso
     "excede em 0". Somar as parcelas de uma divisão (5000/9) devolve
     5000.000000000001, a diferença fica em -1e-12 e o status vira `exceeded` com o
     texto exibindo 0 · o Salvar travava sem nada visivelmente errado na tela. */
  const consolidated = round2(rows.reduce((acc, row) => acc + row.target, 0));
  const parentTarget = parentKr.targetValue;
  const remaining = round2(parentTarget - consolidated);

  return {
    rows,
    consolidated,
    parentTarget,
    remaining,
    status: remaining === 0 ? 'complete' : remaining > 0 ? 'short' : 'exceeded',
  };
}

/**
 * Divide a meta do KR de origem em partes iguais entre os sub-KRs que este perfil
 * PODE editar (o rascunho incluso). Sub-KR sem permissão de edição mantém a meta
 * dele e sai do rateio · o que sobra é que é dividido, senão "Equalizar" reescreveria
 * silenciosamente a meta de um colega travado.
 *
 * A sobra da divisão vai pra primeira parcela: dividir 4 por 3 e devolver três vezes
 * 1,33 deixaria o consolidado em 3,99 · equalizar tem que FECHAR, não chegar perto.
 *
 * Retorna `null` quando não há o que ratear (nenhuma linha editável) ou quando as
 * linhas travadas já estouram sozinhas a meta do pai · não existe divisão válida aí.
 */
export function equalizeSubKrTargets(
  parentTarget: number,
  rows: SubKrAllocationRow[],
  editableIds: Set<string>,
): Record<string, number> | null {
  const editable = rows.filter(row => editableIds.has(row.id));
  if (editable.length === 0) return null;

  const lockedTotal = rows
    .filter(row => !editableIds.has(row.id))
    .reduce((acc, row) => acc + row.target, 0);
  const available = round2(parentTarget - lockedTotal);
  if (available < 0) return null;

  const share = Math.floor((available / editable.length) * 100) / 100;
  const result: Record<string, number> = {};
  for (const row of editable) result[row.id] = share;
  // Sobra do arredondamento na primeira parcela · fecha exatamente em `available`.
  result[editable[0].id] = round2(share + (available - share * editable.length));
  return result;
}

/**
 * Ajustes de irmãos que realmente mudaram · o que o Salvar precisa gravar.
 * Filtra os iguais ao persistido pra não marcar edição sem alteração.
 */
export function pendingSiblingUpdates(
  allocation: SubKrAllocation,
): { id: string; targetValue: number }[] {
  return allocation.rows
    .filter(row => !row.isDraft && row.isChanged)
    .map(row => ({ id: row.id, targetValue: row.target }));
}
