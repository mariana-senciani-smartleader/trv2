import type { KeyResult, OKR } from '../types';
import { calculateKRProgress, getKRUpdateStatus } from './progress';
import { getManagerForKr } from './managers';
import { latestConfidence } from './confidence';
import { confidenceLabel } from './confidence';
import { teamGroupKey } from './overview';

/**
 * Filtro Smart do módulo de OKR · por onde o ciclo se recorta.
 *
 * Segue o modelo do Smart Filter da Distribuição (Metas V2 ·
 * `admin/goals/components/distribution`): **dimensões × valores**, dois níveis de
 * navegação e Aplicar explícito. Não é predicado com um campo por critério · onze
 * facetas em onze campos diferentes obrigariam o painel a saber o TIPO de cada uma
 * (lista, booleano, enum) e a desenhar um controle por tipo. Com tudo reduzido a
 * "dimensão → valores marcados", o painel é uma lista só e a regra de match é uma só.
 *
 * As duas telas que consomem isto (Overview e aba OKR) filtram a MESMA coisa: KRs de
 * um ciclo. Uma regra só, aqui, evita que "Atrasado" queira dizer uma coisa numa tela
 * e outra na vizinha.
 */
export type OkrFilterDimensionId =
  | 'status'
  | 'teams'
  | 'responsibles'
  | 'managers'
  | 'confidence'
  | 'ownerType'
  | 'decomposition'
  | 'result'
  | 'locks'
  | 'scope'
  | 'situation';

export interface OkrFilterDimension {
  id: OkrFilterDimensionId;
  label: string;
  /** Singular, para o placeholder da busca · "Buscar responsável". */
  searchLabel: string;
  /**
   * Faceta de INCLUSÃO · marcar revela o que está escondido por padrão, em vez de
   * restringir o que já aparece. Só a "Situação" é assim (encerrado e excluído saem
   * da lista por padrão), e a diferença muda a regra de match, não só a copy.
   */
  additive?: boolean;
  /** Valores fixos. Ausente = a dimensão é enumerada do ciclo (time, pessoa). */
  values?: readonly string[];
}

export const STATUS_VALUES = ['Atualizado', 'Atrasado', 'Pendente'] as const;
export const OWNER_TYPE_VALUES = ['Organização', 'Time'] as const;
export const DECOMPOSITION_VALUES = ['Desdobrado', 'Folha'] as const;
export const RESULT_VALUES = ['Acima da meta', 'Dentro da meta'] as const;
export const LOCK_VALUES = ['Check-in bloqueado', 'Edição bloqueada'] as const;
export const SCOPE_VALUES = ['Meus OKRs'] as const;
export const SITUATION_VALUES = ['Encerrados', 'Excluídos'] as const;

/**
 * A ordem é a de uso, não a alfabética: as três primeiras respondem as perguntas do
 * dia a dia do módulo (o que está atrasado, de quem, de qual time) e as últimas são
 * governança, que se consulta raramente.
 */
export const OKR_FILTER_DIMENSIONS: OkrFilterDimension[] = [
  { id: 'status', label: 'Status de atualização', searchLabel: 'status', values: STATUS_VALUES },
  { id: 'teams', label: 'Time / Setor', searchLabel: 'time' },
  { id: 'responsibles', label: 'Responsável', searchLabel: 'responsável' },
  { id: 'managers', label: 'Gestor do KR', searchLabel: 'gestor' },
  { id: 'confidence', label: 'Nível de confiança', searchLabel: 'nível' },
  { id: 'ownerType', label: 'Tipo de OKR', searchLabel: 'tipo', values: OWNER_TYPE_VALUES },
  {
    id: 'decomposition',
    label: 'Desdobramento',
    searchLabel: 'desdobramento',
    values: DECOMPOSITION_VALUES,
  },
  { id: 'result', label: 'Resultado', searchLabel: 'resultado', values: RESULT_VALUES },
  { id: 'scope', label: 'Escopo', searchLabel: 'escopo', values: SCOPE_VALUES },
  { id: 'locks', label: 'Bloqueios', searchLabel: 'bloqueio', values: LOCK_VALUES },
  {
    id: 'situation',
    label: 'Situação',
    searchLabel: 'situação',
    values: SITUATION_VALUES,
    additive: true,
  },
];

/** O recorte · dimensão para os valores marcados nela. */
export type OkrScopeFilter = Partial<Record<OkrFilterDimensionId, string[]>>;

export const EMPTY_OKR_FILTER: OkrScopeFilter = {};

