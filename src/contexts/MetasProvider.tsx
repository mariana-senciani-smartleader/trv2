import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MetasContext } from './MetasContext';
import type {
  CheckIn,
  CheckInAttachment,
  CheckInManagerComment,
  ConfidenceLevel,
  Cycle,
  CycleAuditAction,
  CycleAuditEntry,
  CycleVersion,
  KeyResult,
  OKR,
} from '../modules/shared/metas/types';
import {
  mockCheckIns,
  mockCycles,
  mockKRs,
  mockOKRs,
} from '../modules/shared/metas/data';
import { withEffectiveStatus } from '../modules/shared/metas/logic/cycles';
import { krProgressFraction } from '../modules/shared/metas/logic/progress';
import {
  DEFAULT_WEEK_CONFIG,
  type WeekConfig,
} from '../modules/shared/metas/logic/overview';
import { personaForViewProfile, type KrEditRole } from '../modules/shared/metas/logic/visibility';
import { collaboratorUnit } from '../modules/shared/metas/logic/collaborators';
import {
  DEFAULT_UNIT_SETTINGS,
  resolveUnitSettings,
  type UnitSettings,
  type UnitSettingsOverrides,
} from '../modules/shared/metas/logic/unitSettings';
import { useProfile } from '../hooks/useProfile';
import {
  type NotificationSettings,
} from '../modules/shared/metas/logic/settings';
import {
  type ConfidenceSettings,
} from '../modules/shared/metas/logic/confidence';

const DAY_MS = 86_400_000;

function genId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Consolidação do KR pai a partir dos filhos ativos (card OKR V2 · Decomposição de KR ·
 * PRD §11/§12.4). Rodada após TODA mutação de KR/check-in · mantém o pai derivado sem
 * tocar nos consumidores (progresso, anéis, gráficos e média do OKR leem os campos do KR):
 *
 *  - `currentValue` do pai = reconstruído a partir do PROGRESSO PONDERADO dos filhos
 *    (card 86ahbgzaa): `progresso_pai = Σ(fração_filho_capada × peso_filho)`, com
 *    `peso = |meta − inicial|` (a fatia da meta que o filho representa) e cada fração
 *    LIMITADA a 100% (coerência com a média de OKR · superávit do filho não contamina o
 *    pai; ele aparece no número do filho e propaga o badge via krTreeHasSurplus). Funciona
 *    igual para aumento e redução (distância percorrida ÷ planejada) · para aumento aditivo
 *    bem-formado o número coincide com a soma dos valores (sem filho em superávit). O valor
 *    absoluto é reprojetado no eixo inicial→meta do pai para os consumidores (progresso,
 *    anéis, gráficos) seguirem lendo `currentValue` + `calculateKRProgress` sem mudança.
 *  - `lastCheckinDate` do pai = a PIOR data entre os filhos (a mais antiga · maior atraso),
 *    ou `undefined` se algum filho nunca fez check-in · assim `getKRUpdateStatus` entrega
 *    automaticamente o "pior status entre os filhos" (PRD §15).
 *
 * Decomposição é limitada a 2 níveis, então todo filho é folha · uma passada basta.
 * Um KR sem filhos ativos fica intocado (volta a ser KR independente se perder os filhos).
 */
function recomputeParents(krs: KeyResult[]): KeyResult[] {
  const childrenByParent = new Map<string, KeyResult[]>();
  for (const kr of krs) {
    // Conta todo filho que NÃO foi excluído · ativo e encerrado (active:false) ambos
    // seguem no consolidado (encerrar preserva o resultado); só o excluído (soft-delete)
    // fica de fora. Mesma regra do nível raiz (progress.ts · calculateOKRProgress).
    if (!kr.deleted && kr.parentKrId) {
      const arr = childrenByParent.get(kr.parentKrId);
      if (arr) arr.push(kr);
      else childrenByParent.set(kr.parentKrId, [kr]);
    }
  }
  if (childrenByParent.size === 0) return krs;
  return krs.map(kr => {
    const children = childrenByParent.get(kr.id);
    if (!children) return kr;
    // Progresso ponderado dos filhos → fração consolidada do pai. Peso = tamanho da meta
    // do filho (|meta − inicial|). Cada filho contribui LIMITADO a 100% (mesma regra da
    // média de OKR · krProgressCapped): o superávit aparece no número do FILHO e o badge
    // propaga pelo krTreeHasSurplus, mas NÃO contamina o consolidado do pai. Se todos os
    // filhos têm meta nula (peso 0), cai na média simples para não dividir por zero.
    const weights = children.map(c => Math.abs(c.targetValue - c.initialValue));
    const totalWeight = weights.reduce((acc, w) => acc + w, 0);
    const cappedFractions = children.map(c => Math.min(1, krProgressFraction(c)));
    const fraction =
      totalWeight === 0
        ? cappedFractions.reduce((acc, f) => acc + f, 0) / children.length
        : cappedFractions.reduce((acc, f, i) => acc + f * weights[i], 0) / totalWeight;
    // Reprojeta a fração no eixo inicial→meta do pai (respeita aumento vs redução).
    // Arredonda a 6 casas pra remover ruído de ponto flutuante (ex.: 3400.0000000000005
    // → 3400) sem perder decimais legítimos (moeda, frações reais).
    const rawCurrentValue =
      kr.type === 'growth'
        ? kr.initialValue + fraction * (kr.targetValue - kr.initialValue)
        : kr.initialValue - fraction * (kr.initialValue - kr.targetValue);
    const currentValue = Math.round(rawCurrentValue * 1e6) / 1e6;
    const anyNever = children.some(c => !c.lastCheckinDate);
    const lastCheckinDate = anyNever
      ? undefined
      : children.reduce<string | undefined>(
          (worst, c) => (!worst || c.lastCheckinDate! < worst ? c.lastCheckinDate : worst),
          undefined,
        );
    if (kr.currentValue === currentValue && kr.lastCheckinDate === lastCheckinDate) return kr;
    return { ...kr, currentValue, lastCheckinDate };
  });
}

