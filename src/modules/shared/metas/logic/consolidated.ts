import type { KeyResult, OKR } from '../types';
import { calculateKRProgress } from './progress';
import {
  overviewVisibleKrIds,
  personaForViewProfile,
  type MetasViewProfile,
} from './visibility';

const ORG_OWNER = 'Organização';

function okrResponsible(okr: OKR): string {
  return okr.responsible ?? okr.owner;
}

/**
 * Responsáveis "acima" de um KR · sobe a cadeia de KR pai (parentKrId) e depois
 * a cadeia de OKR pai (parentOkrId), coletando cada responsável. Quem aparece
 * aqui é responsável INDIRETO por esse KR.
 */
function ancestorResponsibles(kr: KeyResult, okrs: OKR[], krs: KeyResult[]): Set<string> {
  const result = new Set<string>();
  let current: KeyResult | undefined = kr;
  const seenKr = new Set<string>();
  while (current?.parentKrId && !seenKr.has(current.id)) {
    seenKr.add(current.id);
    const parent = krs.find(k => k.id === current!.parentKrId);
    if (!parent) break;
    result.add(parent.responsible);
    current = parent;
  }
  let okr = current ? okrs.find(o => o.id === current!.okrId) : undefined;
  const seenOkr = new Set<string>();
  while (okr && !seenOkr.has(okr.id)) {
    seenOkr.add(okr.id);
    const r = okrResponsible(okr);
    if (r && r !== ORG_OWNER) result.add(r);
    okr = okr.parentOkrId ? okrs.find(o => o.id === okr!.parentOkrId) : undefined;
  }
  return result;
}

interface ConsolidatedStats {
  percent: number;
  /** KRs onde a pessoa é a responsável direta (responsible). */
  directCount: number;
  /** KRs herdados da árvore (ancestral) · responsabilidade indireta. */
  indirectCount: number;
}

/**
 * Resultado consolidado de um colaborador · média do progresso dos KRs sob sua
 * responsabilidade direta (responsible) e indireta (ancestral na árvore), com a
 * quebra direto/indireto que alimenta o tooltip da Overview.
 */
function consolidatedStats(name: string, okrs: OKR[], krs: KeyResult[]): ConsolidatedStats {
  let directCount = 0;
  let indirectCount = 0;
  let sum = 0;
  krs.forEach(kr => {
    const isDirect = kr.responsible === name;
    const isIndirect = !isDirect && ancestorResponsibles(kr, okrs, krs).has(name);
    if (!isDirect && !isIndirect) return;
    if (isDirect) directCount += 1;
    else indirectCount += 1;
    sum += calculateKRProgress(kr);
  });
  const total = directCount + indirectCount;
  return {
    percent: total === 0 ? 0 : Math.round(sum / total),
    directCount,
    indirectCount,
  };
}

function allCollaborators(krs: KeyResult[], okrs: OKR[]): string[] {
  const set = new Set<string>();
  krs.forEach(kr => {
    if (kr.responsible) set.add(kr.responsible);
  });
  okrs.forEach(o => {
    const r = okrResponsible(o);
    if (r && r !== ORG_OWNER) set.add(r);
  });
  return [...set];
}

export interface ConsolidatedEntry {
  name: string;
  percent: number;
  isSelf: boolean;
  /** KRs sob responsabilidade direta · base do tooltip. */
  directCount: number;
  /** KRs sob responsabilidade indireta (herdados da árvore) · base do tooltip. */
  indirectCount: number;
}

/**
 * Meta consolidada por colaborador para o gráfico da Overview.
 *   - Admin: todos os colaboradores · do maior pro menor resultado.
 *   - Líder: ele + liderados (diretos/indiretos) · ele sempre primeiro, o resto
 *     do maior pro menor.
 */
export function computeConsolidatedGoals(
  view: MetasViewProfile,
  okrs: OKR[],
  krs: KeyResult[],
): ConsolidatedEntry[] {
  const persona = personaForViewProfile(view);
  const visible = overviewVisibleKrIds(view, okrs, krs); // null = Admin (vê tudo)

  let names: string[];
  if (visible === null) {
    names = allCollaborators(krs, okrs);
  } else {
    const set = new Set<string>();
    krs.forEach(kr => {
      if (visible.has(kr.id) && kr.responsible) set.add(kr.responsible);
    });
    if (persona) set.add(persona);
    names = [...set];
  }

  const entries: ConsolidatedEntry[] = names.map(name => {
    const { percent, directCount, indirectCount } = consolidatedStats(name, okrs, krs);
    return {
      name,
      percent,
      directCount,
      indirectCount,
      isSelf: persona != null && name === persona,
    };
  });

  /* Líder sempre primeiro; depois maior → menor (desempate por nome pt-BR). */
  entries.sort((a, b) => {
    if (a.isSelf !== b.isSelf) return a.isSelf ? -1 : 1;
    return b.percent - a.percent || a.name.localeCompare(b.name, 'pt-BR');
  });

  return entries;
}