/** Tudo que o cálculo precisa saber além do próprio KR. */
export interface OkrFilterContext {
  /** OKRs do ciclo · resolve o OKR pai, o grupo de time e a numeração de squad. */
  cycleOkrs: OKR[];
  /** KRs do ciclo · resolve pai/filhos e o gestor herdado. */
  cycleKrs: KeyResult[];
  /** Persona do perfil ativo · base do "Meus OKRs". `null` no Admin, que não tem uma. */
  persona: string | null;
  /** Ids de OKR soft-deletados · o KR herda a exclusão do pai. */
  deletedOkrIds?: Set<string>;
  /** Nível de confiança desligado em Configurações some do painel · filtrar por um
   *  dado que a interface não mostra devolve resultado que ninguém consegue conferir. */
  confidenceEnabled: boolean;
  /** Bloqueios são governança · dimensão só oferecida a quem administra. */
  isAdmin: boolean;
  /**
   * Dimensões que ESTA tela não oferece porque já tem controle próprio pra elas.
   *
   * A aba OKR tem o seletor "Visibilidade", que governa Meus OKRs / Encerrados /
   * Excluídos. Oferecer as mesmas escolhas no painel criaria dois donos do mesmo
   * estado, e dois controles que discordam é pior que um controle a menos.
   */
  omit?: OkrFilterDimensionId[];
}

/** As dimensões que o painel oferece NESTE contexto. */
export function availableDimensions(ctx: OkrFilterContext): OkrFilterDimension[] {
  return OKR_FILTER_DIMENSIONS.filter(d => {
    if (ctx.omit?.includes(d.id)) return false;
    if (d.id === 'confidence' && !ctx.confidenceEnabled) return false;
    if (d.id === 'locks' && !ctx.isAdmin) return false;
    /* Sem persona não há "meu" · o Admin vê tudo e a faceta não teria sobre quem incidir. */
    if (d.id === 'scope' && !ctx.persona) return false;
    return true;
  });
}

/**
 * Os valores que um KR TEM numa dimensão.
 *
 * Devolve lista, e não valor único, porque algumas dimensões são naturalmente
 * múltiplas: um KR pode estar com check-in E edição bloqueados ao mesmo tempo, e
 * marcar só um dos dois no painel tem que continuar encontrando ele.
 */
export function krDimensionValues(
  kr: KeyResult,
  dimension: OkrFilterDimensionId,
  ctx: OkrFilterContext,
  now: Date = new Date(),
): string[] {
  const okr = ctx.cycleOkrs.find(o => o.id === kr.okrId);

  switch (dimension) {
    case 'status': {
      const status = getKRUpdateStatus(kr, now);
      return [status === 'updated' ? 'Atualizado' : status === 'late' ? 'Atrasado' : 'Pendente'];
    }
    case 'teams':
      return okr ? [teamGroupKey(okr, ctx.cycleOkrs)] : [];
    case 'responsibles':
      return [kr.responsible];
    case 'managers': {
      const manager = getManagerForKr(kr, ctx.cycleOkrs, ctx.cycleKrs);
      return manager ? [manager] : [];
    }
    case 'confidence': {
      const current = latestConfidence(kr);
      return current ? [confidenceLabel(current.level)] : [];
    }
    case 'ownerType':
      return okr ? [okr.ownerType === 'organization' ? 'Organização' : 'Time'] : [];
    case 'decomposition':
      return [ctx.cycleKrs.some(k => k.parentKrId === kr.id) ? 'Desdobrado' : 'Folha'];
    case 'result':
      return [calculateKRProgress(kr) > 100 ? 'Acima da meta' : 'Dentro da meta'];
    case 'locks': {
      const out: string[] = [];
      if (kr.checkInLocked) out.push('Check-in bloqueado');
      if (kr.editLocked) out.push('Edição bloqueada');
      return out;
    }
    case 'scope': {
      if (!ctx.persona) return [];
      /* Responsável OU gestor · só responsável deixaria de fora justamente o gestor
         que ligou o filtro pra ver o que ele cobra. */
      const manager = getManagerForKr(kr, ctx.cycleOkrs, ctx.cycleKrs);
      return kr.responsible === ctx.persona || manager === ctx.persona ? ['Meus OKRs'] : [];
    }
    case 'situation': {
      const out: string[] = [];
      if (!kr.active || (okr && !okr.active)) out.push('Encerrados');
      if (kr.deleted || ctx.deletedOkrIds?.has(kr.okrId)) out.push('Excluídos');
      return out;
    }
  }
}