/**
 * Estado do protótipo · vive FORA do componente pra sobreviver ao desmonte.
 *
 * Até 25/10/2026 este provider envolvia o `<App />` em `main.tsx` e nunca desmontava.
 * Ele desceu pra dentro do `OkrsModule` (revisão de DS do Bruno · estado de um módulo
 * não monta no app inteiro) e passou a montar e desmontar junto com a rota
 * `/goals/okrs` · sem este cache, ir pro Início e voltar apagaria todo OKR, KR e
 * check-in criados na sessão. Escopo de sessão, igual a antes: reseta no refresh e
 * não vai pro localStorage.
 *
 * Escrever no cache DURANTE o render é o mesmo padrão latest-ref já usado aqui
 * (`cyclesRef.current = cycles`) · idempotente, não dispara re-render e sobrevive ao
 * render duplo do StrictMode. Os `useState` continuam literais de propósito: com um
 * hook próprio o `react-hooks/exhaustive-deps` deixa de reconhecer os setters como
 * estáveis e acusa 37 deps faltando.
 */
const sessionState: Record<string, unknown> = {};

/** Valor guardado da sessão, ou o inicial na primeira montagem. */
function restore<T>(key: string, initial: () => T): T {
  return key in sessionState ? (sessionState[key] as T) : initial();
}

export function MetasProvider({ children }: { children: ReactNode }) {
  const [cycles, setCycles] = useState<Cycle[]>(() => restore('cycles', () => mockCycles));
  const [okrs, setOkrs] = useState<OKR[]>(() => restore('okrs', () => mockOKRs));
  const [krs, setKrs] = useState<KeyResult[]>(() => restore('krs', () => recomputeParents(mockKRs)));
  const [checkIns, setCheckIns] = useState<CheckIn[]>(() => restore('checkIns', () => mockCheckIns));
  // Configurações de notificação de check-in (Admin · Configurações) · a tela de
  // settings commita aqui no Salvar; o detalhe do KR lê pra montar o tooltip.
  // Config global · papéis autorizados a editar KR (Admin · Configurações). Default
  // todos · o Admin restringe removendo papéis no MultiSelect de Configurações.
  /**
   * Configurações em DOIS níveis: o padrão da conta e o override por unidade.
   *
   * Quem lê recebe o valor JÁ RESOLVIDO para a unidade de quem está olhando · é por
   * isso que os nomes expostos (`notificationSettings`, `krEditRoles`, ...) continuam
   * os mesmos e nenhum consumidor precisou mudar. Só a aba de Configurações sabe que
   * existem dois níveis, porque é ela que escolhe em qual escrever.
   */
  const [accountSettings, setAccountSettings] = useState<UnitSettings>(() => restore('accountSettings', () => DEFAULT_UNIT_SETTINGS));
  const [unitOverrides, setUnitOverrides] = useState<UnitSettingsOverrides>(() => restore('unitOverrides', () => ({})));
  /* Delegação de configuração ao Administrador comum · vive SÓ no nível da conta e
     nunca em `UnitSettings`. Se fosse overridável por unidade, o Admin comum poderia
     se religar sozinho e a chave deixaria de ser uma chave. Nasce LIGADA porque é
     assim que o perfil foi introduzido · desligar é o ato deliberado. */
  const [unitAdminCanConfigure, setUnitAdminCanConfigure] = useState(() => restore('unitAdminCanConfigure', () => true));

  const { currentProfile } = useProfile();
  /* Unidade de quem ESTÁ OLHANDO · o Admin da conta não tem uma, e por isso lê o
     padrão. Resolver pelo leitor (e não pela unidade do KR) mantém uma regra só:
     a tela inteira fala do mesmo conjunto de configurações.

     ⚠️ Lê `currentProfile` DIRETO, sem `resolveViewProfile`: aquela função pede o
     `leaderView`, cujo provider é FILHO deste · chamar o hook dele aqui quebra a
     árvore de contexto. E não faz falta, porque a sub-escolha de líder não muda nada
     para o perfil de unidade. */
  const viewerUnit = useMemo(() => {
    if (currentProfile !== 'admin-unit') return null;
    return collaboratorUnit(personaForViewProfile('admin-unit')) ?? null;
  }, [currentProfile]);

  const effectiveSettings = useMemo(
    () => resolveUnitSettings(accountSettings, unitOverrides, viewerUnit),
    [accountSettings, unitOverrides, viewerUnit],
  );

  /** Grava no nível certo · unidade quando há leitor de unidade, conta quando não há. */
  const patchSettings = useCallback(
    (patch: Partial<UnitSettings>) => {
      if (viewerUnit) {
        setUnitOverrides(prev => ({ ...prev, [viewerUnit]: { ...prev[viewerUnit], ...patch } }));
      } else {
        setAccountSettings(prev => ({ ...prev, ...patch }));
      }
    },
    [viewerUnit],
  );

  const krEditRoles = effectiveSettings.krEditRoles;
  const setKrEditRoles = useCallback(
    (roles: KrEditRole[]) => patchSettings({ krEditRoles: roles }),
    [patchSettings],
  );
  const notificationSettings = effectiveSettings.notifications;
  const updateNotificationSettings = useCallback(
    (patch: Partial<NotificationSettings>) =>
      patchSettings({ notifications: { ...effectiveSettings.notifications, ...patch } }),
    [patchSettings, effectiveSettings.notifications],
  );
  const confidenceSettings = effectiveSettings.confidence;
  const updateConfidenceSettings = useCallback(
    (patch: Partial<ConfidenceSettings>) =>
      patchSettings({ confidence: { ...effectiveSettings.confidence, ...patch } }),
    [patchSettings, effectiveSettings.confidence],
  );
  /* Visibilidade do card de KRs organizacionais para o Colaborador · nasce LIGADO
     porque hoje o card já é visível pra todo mundo: virar default o oposto tiraria
     silenciosamente uma informação que o time já enxerga. Efeito imediato (sem
     Salvar), como as outras configs de exibição. */
  const orgStatusVisibleToCollaborator = effectiveSettings.orgStatusVisible;
  const setOrgStatusVisibleToCollaborator = useCallback(
    (visible: boolean) => patchSettings({ orgStatusVisible: visible }),
    [patchSettings],
  );
  /* De quando a quando vai a semana no burn-up · nasce domingo a sábado com o fim de
     semana contando, que é o calendário que a empresa lê. Antes a semana era um bloco
     fixo de 7 dias a partir do início do ciclo, então um ciclo que abria numa quarta
     produzia "semanas" de quarta a terça. Efeito imediato (sem Salvar), como as outras
     configs de exibição. */
  const [weekConfig, setWeekConfig] = useState<WeekConfig>(() => restore('weekConfig', () => DEFAULT_WEEK_CONFIG));
  /* Comentários de análise já lidos · chave `${persona}::${commentId}` (leitura é
     por pessoa). Marcado ao expandir o check-in · in-memory no protótipo. */
  const [readCommentEntries, setReadCommentEntries] = useState<Set<string>>(() => restore('readCommentEntries', () => new Set<string>()));
  /* Check-ins já abertos (expandidos) por persona · chave `${persona}::${checkInId}`.
     Sinaliza ao gestor/Admin, no consolidado, o que ainda falta revisar. In-memory. */
  const [seenCheckinEntries, setSeenCheckinEntries] = useState<Set<string>>(() => restore('seenCheckinEntries', () => new Set<string>()));
  const [activeCycleId, setActiveCycleId] = useState<string>(() => restore('activeCycleId', () => mockCycles[0]?.id ?? ''));
  /* Ciclos escondidos só do dropdown de seleção · NÃO afeta os dados nem o relatório. */
  const [hiddenDropdownCycleIds, setHiddenDropdownCycleIds] = useState<Set<string>>(() => restore('hiddenDropdownCycleIds', () => new Set<string>()));
  /* Ciclos excluídos (soft-delete) · somem do dropdown E dos cálculos, mas permanecem
     no estado · espelha o "fica no banco pro histórico" (versionamento real é HU). */
  const [deletedCycleIds, setDeletedCycleIds] = useState<Set<string>>(() => restore('deletedCycleIds', () => new Set<string>()));
  /* OKRs excluídos (soft-delete) · somem de toda a interface e dos cálculos, mas
     permanecem no estado · recuperáveis no backend (card OKR V2 · CRUD de OKR). */
  const [deletedOkrIds, setDeletedOkrIds] = useState<Set<string>>(() => restore('deletedOkrIds', () => new Set<string>()));
  /* Data simulada · controla ativação por data (standby → ativo · Cen. 18) e
     auto-encerramento de sobreposição (Cen. 19). Reseta no refresh, como todo o estado. */
  const [simulatedToday, setSimulatedToday] = useState<string>(() => restore('simulatedToday', () => new Date().toISOString()));

  const advanceSimulatedDays = useCallback((days: number) => {
    setSimulatedToday(prev => new Date(new Date(prev).getTime() + days * DAY_MS).toISOString());
  }, []);

  const resetSimulatedToday = useCallback(() => {
    setSimulatedToday(new Date().toISOString());
  }, []);

  /* Log de auditoria de ciclo (card · DoD "criar/editar/excluir/copiar/encerrar
     registrados em log") · mais recente primeiro. In-memory · reseta no refresh. */
  const [cycleAuditLog, setCycleAuditLog] = useState<CycleAuditEntry[]>(() => restore('cycleAuditLog', () => []));

  /* Espelha tudo no cache de sessão · ver a nota do `sessionState` no topo. Um bloco
     só, logo abaixo das declarações, pra a lista de estados preservados caber numa
     olhada: estado novo que precise sobreviver ao desmonte entra aqui também.

     Em efeito e não em render porque escrever num objeto de módulo durante o render é
     impuro (e a regra `react-hooks/immutability` acusa). Sem array de deps de propósito:
     o que se quer é "depois de todo commit, fotografa o estado" · listar as 16 deps
     diria a mesma coisa com mais ruído e um convite a esquecer uma. O efeito só copia
     referências, não aloca nada. */
  useEffect(() => {
    sessionState.cycles = cycles;
    sessionState.okrs = okrs;
    sessionState.krs = krs;
    sessionState.checkIns = checkIns;
    sessionState.accountSettings = accountSettings;
    sessionState.unitOverrides = unitOverrides;
    sessionState.unitAdminCanConfigure = unitAdminCanConfigure;
    sessionState.weekConfig = weekConfig;
    sessionState.readCommentEntries = readCommentEntries;
    sessionState.seenCheckinEntries = seenCheckinEntries;
    sessionState.activeCycleId = activeCycleId;
    sessionState.hiddenDropdownCycleIds = hiddenDropdownCycleIds;
    sessionState.deletedCycleIds = deletedCycleIds;
    sessionState.deletedOkrIds = deletedOkrIds;
    sessionState.simulatedToday = simulatedToday;
    sessionState.cycleAuditLog = cycleAuditLog;
  });

  /* Refs "último valor" pra registrar auditoria sem inflar as deps das mutações: o
     nome do ciclo (lookup por id) e a data simulada (timestamp do evento). Atualizar
     `.current` em render é o padrão de latest-ref · não dispara re-render. */
  const cyclesRef = useRef(cycles);
  // eslint-disable-next-line react-hooks/refs -- latest-ref intencional: atualização síncrona, lida só em callbacks/handlers (auditoria), nunca em render.
  cyclesRef.current = cycles;
  const simNowRef = useRef(simulatedToday);
  // eslint-disable-next-line react-hooks/refs -- latest-ref intencional: atualização síncrona, lida só em callbacks/handlers (auditoria), nunca em render.
  simNowRef.current = simulatedToday;

  const cycleName = useCallback(
    (id: string) => cyclesRef.current.find(c => c.id === id)?.name ?? '',
    [],
  );

  const recordCycleAudit = useCallback(
    (action: CycleAuditAction, cycleId: string, name: string, detail?: string) => {
      setCycleAuditLog(prev => [
        {
          id: genId('audit'),
          at: simNowRef.current,
          actor: 'Administrador',
          action,
          cycleId,
          cycleName: name,
          detail,
        },
        ...prev,
      ]);
    },
    [],
  );

  /* Ciclos com status EFETIVO (standby/active/closed) derivado da data simulada · o
     status armazenado é só active/closed (encerramento manual). Tudo que consome ciclos
     recebe esta versão, então standby e auto-encerramento aparecem na UI inteira. */
  const effectiveCycles = useMemo(
    () => withEffectiveStatus(cycles, simulatedToday),
    [cycles, simulatedToday],
  );

  const activeCycle = useMemo(
    () => effectiveCycles.find(c => c.id === activeCycleId) ?? null,
    [effectiveCycles, activeCycleId],
  );

  /* Insere o ciclo no estado SEM registrar auditoria · base de addCycle e copyCycle,
     que registram a ação correta ('create' vs 'copy'). */
  const insertCycle = useCallback((data: Omit<Cycle, 'id' | 'createdAt'>) => {
    const newId = genId('cycle');
    const next: Cycle = { ...data, id: newId, createdAt: new Date().toISOString() };
    setCycles(prev => [...prev, next]);
    setActiveCycleId(newId);
    return newId;
  }, []);

  const addCycle = useCallback(
    (data: Omit<Cycle, 'id' | 'createdAt'>) => {
      const newId = insertCycle(data);
      recordCycleAudit('create', newId, data.name);
      return newId;
    },
    [insertCycle, recordCycleAudit],
  );

  /**
   * Edição gera nova VERSÃO (card · Cen. 7 / DoD): antes de aplicar o patch, empilha o
   * estado PRÉVIO do ciclo em `versions` e registra a ação no log de auditoria. No
   * backend isso é uma tabela de versões; aqui o histórico vive no próprio ciclo.
   */
  const updateCycle = useCallback(
    (id: string, data: Partial<Omit<Cycle, 'id' | 'createdAt'>>) => {
      setCycles(prev =>
        prev.map(c => {
          if (c.id !== id) return c;
          const snapshot: CycleVersion = {
            versionNumber: (c.versions?.length ?? 0) + 1,
            name: c.name,
            description: c.description,
            startDate: c.startDate,
            endDate: c.endDate,
            editedAt: simNowRef.current,
            editedBy: 'Administrador',
          };
          return { ...c, ...data, versions: [...(c.versions ?? []), snapshot] };
        }),
      );
      recordCycleAudit('edit', id, data.name ?? cycleName(id));
    },
    [recordCycleAudit, cycleName],
  );

  const closeCycle = useCallback(
    (id: string) => {
      setCycles(prev => prev.map(c => (c.id === id ? { ...c, status: 'closed' } : c)));
      recordCycleAudit('close', id, cycleName(id));
    },
    [recordCycleAudit, cycleName],
  );

  const reopenCycle = useCallback(
    (id: string) => {
      setCycles(prev => prev.map(c => (c.id === id ? { ...c, status: 'active' } : c)));
      recordCycleAudit('reopen', id, cycleName(id));
    },
    [recordCycleAudit, cycleName],
  );

  /**
   * Soft-delete · marca o ciclo como excluído. Ele some do dropdown e dos cálculos,
   * mas continua em `cycles` (espelha "fica no banco pro histórico" · versionamento
   * real é regra de HU). Ciclo ativo NÃO pode ser excluído · o guard de UI (modal)
   * já bloqueia, mas reforçamos aqui. Se o ciclo excluído for o selecionado, reaponta
   * a seleção pro ciclo não-excluído mais recente.
   */
  const deleteCycle = useCallback(
    (id: string) => {
      const target = effectiveCycles.find(c => c.id === id);
      if (!target || target.status === 'active') return;
      setDeletedCycleIds(prev => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      setActiveCycleId(prevActive => {
        if (prevActive !== id) return prevActive;
        const fallback = [...cycles]
          .filter(c => c.id !== id && !deletedCycleIds.has(c.id))
          .sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
        return fallback?.id ?? '';
      });
      recordCycleAudit('delete', id, target.name);
    },
    [effectiveCycles, cycles, deletedCycleIds, recordCycleAudit],
  );

  /**
   * Esconde um ciclo APENAS do dropdown de seleção · não exclui nada. O ciclo
   * continua nos dados (`cycles`) e no Relatório Completo do Ciclo.
   */
  const hideCycleFromDropdown = useCallback((id: string) => {
    setHiddenDropdownCycleIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  /** Reverte o "remover do dropdown" · o ciclo volta a aparecer no seletor. */
  const restoreCycleToDropdown = useCallback((id: string) => {
    setHiddenDropdownCycleIds(prev => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const addOKR = useCallback((data: Omit<OKR, 'id' | 'createdAt' | 'active'>): string => {
    if (data.ownerType === 'team' && !data.parentOkrId) {
      throw new Error('OKR de time exige parentOkrId · regra de negócio do produto.');
    }
    const newId = genId('okr');
    const next: OKR = {
      ...data,
      id: newId,
      active: true,
      createdAt: new Date().toISOString(),
    };
    setOkrs(prev => [...prev, next]);
    return newId;
  }, []);

  const updateOKR = useCallback(
    (id: string, data: Partial<Omit<OKR, 'id' | 'createdAt'>>) => {
      setOkrs(prev =>
        prev.map(o => {
          if (o.id !== id) return o;
          const merged = { ...o, ...data };
          if (merged.ownerType === 'team' && !merged.parentOkrId) {
            throw new Error('OKR de time exige parentOkrId · regra de negócio do produto.');
          }
          return merged;
        }),
      );
    },
    [],
  );

  /**
   * Soft-delete em CASCATA (card OKR V2 · CRUD de OKR). Exclui o OKR e tudo ligado a
   * ele: os OKRs de Time descendentes (qualquer profundidade via parentOkrId). Os KRs
   * não são removidos do estado · ficam ocultos porque seus OKRs saem dos cálculos
   * (todo consumidor filtra `deletedOkrIds`). O registro permanece recuperável no
   * backend (sem perda física imediata · versionamento real é HU).
   */
  const deleteOKR = useCallback(
    (id: string) => {
      setDeletedOkrIds(prev => {
        const next = new Set(prev);
        const stack = [id];
        while (stack.length > 0) {
          const cur = stack.pop()!;
          if (next.has(cur)) continue;
          next.add(cur);
          for (const o of okrs) {
            if (o.parentOkrId === cur && !next.has(o.id)) stack.push(o.id);
          }
        }
        return next;
      });
    },
    [okrs],
  );

  /**
   * Restaura um OKR soft-deletado (e a cascata de descendentes que saíram junto):
   * remove do `deletedOkrIds`. Simétrico ao deleteOKR · o OKR volta a aparecer e a
   * contar. Espelha o "Restaurar" do KR (reopenKR limpa `deleted`).
   */
  const restoreOKR = useCallback(
    (id: string) => {
      setDeletedOkrIds(prev => {
        const next = new Set(prev);
        const stack = [id];
        while (stack.length > 0) {
          const cur = stack.pop()!;
          if (!next.has(cur)) continue;
          next.delete(cur);
          for (const o of okrs) {
            if (o.parentOkrId === cur && next.has(o.id)) stack.push(o.id);
          }
        }
        return next;
      });
    },
    [okrs],
  );

  /** Coleta o OKR + todos os OKRs de Time descendentes (qualquer profundidade). */
  const collectOkrSubtree = useCallback(
    (id: string): Set<string> => {
      const ids = new Set([id]);
      const stack = [id];
      while (stack.length > 0) {
        const cur = stack.pop()!;
        for (const o of okrs) {
          if (o.parentOkrId === cur && !ids.has(o.id)) {
            ids.add(o.id);
            stack.push(o.id);
          }
        }
      }
      return ids;
    },
    [okrs],
  );

  /**
   * Encerramento em CASCATA (card OKR V2 · CRUD de OKR). Encerra o OKR, os OKRs de Time
   * descendentes E todos os KRs (e KRs filho) vinculados a eles · tudo vira `active:false`.
   * Reabrir o OKR raiz desfaz a cascata inteira (`reopenOKR`).
   */
  const deactivateOKR = useCallback(
    (id: string) => {
      const subtree = collectOkrSubtree(id);
      setOkrs(prev => prev.map(o => (subtree.has(o.id) ? { ...o, active: false } : o)));
      setKrs(prev =>
        recomputeParents(prev.map(kr => (subtree.has(kr.okrId) ? { ...kr, active: false } : kr))),
      );
    },
    [collectOkrSubtree],
  );

  /**
   * Reabertura em CASCATA · reabre o OKR, os OKRs de Time descendentes e todos os KRs
   * (e KRs filho) vinculados a eles · tudo volta a `active:true` (card OKR V2 · CRUD).
   */
  const reopenOKR = useCallback(
    (id: string) => {
      const subtree = collectOkrSubtree(id);
      setOkrs(prev => prev.map(o => (subtree.has(o.id) ? { ...o, active: true } : o)));
      setKrs(prev =>
        recomputeParents(prev.map(kr => (subtree.has(kr.okrId) ? { ...kr, active: true } : kr))),
      );
    },
    [collectOkrSubtree],
  );

  const addKR = useCallback(
    (data: Omit<KeyResult, 'id' | 'createdAt' | 'active' | 'currentValue'>): string => {
      const newId = genId('kr');
      const next: KeyResult = {
        ...data,
        id: newId,
        currentValue: data.initialValue,
        active: true,
        createdAt: new Date().toISOString(),
      };
      setKrs(prev => recomputeParents([...prev, next]));
      return newId;
    },
    [],
  );

  const updateKR = useCallback(
    (id: string, data: Partial<Omit<KeyResult, 'id' | 'createdAt'>>) => {
      setKrs(prev => recomputeParents(prev.map(kr => (kr.id === id ? { ...kr, ...data } : kr))));
    },
    [],
  );

  /* Nível de confiança do KR · nenhuma das três operações mexe em valor/meta, então
     todas dispensam o recomputeParents (a consolidação do pai olha só progresso).
     O log é mantido com o MAIS RECENTE PRIMEIRO. */

  /** Declaração nova · empilha no topo. Cada uma é uma mudança de status registrada. */
  const addKrConfidence = useCallback(
    (krId: string, input: { level: ConfidenceLevel; justification?: string; by: string }) => {
      const justification = input.justification?.trim();
      setKrs(prev =>
        prev.map(kr =>
          kr.id === krId
            ? {
                ...kr,
                confidenceLog: [
                  {
                    id: genId('conf'),
                    level: input.level,
                    justification: justification === '' ? undefined : justification,
                    declaredAt: simNowRef.current,
                    declaredBy: input.by,
                  },
                  ...(kr.confidenceLog ?? []),
                ],
              }
            : kr,
        ),
      );
    },
    [],
  );

  /** Correção de uma entrada existente · marca `editedAt`, não empilha. */
  const updateKrConfidence = useCallback(
    (
      krId: string,
      entryId: string,
      patch: { level?: ConfidenceLevel; justification?: string },
    ) => {
      const justification = patch.justification?.trim();
      setKrs(prev =>
        prev.map(kr =>
          kr.id === krId
            ? {
                ...kr,
                confidenceLog: (kr.confidenceLog ?? []).map(entry =>
                  entry.id === entryId
                    ? {
                        ...entry,
                        level: patch.level ?? entry.level,
                        justification:
                          patch.justification === undefined
                            ? entry.justification
                            : justification === ''
                              ? undefined
                              : justification,
                        editedAt: simNowRef.current,
                      }
                    : entry,
                ),
              }
            : kr,
        ),
      );
    },
    [],
  );

  const deleteKrConfidence = useCallback((krId: string, entryId: string) => {
    setKrs(prev =>
      prev.map(kr => {
        if (kr.id !== krId) return kr;
        const remaining = (kr.confidenceLog ?? []).filter(entry => entry.id !== entryId);
        if (remaining.length > 0) return { ...kr, confidenceLog: remaining };
        // Log vazio vira ausência de chave · "declarou e apagou tudo" tem que ser
        // indistinguível de "nunca declarou" pros consumidores.
        const next = { ...kr };
        delete next.confidenceLog;
        return next;
      }),
    );
  }, []);

  const deleteKR = useCallback((id: string) => {
    setKrs(prev => recomputeParents(prev.filter(kr => kr.id !== id && kr.parentKrId !== id)));
    setCheckIns(prev => prev.filter(ci => ci.krId !== id));
  }, []);

  /** Coleta o id + todos os descendentes (qualquer profundidade via parentKrId). */
  const collectKrSubtree = useCallback(
    (id: string) => {
      const ids = new Set([id]);
      const stack = [id];
      while (stack.length > 0) {
        const cur = stack.pop()!;
        for (const kr of krs) {
          if (kr.parentKrId === cur && !ids.has(kr.id)) {
            ids.add(kr.id);
            stack.push(kr.id);
          }
        }
      }
      return ids;
    },
    [krs],
  );

  /**
   * Reabre/restaura um KR · `active:true` e limpa `deleted`, em cascata pros KRs
   * filho (qualquer profundidade via parentKrId). Serve tanto pra reabrir um
   * encerrado quanto pra restaurar um excluído (soft-delete) · o KR volta limpo.
   */
  const reopenKR = useCallback(
    (id: string) => {
      const ids = collectKrSubtree(id);
      setKrs(prev =>
        recomputeParents(
          prev.map(kr => (ids.has(kr.id) ? { ...kr, active: true, deleted: false } : kr)),
        ),
      );
    },
    [collectKrSubtree],
  );

  /**
   * Encerra um KR · `active:false`, em cascata pros KRs filho (qualquer profundidade).
   * Encerrar a origem encerra a decomposição junto · simétrico ao reopenKR.
   */
  const closeKR = useCallback(
    (id: string) => {
      const ids = collectKrSubtree(id);
      setKrs(prev => recomputeParents(prev.map(kr => (ids.has(kr.id) ? { ...kr, active: false } : kr))));
    },
    [collectKrSubtree],
  );

  const addCheckIn = useCallback((data: Omit<CheckIn, 'id' | 'createdAt'>): string => {
    const newId = genId('ci');
    const createdAt = new Date().toISOString();
    setCheckIns(prev => [...prev, { ...data, id: newId, createdAt }]);
    setKrs(prev =>
      recomputeParents(
        prev.map(kr =>
          kr.id === data.krId
            ? { ...kr, currentValue: data.value, lastCheckinDate: createdAt }
            : kr,
        ),
      ),
    );
    return newId;
  }, []);

  const updateCheckInComment = useCallback((id: string, comment: string) => {
    const trimmed = comment.trim();
    setCheckIns(prev =>
      prev.map(ci =>
        ci.id === id
          ? { ...ci, comment: trimmed || undefined, commentEditedAt: new Date().toISOString() }
          : ci,
      ),
    );
  }, []);

  const updateCheckInValue = useCallback(
    (checkInId: string, krId: string, value: number, isLatest: boolean) => {
      const editedAt = new Date().toISOString();
      setCheckIns(prev => {
        const target = prev.find(ci => ci.id === checkInId);
        if (!target) return prev;
        // O `previousValue` de um check-in é a base = valor do check-in anterior. Ao
        // editar este valor, o PRÓXIMO check-in do mesmo KR (por data) tem sua base
        // atualizada, mantendo a cadeia `anterior → novo` consistente. Os demais valores
        // (absolutos, informados pelo usuário) não mudam.
        const targetTime = new Date(target.createdAt).getTime();
        const nextCheckIn = prev
          .filter(ci => ci.krId === krId && new Date(ci.createdAt).getTime() > targetTime)
          .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())[0];
        return prev.map(ci => {
          if (ci.id === checkInId) return { ...ci, value, valueEditedAt: editedAt };
          if (nextCheckIn && ci.id === nextCheckIn.id) return { ...ci, previousValue: value };
          return ci;
        });
      });
      // O valor atual do KR reflete o último check-in · só ele recalcula o currentValue
      // (e propaga pro consolidado da origem via recomputeParents). Editar um check-in
      // anterior corrige o registro e a base do seguinte, mas não o valor vigente do KR.
      if (isLatest) {
        setKrs(prev =>
          recomputeParents(prev.map(kr => (kr.id === krId ? { ...kr, currentValue: value } : kr))),
        );
      }
    },
    [],
  );

  const addCheckInManagerComment = useCallback(
    (checkInId: string, comment: { author: string; text: string }) => {
      const text = comment.text.trim();
      if (!text) return;
      const newComment: CheckInManagerComment = {
        id: genId('cic'),
        author: comment.author,
        text,
        createdAt: new Date().toISOString(),
      };
      setCheckIns(prev =>
        prev.map(ci =>
          ci.id === checkInId
            ? { ...ci, managerComments: [...(ci.managerComments ?? []), newComment] }
            : ci,
        ),
      );
    },
    [],
  );

  const updateCheckInManagerComment = useCallback(
    (checkInId: string, commentId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setCheckIns(prev =>
        prev.map(ci =>
          ci.id === checkInId
            ? {
                ...ci,
                managerComments: (ci.managerComments ?? []).map(c =>
                  c.id === commentId
                    ? { ...c, text: trimmed, editedAt: new Date().toISOString() }
                    : c,
                ),
              }
            : ci,
        ),
      );
    },
    [],
  );

  const deleteCheckInManagerComment = useCallback(
    (checkInId: string, commentId: string) => {
      setCheckIns(prev =>
        prev.map(ci =>
          ci.id === checkInId
            ? {
                ...ci,
                managerComments: (ci.managerComments ?? []).filter(c => c.id !== commentId),
              }
            : ci,
        ),
      );
    },
    [],
  );

  const isCommentRead = useCallback(
    (persona: string, commentId: string) => readCommentEntries.has(`${persona}::${commentId}`),
    [readCommentEntries],
  );

  const markCheckInCommentsRead = useCallback((persona: string, commentIds: string[]) => {
    if (commentIds.length === 0) return;
    setReadCommentEntries(prev => {
      let changed = false;
      const next = new Set(prev);
      for (const id of commentIds) {
        const key = `${persona}::${id}`;
        if (!next.has(key)) {
          next.add(key);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  const isCheckinSeen = useCallback(
    (persona: string, checkInId: string) => seenCheckinEntries.has(`${persona}::${checkInId}`),
    [seenCheckinEntries],
  );

  const markCheckinSeen = useCallback((persona: string, checkInId: string) => {
    setSeenCheckinEntries(prev => {
      const key = `${persona}::${checkInId}`;
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }, []);

  const addCheckInAttachment = useCallback(
    (checkInId: string, newAttachments: CheckInAttachment[]) => {
      if (newAttachments.length === 0) return;
      setCheckIns(prev =>
        prev.map(ci =>
          ci.id === checkInId
            ? { ...ci, attachments: [...(ci.attachments ?? []), ...newAttachments] }
            : ci,
        ),
      );
    },
    [],
  );

  const deleteCheckInAttachment = useCallback(
    (checkInId: string, attachmentId: string) => {
      setCheckIns(prev =>
        prev.map(ci =>
          ci.id === checkInId
            ? { ...ci, attachments: (ci.attachments ?? []).filter(a => a.id !== attachmentId) }
            : ci,
        ),
      );
    },
    [],
  );

  const setCheckInResultRejected = useCallback(
    (checkInId: string, rejected: boolean, by: string) => {
      setCheckIns(prev =>
        prev.map(ci =>
          ci.id === checkInId
            ? rejected
              ? {
                  ...ci,
                  resultRejected: true,
                  resultRejectedBy: by,
                  resultRejectedAt: new Date().toISOString(),
                }
              : {
                  ...ci,
                  resultRejected: false,
                  resultRejectedBy: undefined,
                  resultRejectedAt: undefined,
                }
            : ci,
        ),
      );
    },
    [],
  );

  /**
   * Clona um ciclo · cria o novo ciclo (data do form) e copia os OKRs/KRs ativos
   * de origem com responsáveis e metas (targets) preservados, mas atingimento
   * zerado (currentValue volta ao initialValue via addKR · sem check-ins).
   * Remapeia parentOkrId/parentKrId pros novos ids (pais antes dos filhos).
   */
  const copyCycle = useCallback(
    (sourceCycleId: string, data: Omit<Cycle, 'id' | 'createdAt'>): string => {
      const sourceName = cycleName(sourceCycleId);
      const newCycleId = insertCycle(data);

      const sourceOkrs = okrs.filter(o => o.cycleId === sourceCycleId && o.active);
      const sourceOkrIds = new Set(sourceOkrs.map(o => o.id));
      const okrIdMap = new Map<string, string>();
      const pendingOkrs = [...sourceOkrs];
      let okrGuard = pendingOkrs.length * pendingOkrs.length + 1;
      while (pendingOkrs.length > 0 && okrGuard-- > 0) {
        const okr = pendingOkrs.shift()!;
        const needsParent = okr.parentOkrId != null && sourceOkrIds.has(okr.parentOkrId);
        if (needsParent && !okrIdMap.has(okr.parentOkrId!)) {
          pendingOkrs.push(okr); // pai ainda não clonado · tenta de novo depois
          continue;
        }
        const newId = addOKR({
          cycleId: newCycleId,
          title: okr.title,
          description: okr.description,
          owner: okr.owner,
          ownerType: okr.ownerType,
          responsible: okr.responsible,
          sector: okr.sector,
          parentOkrId: okr.parentOkrId ? okrIdMap.get(okr.parentOkrId) : undefined,
        });
        okrIdMap.set(okr.id, newId);
      }

      const sourceKrs = krs.filter(kr => sourceOkrIds.has(kr.okrId) && kr.active);
      const sourceKrIds = new Set(sourceKrs.map(k => k.id));
      const krIdMap = new Map<string, string>();
      const pendingKrs = [...sourceKrs];
      let krGuard = pendingKrs.length * pendingKrs.length + 1;
      while (pendingKrs.length > 0 && krGuard-- > 0) {
        const kr = pendingKrs.shift()!;
        const newOkrId = okrIdMap.get(kr.okrId);
        if (!newOkrId) continue;
        const needsParent = kr.parentKrId != null && sourceKrIds.has(kr.parentKrId);
        if (needsParent && !krIdMap.has(kr.parentKrId!)) {
          pendingKrs.push(kr);
          continue;
        }
        const newId = addKR({
          okrId: newOkrId,
          title: kr.title,
          responsible: kr.responsible,
          targetValue: kr.targetValue,
          initialValue: kr.initialValue,
          type: kr.type,
          unit: kr.unit,
          sector: kr.sector,
          parentKrId: kr.parentKrId ? krIdMap.get(kr.parentKrId) : undefined,
          restricted: kr.restricted,
          editLocked: kr.editLocked,
          createdBy: kr.createdBy,
        });
        // Atingimento zerado (0%) conforme a fórmula de progresso:
        //  - growth · progresso = current/target → current = 0.
        //  - reduction · progresso = (initial-current)/(initial-target) → current = initial
        //    (já é o default do addKR, não precisa ajustar).
        if (kr.type === 'growth') updateKR(newId, { currentValue: 0 });
        krIdMap.set(kr.id, newId);
      }

      recordCycleAudit(
        'copy',
        newCycleId,
        data.name,
        sourceName ? `Copiado de ${sourceName}` : undefined,
      );
      return newCycleId;
    },
    [okrs, krs, insertCycle, addOKR, addKR, updateKR, recordCycleAudit, cycleName],
  );

  const value = useMemo(
    () => ({
      cycles: effectiveCycles,
      okrs,
      krs,
      checkIns,
      activeCycle,
      setActiveCycleId,
      addCycle,
      copyCycle,
      updateCycle,
      closeCycle,
      reopenCycle,
      deleteCycle,
      deletedCycleIds,
      hiddenDropdownCycleIds,
      hideCycleFromDropdown,
      restoreCycleToDropdown,
      simulatedToday,
      setSimulatedToday,
      advanceSimulatedDays,
      resetSimulatedToday,
      cycleAuditLog,
      addOKR,
      updateOKR,
      deleteOKR,
      restoreOKR,
      deactivateOKR,
      reopenOKR,
      deletedOkrIds,
      addKR,
      updateKR,
      deleteKR,
      reopenKR,
      closeKR,
      notificationSettings,
      updateNotificationSettings,
      krEditRoles,
      setKrEditRoles,
      confidenceSettings,
      updateConfidenceSettings,
      orgStatusVisibleToCollaborator,
      setOrgStatusVisibleToCollaborator,
      weekConfig,
      setWeekConfig,
      viewerUnit,
      unitAdminCanConfigure,
      setUnitAdminCanConfigure,
      addKrConfidence,
      updateKrConfidence,
      deleteKrConfidence,
      addCheckIn,
      updateCheckInComment,
      updateCheckInValue,
      addCheckInManagerComment,
      updateCheckInManagerComment,
      deleteCheckInManagerComment,
      addCheckInAttachment,
      deleteCheckInAttachment,
      setCheckInResultRejected,
      isCommentRead,
      markCheckInCommentsRead,
      isCheckinSeen,
      markCheckinSeen,
    }),
    [
      effectiveCycles,
      okrs,
      krs,
      checkIns,
      activeCycle,
      addCycle,
      copyCycle,
      updateCycle,
      closeCycle,
      reopenCycle,
      deleteCycle,
      deletedCycleIds,
      hiddenDropdownCycleIds,
      hideCycleFromDropdown,
      restoreCycleToDropdown,
      simulatedToday,
      advanceSimulatedDays,
      resetSimulatedToday,
      cycleAuditLog,
      addOKR,
      updateOKR,
      deleteOKR,
      restoreOKR,
      deactivateOKR,
      reopenOKR,
      deletedOkrIds,
      addKR,
      updateKR,
      deleteKR,
      reopenKR,
      closeKR,
      notificationSettings,
      updateNotificationSettings,
      krEditRoles,
      setKrEditRoles,
      confidenceSettings,
      updateConfidenceSettings,
      orgStatusVisibleToCollaborator,
      setOrgStatusVisibleToCollaborator,
      weekConfig,
      setWeekConfig,
      viewerUnit,
      unitAdminCanConfigure,
      setUnitAdminCanConfigure,
      addKrConfidence,
      updateKrConfidence,
      deleteKrConfidence,
      addCheckIn,
      updateCheckInComment,
      updateCheckInValue,
      addCheckInManagerComment,
      updateCheckInManagerComment,
      deleteCheckInManagerComment,
      addCheckInAttachment,
      deleteCheckInAttachment,
      setCheckInResultRejected,
      isCommentRead,
      markCheckInCommentsRead,
      isCheckinSeen,
      markCheckinSeen,
    ],
  );

  return <MetasContext value={value}>{children}</MetasContext>;
}