/**
 * O KR passa pelo recorte?
 *
 * ⚠️ A "Situação" é avaliada PRIMEIRO e por regra própria: encerrado e excluído saem
 * da lista por padrão, e nenhuma outra dimensão pode trazê-los de volta sem que a
 * situação correspondente esteja marcada. Tratá-la como as outras faria "Status:
 * Pendente" ressuscitar KR excluído, que é dado que ninguém pediu de volta.
 */
export function krMatchesOkrFilter(
  kr: KeyResult,
  filter: OkrScopeFilter,
  ctx: OkrFilterContext,
  now: Date = new Date(),
): boolean {
  /* Com a "Situação" omitida (aba OKR · quem revela encerrado/excluído lá é o seletor
     Visibilidade), o portão não roda: ele barraria o que aquele seletor acabou de
     mandar mostrar. */
  if (!ctx.omit?.includes('situation')) {
    const situation = krDimensionValues(kr, 'situation', ctx, now);
    const revealed = filter.situation ?? [];
    for (const s of situation) {
      if (!revealed.includes(s)) return false;
    }
  }

  for (const dimension of OKR_FILTER_DIMENSIONS) {
    if (dimension.additive) continue;
    if (ctx.omit?.includes(dimension.id)) continue;
    const marked = filter[dimension.id];
    if (!marked || marked.length === 0) continue;
    const values = krDimensionValues(kr, dimension.id, ctx, now);
    if (!values.some(v => marked.includes(v))) return false;
  }

  return true;
}

/** Quantas dimensões estão restringindo · vira o contador do botão. */
export function countMarkedDimensions(filter: OkrScopeFilter): number {
  return Object.values(filter).filter(v => v && v.length > 0).length;
}

/** Quantos valores foram marcados no total · a segunda metade do resumo do rodapé. */
export function countMarkedValues(filter: OkrScopeFilter): number {
  return Object.values(filter).reduce((sum, v) => sum + (v?.length ?? 0), 0);
}

export function isOkrFilterEmpty(filter: OkrScopeFilter): boolean {
  return countMarkedDimensions(filter) === 0;
}

/**
 * Os valores que cada dimensão oferece NESTE ciclo.
 *
 * As dimensões de pessoa e time são enumeradas do dado real · lista fixa ofereceria
 * filtro que não devolve nada, e o setor cadastrado na organização nem sempre tem OKR
 * no ciclo corrente. As de valores fixos passam direto.
 */
export function valuesOfDimension(
  dimension: OkrFilterDimensionId,
  ctx: OkrFilterContext,
): readonly string[] {
  const declared = OKR_FILTER_DIMENSIONS.find(d => d.id === dimension)?.values;
  if (declared) return declared;

  const byName = (a: string, b: string) => a.localeCompare(b, 'pt-BR');
  const set = new Set<string>();

  if (dimension === 'teams') {
    for (const okr of ctx.cycleOkrs) set.add(teamGroupKey(okr, ctx.cycleOkrs));
    return [...set].sort(byName);
  }
  if (dimension === 'responsibles') {
    for (const kr of ctx.cycleKrs) set.add(kr.responsible);
    return [...set].sort(byName);
  }
  if (dimension === 'managers') {
    for (const kr of ctx.cycleKrs) {
      const manager = getManagerForKr(kr, ctx.cycleOkrs, ctx.cycleKrs);
      if (manager) set.add(manager);
    }
    return [...set].sort(byName);
  }
  if (dimension === 'confidence') {
    /* Ordem de gravidade, não alfabética · a lista se lê de cima pra baixo como
       "quem está bem → quem precisa de ação". */
    return ['Confiança alta', 'Confiança média', 'Confiança baixa'];
  }
  return [];
}

/**
 * Quantos KRs cada valor alcança · o número ao lado do rótulo.
 *
 * Contado sobre o universo do ciclo e **sem aplicar o próprio recorte**: o número
 * responde "quanto existe disso", não "quanto sobra depois do que já marquei". Com o
 * recorte aplicado, marcar Marketing zeraria todos os outros times e o painel viraria
 * um beco sem saída.
 */
export function computeDimensionCounts(
  krs: KeyResult[],
  ctx: OkrFilterContext,
  now: Date = new Date(),
): Map<string, number> {
  const map = new Map<string, number>();
  for (const kr of krs) {
    for (const dimension of OKR_FILTER_DIMENSIONS) {
      for (const value of krDimensionValues(kr, dimension.id, ctx, now)) {
        const key = `${dimension.id}|${value}`;
        map.set(key, (map.get(key) ?? 0) + 1);
      }
    }
  }
  return map;
}
