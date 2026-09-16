import { useEffect, useId, useRef, useState } from 'react';
import { Button, DropdownMenu, Notification, Popover, Select } from '@smartleader/ui';
import { ArrowDown, Flag, Funnel, Plus, Search, Users } from 'lucide-react';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import type { Cycle, KeyResult, OKR } from '../types';
import { computeCycleProgress } from '../logic/overview';
import { computeSearchVisibility } from '../logic/filters';
import { computeMetasVisibility, personaForViewProfile, canCreateOkr } from '../logic/visibility';
// persona já importado acima · usado tb pro pre-fill do quick-add (Líder/Colab veem o stub).
import CycleProgressRing from '../components/CycleProgressRing';
import CycleEmptyState from '../components/CycleEmptyState';
import OkrCard from '../components/OkrCard';
import KrRow from '../components/KrRow';
import OkrCardsTree from '../components/tree-cards/OkrCardsTree';
import VisibilityFilter from '../components/VisibilityFilter';
import CycleVisibilitySelect from '../components/CycleVisibilitySelect';
import OkrSmartFilterPanel from '../components/OkrSmartFilterPanel';
import {
  countMarkedDimensions,
  krMatchesOkrFilter,
  EMPTY_OKR_FILTER,
  type OkrFilterContext,
  type OkrScopeFilter,
} from '../logic/smartFilter';
import OrgOkrPill from '../components/OrgOkrPill';
import CycleFormModal from '../components/modals/CycleFormModal';
import CopyCycleModal from '../components/modals/CopyCycleModal';
import RemoveCycleModal from '../components/modals/RemoveCycleModal';
import ConfirmDeleteCycleModal from '../components/modals/ConfirmDeleteCycleModal';
import OkrFormModal from '../components/modals/OkrFormModal';
import KrFormModal from '../components/modals/KrFormModal';
import ChildKrFormModal from '../components/modals/ChildKrFormModal';
import CheckInFormModal from '../components/modals/CheckInFormModal';
import ConfirmCloseCycleModal from '../components/modals/ConfirmCloseCycleModal';
import BlockedActionModal from '../components/modals/BlockedActionModal';
import CycleLockedModal from '../components/modals/CycleLockedModal';
import ConfirmDeleteOkrModal from '../components/modals/ConfirmDeleteOkrModal';
import ConfirmDeleteKrModal from '../components/modals/ConfirmDeleteKrModal';
import ConfirmCloseOkrModal from '../components/modals/ConfirmCloseOkrModal';
import ConfirmCloseKrModal from '../components/modals/ConfirmCloseKrModal';
import KrDetailModalV5 from '../components/modals/KrDetailModalV5';
import KrDetailModalV7 from '../components/modals/KrDetailModalV7';
import OkrDetailModalV7 from '../components/modals/OkrDetailModalV7';
import hierarchyStyles from '../styles/hierarchy.module.css';

interface OkrsHierarchyTabProps {
  /** Recebido por consistência com a Overview · aqui o empty-state já está na tab OKR. */
  onCycleCreated?: () => void;
  /* A/B (V7) · apresentação da árvore. Estado vive no pai (OkrsModuleContent) porque
     o seletor A/B foi movido pra barra de abas · a árvore só consome o valor. */
  treeVariant: 'current' | 'new';
}

export default function OkrsHierarchyTab({ onCycleCreated, treeVariant }: OkrsHierarchyTabProps) {
  const {
    cycles,
    activeCycle,
    setActiveCycleId,
    okrs,
    krs,
    reopenCycle,
    closeCycle,
    deleteCycle,
    deletedCycleIds,
    hideCycleFromDropdown,
    hiddenDropdownCycleIds,
    restoreCycleToDropdown,
    addKR,
    addOKR,
    deleteKR,
    deleteOKR,
    deletedOkrIds,
    confidenceSettings,
  } = useMetas();

  const { version } = useMetasOkrVersion();
  const cycleSelectId = useId();
  const viewProfile = useMetasViewProfile();
  // Admin vê e interage com tudo · Líder(es)/Colaborador têm visibilidade restrita.
  const isAdmin = viewProfile === 'admin';
  const isCollaborator = viewProfile === 'collaborator';
  // V3 herda o visual da V2 · V4 tem renderização própria (V1 base + sobreposições) · V5 herda layout V4
  const isV2 = version === 'v2' || version === 'v3';
  const isV4 = version === 'v4' || version === 'v5' || version === 'v6' || version === 'v7';
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const isV7 = version === 'v7';

  const [selectedOkrIds, setSelectedOkrIds] = useState<Set<string>>(new Set());
  const [selectedKrIds, setSelectedKrIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [myOkrsOnly, setMyOkrsOnly] = useState(false);
  /* "Mostrar encerrados" · revela os OKRs encerrados no lugar de origem na árvore,
     esmaecidos e read-only (só "Reabrir"). Não entram em contagem/progresso. */
  const [showClosedOkrs, setShowClosedOkrs] = useState(false);
  /* B (Nova) · "Excluídos" · revela os KRs soft-deletados (read-only, restauráveis).
     Separado de "Encerrados" · são estados distintos no seletor "Visibilidade".
     Só a apresentação Nova usa esse controle. */
  const [showDeletedKrs, setShowDeletedKrs] = useState(false);
  /* Filtro Smart · guarda o `cycleId` junto e é derivado na renderização, igual ao da
     Overview: as dimensões são rótulos (time, pessoa), e um ciclo pode não ter o mesmo
     conjunto do anterior · recorte herdado esvaziaria a árvore sem explicar por quê. */
  const [smartScope, setSmartScope] = useState<{
    cycleId: string;
    filter: OkrScopeFilter;
  } | null>(null);
  const [smartFilterOpen, setSmartFilterOpen] = useState(false);

  /* Modals */
  const [cycleModalOpen, setCycleModalOpen] = useState(false);
  /* Cópia de ciclo · explicação → form de criação em modo cópia. */
  const [copyCycleExplainOpen, setCopyCycleExplainOpen] = useState(false);
  const [cycleCopyFromId, setCycleCopyFromId] = useState<string | null>(null);
  /* Ciclo em edição (menu 3-pontos · CycleFormModal em modo update). */
  const [editingCycle, setEditingCycle] = useState<Cycle | null>(null);
  /* Ciclo alvo da exclusão (menu 3-pontos · modal decide bloquear/confirmar). */
  const [cycleToDelete, setCycleToDelete] = useState<Cycle | null>(null);
  /* Toast de sucesso de qualquer ação de ciclo/OKR/KR (criar, editar, excluir,
     encerrar, copiar) · auto-dismiss em 3s. */
  const [successToast, setSuccessToast] = useState<{ id: number; message: string } | null>(null);
  const successToastTimer = useRef<number | null>(null);
  const showSuccessToast = (message: string) => setSuccessToast({ id: Date.now(), message });
  /* Ciclo a esconder do dropdown (X nos encerrados · Admin · não exclui o ciclo). */
  const [cycleToHide, setCycleToHide] = useState<Cycle | null>(null);
  const [okrModalOpen, setOkrModalOpen] = useState(false);
  const [editingOkr, setEditingOkr] = useState<OKR | null>(null);
  const [krModalOpen, setKrModalOpen] = useState(false);
  const [krModalOkrId, setKrModalOkrId] = useState<string>('');
  const [editingKr, setEditingKr] = useState<KeyResult | null>(null);
  const [childKrModalOpen, setChildKrModalOpen] = useState(false);
  const [childKrModalParent, setChildKrModalParent] = useState<KeyResult | null>(null);
  const [editingChildKr, setEditingChildKr] = useState<KeyResult | null>(null);
  /* V7 quick-add · stub criado inline aparece na árvore enquanto o modal está aberto.
     Se o modal fechar sem salvar (Voltar/X/click-outside) o stub é deletado · evita órfão. */
  const draftKrIdRef = useRef<string | null>(null);
  const draftChildKrIdRef = useRef<string | null>(null);
  const draftOkrIdRef = useRef<string | null>(null);
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false);
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const [deleteOkrTarget, setDeleteOkrTarget] = useState<OKR | null>(null);
  const [deleteKrTarget, setDeleteKrTarget] = useState<KeyResult | null>(null);
  const [closeOkrTarget, setCloseOkrTarget] = useState<OKR | null>(null);
  const [closeKrTarget, setCloseKrTarget] = useState<KeyResult | null>(null);
  /* B (Nova) · itens que saem da árvore (KR ou OKR, excluídos OU encerrados) ficam 3s
     na tela e somem com fade · depois só reaparecem pelos toggles "Excluídos"/"Encerrados".
     Os Sets guardam ids de KR e de OKR (ids são únicos). `grace` = exibição transitória;
     `fading` = na animação de saída. */
  const [graceLeavingKrIds, setGraceLeavingKrIds] = useState<Set<string>>(() => new Set());
  const [fadingLeavingKrIds, setFadingLeavingKrIds] = useState<Set<string>>(() => new Set());
  /* V5 · clique no row abre detalhe · check-in via modal · criação via quick-add inline (OkrCard/KrRow) */
  const [detailKr, setDetailKr] = useState<KeyResult | null>(null);
  const [detailOkr, setDetailOkr] = useState<OKR | null>(null);
  const [checkInKr, setCheckInKr] = useState<KeyResult | null>(null);
  /* KR de detalhe a restaurar quando o check-in (aberto a partir dele) fechar. */
  const [checkInReturnKrId, setCheckInReturnKrId] = useState<string | null>(null);

  useEffect(() => {
    if (!successToast) return;
    if (successToastTimer.current) window.clearTimeout(successToastTimer.current);
    successToastTimer.current = window.setTimeout(() => setSuccessToast(null), 3000);
    return () => {
      if (successToastTimer.current) window.clearTimeout(successToastTimer.current);
    };
  }, [successToast]);

  /* Usuário atual · persona fixa do perfil (Líder/Colaborador) ou 'Você' (Admin). */
  const currentUser = personaForViewProfile(viewProfile) ?? 'Você';

  /* Empty state · sem ciclo ativo · anel zerado + CTA "Criar ciclo". */
  if (!activeCycle) {
    return <CycleEmptyState onCreated={onCycleCreated} />;
  }

  const isCycleClosed = activeCycle.status === 'closed';
  // Base de CÁLCULO · ciclo, não-excluído, conta OKRs/KRs ativos E encerrados (o
  // resultado do encerrado segue contabilizado · card OKR V2). Independe do toggle.
  const calcOkrs = okrs.filter(o => o.cycleId === activeCycle.id && !deletedOkrIds.has(o.id));
  const calcKrs = krs.filter(kr => calcOkrs.some(o => o.id === kr.okrId));
  // Ordem original (índice no array de estado) · ao re-injetar na Nova os itens que
  // saem (grace/encerrado/excluído), reordenamos por ela pra o item ficar no LUGAR
  // durante o fade, em vez de pular pro fim da lista antes de sumir.
  const okrOrderIndex = new Map(okrs.map((o, i) => [o.id, i]));
  const krOrderIndex = new Map(krs.map((k, i) => [k.id, i]));
  const byOkrOrder = (a: OKR, b: OKR) =>
    (okrOrderIndex.get(a.id) ?? 0) - (okrOrderIndex.get(b.id) ?? 0);
  const byKrOrder = (a: KeyResult, b: KeyResult) =>
    (krOrderIndex.get(a.id) ?? 0) - (krOrderIndex.get(b.id) ?? 0);
  // Base de VISIBILIDADE · encerrados só aparecem (esmaecidos) com o toggle ligado.
  const cycleOkrs = calcOkrs.filter(o => o.active || showClosedOkrs);
  const cycleKrs = calcKrs.filter(
    kr =>
      cycleOkrs.some(o => o.id === kr.okrId) &&
      // Não-excluídos · encerrados aparecem (esmaecidos) só com o toggle "Encerrados".
      // O excluído (soft-delete) nunca entra aqui · é tratado à parte na Nova.
      !kr.deleted &&
      (kr.active || showClosedOkrs),
  );

  /* B (Nova) · o KR que sai da árvore (excluído OU encerrado) NÃO aparece por padrão:
     fica 3s na tela + fade e só volta sob o toggle correspondente ("Excluídos" pro
     soft-delete, "Encerrados" pro encerrado). É um esconder de RENDER · o excluído sai
     do cálculo (recomputeParents ignora deletado), o encerrado segue contando. */
  const isExcluded = (kr: KeyResult) => !!kr.deleted;
  const isClosedNova = (kr: KeyResult) => !kr.active && !kr.deleted;
  const isKrHiddenInNova = (kr: KeyResult) => {
    if (graceLeavingKrIds.has(kr.id)) return false; // janela de graça · sempre visível
    if (isExcluded(kr)) return !showDeletedKrs;
    if (isClosedNova(kr)) return !showClosedOkrs;
    return false;
  };
  const isKrFading = (krId: string) => fadingLeavingKrIds.has(krId);

  /* B (Nova) · OKR que sai da árvore (excluído OU encerrado) tem a MESMA animação de
     graça+fade dos KRs · reusa os mesmos Sets (ids de KR e OKR convivem). */
  const isOkrExcluded = (o: OKR) => deletedOkrIds.has(o.id);
  const isOkrClosedNova = (o: OKR) => !o.active && !deletedOkrIds.has(o.id);
  const isOkrHiddenInNova = (o: OKR) => {
    if (graceLeavingKrIds.has(o.id)) return false; // janela de graça · sempre visível
    if (isOkrExcluded(o)) return !showDeletedKrs; // excluído · revelável por "Excluídos" (igual ao KR)
    if (isOkrClosedNova(o)) return !showClosedOkrs; // encerrado · toggle "Encerrados" ou graça
    return false;
  };
  const isOkrFading = (okrId: string) => fadingLeavingKrIds.has(okrId);
  /* OKRs do ciclo que SAÍRAM do cycleOkrs normal · re-injetados só na Nova pra:
     - excluídos (soft-delete): revelar via "Excluídos" ou tocar a graça+fade;
     - em graça (encerrado com toggle off): tocar a saída antes de sumir.
     A ocultação/fade é no RENDER (isOkrHidden/isOkrFading) · a posição original é
     preservada pelo sort (byOkrOrder), então o item some no lugar, sem pular pro fim. */
  const novaExitOkrs = okrs.filter(
    o =>
      o.cycleId === activeCycle.id &&
      !cycleOkrs.some(c => c.id === o.id) &&
      (deletedOkrIds.has(o.id) || graceLeavingKrIds.has(o.id)),
  );
  const novaExitOkrIdSet = new Set(novaExitOkrs.map(o => o.id));
  const novaCycleOkrs = novaExitOkrs.length
    ? [...cycleOkrs, ...novaExitOkrs].sort(byOkrOrder)
    : cycleOkrs;

  /* B (Nova) · ao excluir ou encerrar, mantém o KR + subárvore 2s na tela e depois
     toca o fade de saída (~0,45s) antes de escondê-los da árvore. */
  const GRACE_MS = 2000;
  const FADE_MS = 450;
  const handleKrLeaving = (krIds: string[]) => {
    setGraceLeavingKrIds(prev => {
      const next = new Set(prev);
      krIds.forEach(id => next.add(id));
      return next;
    });
    window.setTimeout(() => {
      setFadingLeavingKrIds(prev => {
        const next = new Set(prev);
        krIds.forEach(id => next.add(id));
        return next;
      });
      window.setTimeout(() => {
        setGraceLeavingKrIds(prev => {
          const next = new Set(prev);
          krIds.forEach(id => next.delete(id));
          return next;
        });
        setFadingLeavingKrIds(prev => {
          const next = new Set(prev);
          krIds.forEach(id => next.delete(id));
          return next;
        });
      }, FADE_MS);
    }, GRACE_MS);
  };

  /* B (Nova) · a árvore Nova precisa dos que saíram (excluídos e encerrados)
     DISPONÍVEIS pra revelar via toggle ou exibir na janela de graça. Os excluídos
     ficam fora do cycleKrs compartilhado (a versão A faz hard-delete), e os encerrados
     ficam de fora quando o toggle "Encerrados" está desligado · aqui junta os que
     faltam só pra B. A ocultação/fade é no RENDER (isKrHidden/isKrFading). */
  const cycleKrIdSet = new Set(cycleKrs.map(k => k.id));
  const novaExtraKrs = calcKrs.filter(
    kr => !cycleKrIdSet.has(kr.id) && (isExcluded(kr) || isClosedNova(kr)),
  );
  /* KRs de OKRs que saíram (excluído sai do calcKrs junto; ou em graça) · re-incluídos
     pra Nova exibir o card cheio ao revelar/na saída. Dedup contra os já adicionados. */
  const addedKrIdSet = new Set([...cycleKrIdSet, ...novaExtraKrs.map(k => k.id)]);
  const novaExtraOkrKrs = novaExitOkrIdSet.size
    ? krs.filter(kr => novaExitOkrIdSet.has(kr.okrId) && !addedKrIdSet.has(kr.id))
    : [];
  const novaCycleKrs =
    novaExtraKrs.length || novaExtraOkrKrs.length
      ? [...cycleKrs, ...novaExtraKrs, ...novaExtraOkrKrs].sort(byKrOrder)
      : cycleKrs;

  const { visibleOkrIds, visibleKrIds, matchedKrIds, okrCardIds } = computeSearchVisibility(
    searchQuery,
    cycleOkrs,
    cycleKrs,
  );
  const hasActiveSearch = searchQuery.trim().length > 0;

  // Filtro por perfil (null = Admin vê tudo). Aplica antes do "Meus OKRs" e da busca.
  const profileVis = computeMetasVisibility(viewProfile, cycleOkrs, cycleKrs);

  /* "Meus OKRs" · Colaborador participa do RESULTADO via KRs, então mostra os OKRs
     que têm KR(s) dele vinculados (inclui sub-KRs · todo KR carrega okrId). Demais
     perfis mantêm o critério de posse (OKRs em que sou responsável/dono). No V5+ o
     OKR de Time aninha sob o pai org · sob o toggle mostro os OKRs SOLTOS no topo. */
  const mineOkrIds = myOkrsOnly
    ? new Set(
        isCollaborator
          ? cycleKrs
              .filter(kr => kr.responsible === currentUser)
              .map(kr => kr.okrId)
          : cycleOkrs
              .filter(o => (o.responsible ?? o.owner) === currentUser)
              .map(o => o.id),
      )
    : null;
  // Meus OKRs (qualquer tipo) achatados no topo · usado no V5+ que aninha time no pai.
  const myFlatOkrs = mineOkrIds
    ? cycleOkrs.filter(
        o => mineOkrIds.has(o.id) && (!hasActiveSearch || visibleOkrIds.has(o.id)),
      )
    : [];

  /**
   * Filtro Smart da árvore.
   *
   * "Escopo" e "Situação" ficam FORA do painel aqui (`omit`) · quem governa Meus OKRs,
   * Encerrados e Excluídos nesta tela é o seletor "Visibilidade" ao lado, e oferecer as
   * mesmas escolhas nos dois lugares criaria dois donos do mesmo estado.
   */
  const smartFilter =
    smartScope && activeCycle && smartScope.cycleId === activeCycle.id
      ? smartScope.filter
      : EMPTY_OKR_FILTER;
  const smartFilterCtx: OkrFilterContext = {
    cycleOkrs,
    cycleKrs,
    persona: currentUser,
    confidenceEnabled: confidenceSettings.enabled,
    isAdmin,
    omit: ['scope', 'situation'],
  };
  const smartFilterCount = countMarkedDimensions(smartFilter);
  const passesSmart = (kr: KeyResult) =>
    smartFilterCount === 0 || krMatchesOkrFilter(kr, smartFilter, smartFilterCtx);
  /* O OKR sobrevive ao recorte se SOBROU algum KR dele · sem isso a árvore ficaria cheia
     de OKR vazio, e "filtrei por atrasado" mostraria objetivo que não tem nenhum. */
  const okrHasSmartMatch = (okrId: string) =>
    smartFilterCount === 0 || cycleKrs.some(kr => kr.okrId === okrId && passesSmart(kr));

  const isOkrVisible = (o: OKR) => {
    if (graceLeavingKrIds.has(o.id)) return true; // graça · transitório, ignora filtros
    if (profileVis && !profileVis.okrIds.has(o.id)) return false;
    if (mineOkrIds && !mineOkrIds.has(o.id)) return false;
    if (!okrHasSmartMatch(o.id)) return false;
    if (!hasActiveSearch) return true;
    return visibleOkrIds.has(o.id);
  };

  const isKrVisible = (kr: KeyResult) => {
    // graça · o item (ou o OKR que o contém) está saindo · ignora filtros de perfil/busca.
    if (graceLeavingKrIds.has(kr.id) || graceLeavingKrIds.has(kr.okrId)) return true;
    if (profileVis && !profileVis.krIds.has(kr.id)) return false;
    if (mineOkrIds && !mineOkrIds.has(kr.okrId)) return false;
    if (!passesSmart(kr)) return false;
    if (!hasActiveSearch) return true;
    return visibleKrIds.has(kr.id);
  };

  // V5+ aninha o OKR de Time sob o pai org. Sob "Meus OKRs", mostro meus OKRs
  // SOLTOS no topo (inclui o OKR de Time, sem o pai org). No V4 puro a seção de
  // time própria já cobre · orgOkrs segue normal.
  const orgOkrs =
    myOkrsOnly && isV5
      ? myFlatOkrs
      : cycleOkrs.filter(o => {
          if (o.ownerType !== 'organization' || !isOkrVisible(o)) return false;
          // V7 · na busca, o OKR só vira card se casou (ou tem descendente casado).
          // OKR que é só container de um KR casado some daqui · o KR vai achatado.
          if (isV7 && hasActiveSearch && !okrCardIds.has(o.id)) return false;
          return true;
        });
  const teamOkrs = cycleOkrs.filter(o => o.ownerType === 'team' && isOkrVisible(o));
  /* B (Nova) · junta os OKRs de Org em graça (não estão no orgOkrs normal) pra aparecerem
     durante a saída · a ocultação/fade é no RENDER (isOkrHidden/isOkrFading). */
  const novaOrgOkrs = novaExitOkrs.length
    ? [...orgOkrs, ...novaExitOkrs.filter(o => o.ownerType === 'organization')].sort(byOkrOrder)
    : orgOkrs;

  // V7 · busca · KRs que casaram direto mas cujo OKR NÃO virou card (só o KR casou) ·
  // mostrados achatados no topo, sem o card do OKR pai (mostra só o item casado).
  const searchFlatKrs =
    isV7 && hasActiveSearch
      ? cycleKrs.filter(
          kr => matchedKrIds.has(kr.id) && !okrCardIds.has(kr.okrId) && isKrVisible(kr),
        )
      : [];

  // Resultado do ciclo conta active + encerrado (base de cálculo) · o encerrado
  // contribui com o resultado congelado. Não depende do toggle de visibilidade.
  const cycleProgress = computeCycleProgress(calcOkrs, calcKrs);

  // Dropdown lista TODOS os ciclos (ativos + encerrados) · do mais recente pro mais antigo.
  const cyclesByRecent = [...cycles].sort((a, b) => b.startDate.localeCompare(a.startDate));

  const toggleOkrSelection = (id: string) =>
    setSelectedOkrIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleKrSelection = (id: string) =>
    setSelectedKrIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleEditOkr = (okr: OKR) => {
    setEditingOkr(okr);
    setOkrModalOpen(true);
  };

  const handleEditKr = (kr: KeyResult) => {
    setEditingKr(kr);
    setKrModalOkrId(kr.okrId);
    setKrModalOpen(true);
  };

  const handleEditChildKr = (kr: KeyResult) => {
    const parent = krs.find(k => k.id === kr.parentKrId);
    if (!parent) return;
    setEditingChildKr(kr);
    setChildKrModalParent(parent);
    setChildKrModalOpen(true);
  };

  /* V7 quick-add · cria stub mínimo (aparece na árvore enquanto o modal está aberto)
     e abre o modal em edit mode. O ref guarda o id pra deletar se fechar sem salvar.
     Pre-fill do responsável/owner com a persona quando não-Admin · senão a regra de
     visibilidade (kr.responsible === persona / OKR no domínio) esconderia o stub. */
  const currentPersona = personaForViewProfile(viewProfile);

  const handleCreateKrFromInline = (okrId: string, title: string) => {
    const stub = {
      okrId,
      title,
      responsible: currentPersona ?? '',
      targetValue: 0,
      initialValue: 0,
      type: 'growth' as const,
      createdBy: currentPersona ?? undefined,
    };
    const newId = addKR(stub);
    draftKrIdRef.current = newId;
    setEditingKr({
      id: newId,
      ...stub,
      currentValue: 0,
      active: true,
      createdAt: new Date().toISOString(),
    });
    setKrModalOkrId(okrId);
    setKrModalOpen(true);
  };

  const handleCreateChildKrFromInline = (parentKrId: string, okrId: string, title: string) => {
    const parent = krs.find(k => k.id === parentKrId);
    if (!parent) return;
    // sub-KR herda perfil e unidade de medida do KR de origem já no stub, pra que
    // o modal (que abre em edit mode sobre o stub) reflita a herança.
    const stub = {
      okrId,
      parentKrId,
      title,
      responsible: currentPersona ?? '',
      targetValue: 0,
      initialValue: 0,
      type: parent.type,
      unit: parent.unit,
      createdBy: currentPersona ?? undefined,
    };
    const newId = addKR(stub);
    draftChildKrIdRef.current = newId;
    setEditingChildKr({
      id: newId,
      ...stub,
      currentValue: 0,
      active: true,
      createdAt: new Date().toISOString(),
    });
    setChildKrModalParent(parent);
    setChildKrModalOpen(true);
  };

  const handleCreateTeamOkrFromInline = (parentOkrId: string, cycleId: string, title: string) => {
    const stub = {
      cycleId,
      title,
      owner: currentPersona ?? '',
      ownerType: 'team' as const,
      parentOkrId,
      responsible: currentPersona ?? undefined,
    };
    const newId = addOKR(stub);
    draftOkrIdRef.current = newId;
    setEditingOkr({
      id: newId,
      ...stub,
      active: true,
      createdAt: new Date().toISOString(),
    });
    setOkrModalOpen(true);
  };

  /* Ciclo encerrado · qualquer ação de escrita abre um modal. Admin pode reabrir
     (BlockedActionModal); Líder/Colaborador só recebem o aviso de ações
     indisponíveis (CycleLockedModal). A visualização continua livre. */
  const requestBlocked = () => {
    if (isAdmin) setBlockedModalOpen(true);
    else setLockedModalOpen(true);
  };

  /* V5 · criação acontece via quick-add inline; edição inline dentro do KrDetailModalV5;
     KrFormModal/ChildKrFormModal continuam sendo usados pelo menu três-pontos do row. */
  const handleCheckInFromDetail = (kr: KeyResult) => {
    const prevId = detailKr?.id ?? null;
    setDetailKr(null);
    if (isCycleClosed) {
      requestBlocked();
      return;
    }
    // Check-in aberto a partir do detalhe · ao fechar volta pro detalhe.
    setCheckInReturnKrId(prevId);
    setCheckInKr(kr);
  };

  // Fecha o check-in e reabre o modal de detalhe anterior com o KR atualizado.
  const closeCheckIn = () => {
    const id = checkInReturnKrId;
    setCheckInKr(null);
    setCheckInReturnKrId(null);
    if (id) setDetailKr(krs.find(k => k.id === id) ?? null);
  };

  /* detailKr/checkInKr são snapshots do clique · resolvemos o KR VIVO do contexto
     por id pra o "Atual" do detalhe e o "Novo valor" do check-in refletirem o
     currentValue atualizado após um check-in (fallback ao snapshot se sumir). */
  const liveDetailKr = detailKr ? krs.find(k => k.id === detailKr.id) ?? detailKr : null;
  const liveCheckInKr = checkInKr ? krs.find(k => k.id === checkInKr.id) ?? checkInKr : null;

  /* When searching, matched items appear auto-expanded · união com seleção manual */
  const effectiveSelectedOkrIds = hasActiveSearch
    ? new Set([...selectedOkrIds, ...visibleOkrIds])
    : selectedOkrIds;

  const effectiveSelectedKrIds = hasActiveSearch
    ? new Set([...selectedKrIds, ...visibleKrIds])
    : selectedKrIds;

  /* Ciclos escondidos do seletor (X nos encerrados). Excluídos (soft delete) ficam de
     fora · esses não voltam pelo seletor. */
  const hiddenCycles = cycles.filter(
    c => hiddenDropdownCycleIds.has(c.id) && !deletedCycleIds.has(c.id),
  );

  /* Reabilitar segue a MESMA permissão de esconder · só o Administrador da conta, e o
     X só aparece em ciclo encerrado (ver o menu do dropdown, abaixo). Sem esta trava,
     qualquer perfil desfazia uma organização do seletor que só o Admin pôde fazer,
     porque `hiddenDropdownCycleIds` é estado da conta e não de quem olha.

     Governa DUAS coisas na barra: a existência do seletor de removidos e o rótulo do
     seletor vigente. Uma variável só pra os dois não poderem discordar · com a trava
     só no componente, o Gestor leria "Vigente" sem nada ao lado pra contrastar. */
  const showCycleRestore = isAdmin && hiddenCycles.length > 0;

  const cycleBarMarkup = (
    <div className={`${hierarchyStyles.cycleBar} ${isV2 ? hierarchyStyles.cycleBarV2 : ''} ${isV7 && treeVariant === 'new' ? hierarchyStyles.cycleBarNova : ''}`.trim().replace(/\s+/g, ' ')}>
      <div className={hierarchyStyles.cycleBarStart}>
        <span className={isCycleClosed ? hierarchyStyles.dimmed : undefined}>
          <CycleProgressRing value={cycleProgress} />
        </span>
        {/* Reverter o "remover do dropdown" · entre o anel e o seletor, e só quando há
            ciclo escondido. É o desfazer de uma ação feita AQUI (o X do dropdown), então
            mora ao lado dela · morava em Configurações até 15/09/2026. */}
        {showCycleRestore && (
          <CycleVisibilitySelect
            hidden={hiddenCycles}
            onRestore={restored => {
              restored.forEach(cycle => restoreCycleToDropdown(cycle.id));
              showSuccessToast(
                restored.length === 1
                  ? `${restored[0].name} voltou a aparecer no seletor de ciclo.`
                  : `${restored.length} ciclos voltaram a aparecer no seletor de ciclo.`,
              );
            }}
          />
        )}

        {/* O rótulo muda com o contexto: sozinho na barra, o seletor é só "Ciclo".
            Com o de removidos ao lado, vira "Vigente" · são dois dropdowns de ciclo
            lado a lado, e "Ciclo" em um deles não diria qual é qual. O par passa a ler
            "Ciclos [removidos] · Vigente [Q3 2026]". */}
        <div className={hierarchyStyles.cycleBarField}>
          <span className={hierarchyStyles.cycleBarLabel}>
            {showCycleRestore ? 'Vigente' : 'Ciclo'}
          </span>

          {/* Dropdown de ciclo permanece colorido/ativo mesmo com ciclo encerrado:
              é o que permite navegar pra outro ciclo. */}
          <div style={{ minWidth: 200 }}>
            <Select
              id={cycleSelectId}
              searchable={false}
              value={activeCycle.id}
              onChange={setActiveCycleId}
              options={cyclesByRecent
                // Esconde do dropdown: escondidos (X) e excluídos (soft-delete) · mantém sempre o selecionado.
                .filter(
                  c =>
                    !deletedCycleIds.has(c.id) &&
                    (c.id === activeCycle.id || !hiddenDropdownCycleIds.has(c.id)),
                )
                .map(c => ({
                  value: c.id,
                  // Encerrado · cinza (referência a ciclo desabilitado pra input de dados).
                  // Standby (início futuro) · badge "Agendado" · ainda não conta como ativo.
                  label:
                    c.status === 'closed' ? (
                      <span style={{ color: 'var(--sl-text-quaternary)' }}>{c.name}</span>
                    ) : c.status === 'standby' ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--sl-spacing-xs)' }}>
                        {c.name}
                        <span
                          style={{
                            fontSize: 'var(--sl-text-xs)',
                            fontWeight: 600,
                            color: 'var(--sl-brand-700)',
                            backgroundColor: 'var(--sl-brand-25)',
                            borderRadius: 'var(--sl-radius-md)',
                            padding: '0 var(--sl-spacing-xs)',
                          }}
                        >
                          Agendado
                        </span>
                      </span>
                    ) : (
                      c.name
                    ),
                  // X só nos encerrados e só pro Admin · remove do dropdown (não exclui).
                  onRemove: isAdmin && c.status === 'closed' ? () => setCycleToHide(c) : undefined,
                  removeLabel: `Remover ${c.name} do dropdown`,
                }))}
              triggerText={activeCycle.name}
              ariaLabel="Selecionar ciclo"
            />
          </div>
        </div>
      </div>
      {/* Criar/Encerrar e o CRUD do ciclo (Copiar/Editar/Excluir) são restritos ao Admin.
          Sem dimmed aqui · estas ações (criar/editar/excluir/copiar) precisam funcionar com
          o ciclo encerrado; o banner de topo e a árvore acinzentada já sinalizam o estado. */}
      {isAdmin && (
        <div className={hierarchyStyles.cycleBarActions}>
          <Button
            variant="secondary"
            size="md"
            iconLeading={<Plus size={16} strokeWidth={2} />}
            onClick={() => {
              setEditingCycle(null);
              setCycleCopyFromId(null);
              setCycleModalOpen(true);
            }}
          >
            Criar ciclo
          </Button>
          <Button
            variant="destructive-secondary"
            size="md"
            iconLeading={<Flag size={16} strokeWidth={2} />}
            onClick={() => setCloseConfirmOpen(true)}
            disabled={isCycleClosed}
          >
            Encerrar ciclo
          </Button>
          {/* Copiar/Editar/Excluir o ciclo SELECIONADO · Excluir sempre clicável (o modal
              bloqueia ciclo ativo e confirma o encerrado). */}
          <DropdownMenu
            triggerLabel={`Ações do ciclo ${activeCycle.name}`}
            tone="solid"
            items={[
              {
                id: 'copy',
                label: 'Copiar ciclo',
                onSelect: () => setCopyCycleExplainOpen(true),
              },
              {
                id: 'edit',
                label: 'Editar ciclo',
                // Ciclo encerrado não se edita · só Copiar/Excluir fazem sentido.
                disabled: isCycleClosed,
                onSelect: () => {
                  setCycleCopyFromId(null);
                  setEditingCycle(activeCycle);
                  setCycleModalOpen(true);
                },
              },
              {
                id: 'delete',
                label: 'Excluir ciclo',
                destructive: true,
                onSelect: () => setCycleToDelete(activeCycle),
              },
            ]}
          />
        </div>
      )}
    </div>
  );

  const toolbarMarkup = (
    <div className={`${hierarchyStyles.toolbar} ${isV2 ? hierarchyStyles.toolbarV2 : ''} ${isV7 && treeVariant === 'new' ? hierarchyStyles.toolbarNova : ''} ${isCycleClosed ? hierarchyStyles.dimmed : ''}`.trim().replace(/\s+/g, ' ')}>
      <div className={hierarchyStyles.toolbarSearchWrapper}>
        <Search size={16} className={hierarchyStyles.toolbarSearchIcon} aria-hidden="true" />
        <input
          type="search"
          className={hierarchyStyles.toolbarSearchInput}
          placeholder="Pesquisar OKR ou KR..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>
      <Popover
        open={smartFilterOpen}
        onOpenChange={setSmartFilterOpen}
        placement="bottom-start"
        className={hierarchyStyles.smartFilterPopover}
        trigger={
          <Button
            variant={smartFilterCount > 0 ? 'primary' : 'secondary'}
            size="md"
            iconLeading={<Funnel size={16} strokeWidth={2} />}
          >
            {/* O contador vive no rótulo · o recorte não tem chip próprio na toolbar
                (seriam onze), então é aqui que ele anuncia que está escondendo coisa. */}
            {smartFilterCount > 0
              ? `${isV4 ? 'Smartfilter' : 'Filtro Smart'} · ${smartFilterCount}`
              : isV4
                ? 'Smartfilter'
                : 'Filtro Smart'}
          </Button>
        }
      >
        <OkrSmartFilterPanel
          value={smartFilter}
          onChange={next =>
            activeCycle && setSmartScope({ cycleId: activeCycle.id, filter: next })
          }
          onClear={() => setSmartScope(null)}
          krs={cycleKrs}
          ctx={smartFilterCtx}
          reach={cycleKrs.filter(passesSmart).length}
          onClose={() => setSmartFilterOpen(false)}
        />
      </Popover>
      {/* B (Nova) · seletor "Visibilidade" no lugar dos toggles "Meus OKRs" +
          "Mostrar encerrados" · multi-escolha do que aparece (inclui excluídos). */}
      {isV7 && treeVariant === 'new' ? (
        <div className={hierarchyStyles.toolbarVisibility}>
          <span className={hierarchyStyles.toolbarVisibilityLabel}>Visibilidade</span>
          <VisibilityFilter
            value={{ myOkrsOnly, showClosed: showClosedOkrs, showDeleted: showDeletedKrs }}
            onChange={next => {
              setMyOkrsOnly(next.myOkrsOnly);
              setShowClosedOkrs(next.showClosed);
              setShowDeletedKrs(next.showDeleted);
            }}
          />
        </div>
      ) : (
        <>
          {/* "Meus OKRs" disponível a todos os perfis (inclui Colaborador): filtra do que
             o usuário enxerga pros OKRs em que ele participa/é responsável. */}
          <label className={isV4 ? hierarchyStyles.toolbarToggleSwitchV4 : hierarchyStyles.toolbarToggle}>
            <input
              type="checkbox"
              checked={myOkrsOnly}
              onChange={e => setMyOkrsOnly(e.target.checked)}
            />
            Meus OKRs
          </label>
          {/* V7 · revela OKRs encerrados (esmaecidos, read-only) no lugar de origem · só pra reabrir. */}
          {isV7 && (
            <label className={hierarchyStyles.toolbarToggleSwitchV4}>
              <input
                type="checkbox"
                checked={showClosedOkrs}
                onChange={e => setShowClosedOkrs(e.target.checked)}
              />
              Mostrar encerrados
            </label>
          )}
        </>
      )}
      <div className={hierarchyStyles.toolbarSpacer} />
      {/* A/B (V7) · o seletor de apresentação da árvore vive na barra de abas
          (OkrsModuleContent) · aqui a toolbar só mostra busca/filtros/Criar OKR. */}
      {/* Só Administrador ou Gestor (Líder) criam OKR · Colaborador não vê o CTA
          (card OKR V2 · Cenário 10). */}
      {canCreateOkr(viewProfile) && (
        <Button
          variant="primary"
          size="md"
          iconLeading={<Plus size={16} strokeWidth={2} />}
          onClick={() => {
            if (isCycleClosed) {
              requestBlocked();
              return;
            }
            setEditingOkr(null);
            setOkrModalOpen(true);
          }}
        >
          Criar OKR
        </Button>
      )}
    </div>
  );

  return (
    <div className={hierarchyStyles.shellWrapper}>
      <div
        className={`${hierarchyStyles.shell} ${isV2 ? hierarchyStyles.shellV2 : ''} ${isV7 && treeVariant === 'new' ? hierarchyStyles.shellNova : ''}`.trim().replace(/\s+/g, ' ')}
      >
        {isV2 ? (
          <div className={hierarchyStyles.cycleControlsCardV2}>
            {cycleBarMarkup}
            {toolbarMarkup}
          </div>
        ) : (
          <>
            {cycleBarMarkup}
            {toolbarMarkup}
          </>
        )}

        {isV7 && treeVariant === 'new' ? (
          <OkrCardsTree
            orgOkrs={novaOrgOkrs}
            searchFlatKrs={searchFlatKrs.filter(kr => !isKrHiddenInNova(kr))}
            cycleOkrs={novaCycleOkrs}
            cycleKrs={novaCycleKrs}
            selectedKrIds={effectiveSelectedKrIds}
            toggleKrSelection={toggleKrSelection}
            isOkrVisible={isOkrVisible}
            isKrVisible={isKrVisible}
            isOkrHidden={isOkrHiddenInNova}
            isOkrFading={isOkrFading}
            isKrHidden={isKrHiddenInNova}
            isKrFading={isKrFading}
            hasActiveSearch={hasActiveSearch}
            onEditOkr={handleEditOkr}
            onDeleteOkr={setDeleteOkrTarget}
            onCloseOkr={setCloseOkrTarget}
            onEditKr={handleEditKr}
            onDeleteKr={setDeleteKrTarget}
            onCloseKr={setCloseKrTarget}
            onEditChildKr={handleEditChildKr}
            onDeleteChildKr={setDeleteKrTarget}
            onCloseChildKr={setCloseKrTarget}
            onCreateKrFromInline={handleCreateKrFromInline}
            onCreateChildKrFromInline={handleCreateChildKrFromInline}
            onCreateTeamOkrFromInline={handleCreateTeamOkrFromInline}
            onOpenKrDetail={setDetailKr}
            onOpenOkrDetail={setDetailOkr}
            disabled={isCycleClosed}
            onBlockedWrite={requestBlocked}
          />
        ) : isV4 ? (
          <>
            {/* V4 · Org OKRs section · tabela com headers de coluna */}
            <div className={`${hierarchyStyles.tableSectionV4} ${isCycleClosed ? hierarchyStyles.dimmed : ''}`.trim()}>
              <div className={hierarchyStyles.tableSectionV4Header}>
                <OrgOkrPill />
                <span className={hierarchyStyles.orgSectionCount}>{orgOkrs.length}</span>
              </div>
              <div className={hierarchyStyles.tableColumnsV4}>
                <span className={hierarchyStyles.tableColumnLabelV4}>
                  Título <ArrowDown size={12} strokeWidth={2} aria-hidden="true" />
                </span>
                <span className={hierarchyStyles.tableColumnLabelV4}>
                  Responsável <ArrowDown size={12} strokeWidth={2} aria-hidden="true" />
                </span>
                <span className={hierarchyStyles.tableColumnLabelV4}>
                  Progresso <ArrowDown size={12} strokeWidth={2} aria-hidden="true" />
                </span>
                <span className={hierarchyStyles.tableColumnLabelV4}>
                  Ações <ArrowDown size={12} strokeWidth={2} aria-hidden="true" />
                </span>
              </div>
              {orgOkrs.length === 0 && searchFlatKrs.length === 0 ? (
                <p className={hierarchyStyles.orgEmpty}>
                  {hasActiveSearch
                    ? 'Nenhum OKR encontrado para essa busca'
                    : 'Nenhum OKR de organização neste ciclo'}
                </p>
              ) : (
                <>
                  {orgOkrs.map(okr => (
                    <OkrCard
                      key={okr.id}
                      okr={okr}
                      cycleOkrs={cycleOkrs}
                      cycleKrs={cycleKrs}
                      selectedOkrIds={effectiveSelectedOkrIds}
                      toggleOkrSelection={toggleOkrSelection}
                      selectedKrIds={effectiveSelectedKrIds}
                      toggleKrSelection={toggleKrSelection}
                      isOkrVisible={isOkrVisible}
                      isKrVisible={isKrVisible}
                      onEditOkr={handleEditOkr}
                      onDeleteOkr={setDeleteOkrTarget}
                      onCloseOkr={setCloseOkrTarget}
                      onEditKr={handleEditKr}
                      onDeleteKr={setDeleteKrTarget}
                      onCloseKr={setCloseKrTarget}
                      onEditChildKr={handleEditChildKr}
                      onDeleteChildKr={setDeleteKrTarget}
                      onCloseChildKr={setCloseKrTarget}
                      onCreateKrFromInline={isV7 ? handleCreateKrFromInline : undefined}
                      onCreateChildKrFromInline={isV7 ? handleCreateChildKrFromInline : undefined}
                      onCreateTeamOkrFromInline={isV7 ? handleCreateTeamOkrFromInline : undefined}
                      onOpenKrDetail={isV5 ? setDetailKr : undefined}
                      onOpenOkrDetail={isV7 ? setDetailOkr : undefined}
                      disabled={isCycleClosed}
                      onBlockedWrite={requestBlocked}
                    />
                  ))}
                  {/* V7 · busca · KRs casados achatados no topo (só o item casado, sem
                      o card do OKR pai que é apenas container). */}
                  {searchFlatKrs.map(kr => (
                    <KrRow
                      key={kr.id}
                      kr={kr}
                      okrs={cycleOkrs}
                      krs={cycleKrs}
                      variant="kr"
                      selectedKrIds={effectiveSelectedKrIds}
                      toggleKrSelection={toggleKrSelection}
                      onEditKr={handleEditKr}
                      onEditChildKr={handleEditChildKr}
                      onDeleteKr={setDeleteKrTarget}
                      onDeleteChildKr={setDeleteKrTarget}
                      onCloseKr={setCloseKrTarget}
                      onCloseChildKr={setCloseKrTarget}
                      onCreateChildKrFromInline={isV7 ? handleCreateChildKrFromInline : undefined}
                      onOpenKrDetail={isV5 ? setDetailKr : undefined}
                      isKrVisible={isKrVisible}
                      disabled={isCycleClosed}
                      onBlockedWrite={requestBlocked}
                    />
                  ))}
                </>
              )}
            </div>

            {/* V4 puro · Team OKRs em seção separada com breadcrumb · V5 aninha dentro do pai */}
            {!isV5 && (
              <div className={`${hierarchyStyles.tableSectionV4} ${isCycleClosed ? hierarchyStyles.dimmed : ''}`.trim()}>
                <div className={hierarchyStyles.tableSectionV4Header}>
                  <span className={hierarchyStyles.teamPillV4}>
                    <Users size={14} strokeWidth={2} aria-hidden="true" />
                    OKRs de Time
                  </span>
                  <span className={hierarchyStyles.orgSectionCount}>{teamOkrs.length}</span>
                </div>
                <div className={hierarchyStyles.tableColumnsV4}>
                  <span className={hierarchyStyles.tableColumnLabelV4}>
                    Título <ArrowDown size={12} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className={hierarchyStyles.tableColumnLabelV4}>
                    Responsável <ArrowDown size={12} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className={hierarchyStyles.tableColumnLabelV4}>
                    Progresso <ArrowDown size={12} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className={hierarchyStyles.tableColumnLabelV4}>
                    Ações <ArrowDown size={12} strokeWidth={2} aria-hidden="true" />
                  </span>
                </div>
                {teamOkrs.length === 0 ? (
                  <p className={hierarchyStyles.orgEmpty}>
                    {hasActiveSearch
                      ? 'Nenhum OKR encontrado para essa busca'
                      : 'Nenhum OKR de time neste ciclo'}
                  </p>
                ) : (
                  teamOkrs.map(okr => (
                    <OkrCard
                      key={okr.id}
                      okr={okr}
                      cycleOkrs={cycleOkrs}
                      cycleKrs={cycleKrs}
                      selectedOkrIds={effectiveSelectedOkrIds}
                      toggleOkrSelection={toggleOkrSelection}
                      selectedKrIds={effectiveSelectedKrIds}
                      toggleKrSelection={toggleKrSelection}
                      isOkrVisible={isOkrVisible}
                      isKrVisible={isKrVisible}
                      onEditOkr={handleEditOkr}
                      onDeleteOkr={setDeleteOkrTarget}
                      onCloseOkr={setCloseOkrTarget}
                      onEditKr={handleEditKr}
                      onDeleteKr={setDeleteKrTarget}
                      onCloseKr={setCloseKrTarget}
                      onEditChildKr={handleEditChildKr}
                      onDeleteChildKr={setDeleteKrTarget}
                      onCloseChildKr={setCloseKrTarget}
                      onCreateKrFromInline={isV7 ? handleCreateKrFromInline : undefined}
                      onCreateChildKrFromInline={isV7 ? handleCreateChildKrFromInline : undefined}
                      onCreateTeamOkrFromInline={isV7 ? handleCreateTeamOkrFromInline : undefined}
                      onOpenKrDetail={isV5 ? setDetailKr : undefined}
                      disabled={isCycleClosed}
                    />
                  ))
                )}
              </div>
            )}
          </>
        ) : (
          /* V1/V2/V3 · seção única com OKRs raiz (team OKRs aninhados dentro) */
          <div className={`${hierarchyStyles.orgSection} ${isV2 ? hierarchyStyles.orgSectionV2 : ''} ${isCycleClosed ? hierarchyStyles.dimmed : ''}`.trim()}>
            <div className={hierarchyStyles.orgSectionHeader}>
              <OrgOkrPill />
              <span className={hierarchyStyles.orgSectionCount}>{orgOkrs.length}</span>
            </div>
            {orgOkrs.length === 0 ? (
              <p className={hierarchyStyles.orgEmpty}>
                {hasActiveSearch
                  ? 'Nenhum OKR encontrado para essa busca'
                  : 'Nenhum OKR de organização neste ciclo'}
              </p>
            ) : (
              <div className={`${hierarchyStyles.orgList} ${isV2 ? hierarchyStyles.orgListV2 : ''}`.trim()}>
                {orgOkrs.map(okr => (
                  <OkrCard
                    key={okr.id}
                    okr={okr}
                    cycleOkrs={cycleOkrs}
                    cycleKrs={cycleKrs}
                    selectedOkrIds={effectiveSelectedOkrIds}
                    toggleOkrSelection={toggleOkrSelection}
                    selectedKrIds={effectiveSelectedKrIds}
                    toggleKrSelection={toggleKrSelection}
                    isOkrVisible={isOkrVisible}
                    isKrVisible={isKrVisible}
                    onEditOkr={handleEditOkr}
                    onDeleteOkr={setDeleteOkrTarget}
                    onCloseOkr={setCloseOkrTarget}
                    onEditKr={handleEditKr}
                    onDeleteKr={setDeleteKrTarget}
                    onCloseKr={setCloseKrTarget}
                    onEditChildKr={handleEditChildKr}
                    onDeleteChildKr={setDeleteKrTarget}
                    onCloseChildKr={setCloseKrTarget}
                    onCreateKrFromInline={isV7 ? handleCreateKrFromInline : undefined}
                    onCreateChildKrFromInline={isV7 ? handleCreateChildKrFromInline : undefined}
                    onCreateTeamOkrFromInline={isV7 ? handleCreateTeamOkrFromInline : undefined}
                    onOpenKrDetail={isV5 ? setDetailKr : undefined}
                    onOpenOkrDetail={isV7 ? setDetailOkr : undefined}
                    disabled={isCycleClosed}
                    onBlockedWrite={requestBlocked}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <CopyCycleModal
        open={copyCycleExplainOpen}
        sourceCycleName={activeCycle.name}
        onClose={() => setCopyCycleExplainOpen(false)}
        onConfirm={() => {
          setCopyCycleExplainOpen(false);
          setCycleCopyFromId(activeCycle.id);
          setCycleModalOpen(true);
        }}
      />
      <CycleFormModal
        open={cycleModalOpen}
        onClose={() => {
          setCycleModalOpen(false);
          setCycleCopyFromId(null);
          setEditingCycle(null);
        }}
        onSaved={message => showSuccessToast(message)}
        copyFromCycleId={cycleCopyFromId ?? undefined}
        editing={editingCycle}
      />
      <ConfirmDeleteCycleModal
        open={cycleToDelete !== null}
        cycle={cycleToDelete}
        onClose={() => setCycleToDelete(null)}
        onConfirm={() => {
          if (cycleToDelete) deleteCycle(cycleToDelete.id);
        }}
      />
      <RemoveCycleModal
        open={cycleToHide !== null}
        cycleName={cycleToHide?.name}
        onClose={() => setCycleToHide(null)}
        onConfirm={() => {
          if (cycleToHide) hideCycleFromDropdown(cycleToHide.id);
        }}
      />
      <OkrFormModal
        open={okrModalOpen}
        onSaved={() => {
          const isEdit = editingOkr !== null && draftOkrIdRef.current === null;
          draftOkrIdRef.current = null;
          showSuccessToast(isEdit ? 'OKR atualizado com sucesso.' : 'OKR criado com sucesso.');
        }}
        onClose={() => {
          if (draftOkrIdRef.current) {
            deleteOKR(draftOkrIdRef.current);
            draftOkrIdRef.current = null;
          }
          setOkrModalOpen(false);
          setEditingOkr(null);
        }}
        cycleId={activeCycle.id}
        editing={editingOkr}
      />
      <KrFormModal
        open={krModalOpen}
        onSaved={() => {
          const isEdit = editingKr !== null && draftKrIdRef.current === null;
          draftKrIdRef.current = null;
          showSuccessToast(isEdit ? 'KR atualizado com sucesso.' : 'KR criado com sucesso.');
        }}
        onClose={() => {
          if (draftKrIdRef.current) {
            deleteKR(draftKrIdRef.current);
            draftKrIdRef.current = null;
          }
          setKrModalOpen(false);
          setEditingKr(null);
          setKrModalOkrId('');
        }}
        okrId={krModalOkrId}
        editing={editingKr}
        novaPresentation={isV7 && treeVariant === 'new'}
      />
      {childKrModalParent && (
        <ChildKrFormModal
          open={childKrModalOpen}
          onSaved={() => {
            const isEdit = editingChildKr !== null && draftChildKrIdRef.current === null;
            draftChildKrIdRef.current = null;
            showSuccessToast(isEdit ? 'KR atualizado com sucesso.' : 'KR criado com sucesso.');
          }}
          onClose={() => {
            if (draftChildKrIdRef.current) {
              deleteKR(draftChildKrIdRef.current);
              draftChildKrIdRef.current = null;
            }
            setChildKrModalOpen(false);
            setEditingChildKr(null);
            setChildKrModalParent(null);
          }}
          parentKr={childKrModalParent}
          editing={editingChildKr}
          novaPresentation={isV7 && treeVariant === 'new'}
        />
      )}
      <ConfirmCloseCycleModal
        open={closeConfirmOpen}
        onClose={() => setCloseConfirmOpen(false)}
        cycleName={activeCycle.name}
        onConfirm={() => closeCycle(activeCycle.id)}
      />
      <BlockedActionModal
        open={blockedModalOpen}
        onClose={() => setBlockedModalOpen(false)}
        cycleName={activeCycle.name}
        onReopen={() => reopenCycle(activeCycle.id)}
      />
      <CycleLockedModal
        open={lockedModalOpen}
        onClose={() => setLockedModalOpen(false)}
        cycleName={activeCycle.name}
      />
      <ConfirmDeleteOkrModal
        open={deleteOkrTarget !== null}
        onClose={() => setDeleteOkrTarget(null)}
        okr={deleteOkrTarget}
        onConfirmed={() => showSuccessToast('OKR excluído com sucesso.')}
        onLeaving={isV7 && treeVariant === 'new' ? handleKrLeaving : undefined}
      />
      <ConfirmDeleteKrModal
        open={deleteKrTarget !== null}
        onClose={() => setDeleteKrTarget(null)}
        kr={deleteKrTarget}
        onConfirmed={() => showSuccessToast('KR excluído com sucesso.')}
        softDelete={isV7 && treeVariant === 'new'}
        onExcluded={handleKrLeaving}
      />
      <ConfirmCloseOkrModal
        open={closeOkrTarget !== null}
        onClose={() => setCloseOkrTarget(null)}
        okr={closeOkrTarget}
        onConfirmed={() => showSuccessToast('OKR encerrado com sucesso.')}
        onLeaving={isV7 && treeVariant === 'new' ? handleKrLeaving : undefined}
      />
      <ConfirmCloseKrModal
        open={closeKrTarget !== null}
        onClose={() => setCloseKrTarget(null)}
        kr={closeKrTarget}
        onConfirmed={() => showSuccessToast('KR encerrado com sucesso.')}
        onClosed={isV7 && treeVariant === 'new' ? handleKrLeaving : undefined}
      />

      {/* V5 · detalhe e check-in via modal · criação acontece inline em OkrCard/KrRow */}
      {isV5 && (
        <>
          {isV7 ? (
            <KrDetailModalV7
              open={detailKr !== null}
              onClose={() => setDetailKr(null)}
              kr={liveDetailKr}
              okrs={cycleOkrs}
              krs={cycleKrs}
              onCheckIn={handleCheckInFromDetail}
              className={isCycleClosed ? hierarchyStyles.dimmedModal : undefined}
              childKrPillLabel={treeVariant === 'new' ? 'sub-KR' : 'KR F'}
            />
          ) : (
            <KrDetailModalV5
              open={detailKr !== null}
              onClose={() => setDetailKr(null)}
              kr={liveDetailKr}
              okrs={cycleOkrs}
              krs={cycleKrs}
              onCheckIn={handleCheckInFromDetail}
              className={isCycleClosed ? hierarchyStyles.dimmedModal : undefined}
            />
          )}
          <CheckInFormModal
            open={checkInKr !== null}
            onClose={closeCheckIn}
            kr={liveCheckInKr}
            onSaved={() => showSuccessToast('Check-in realizado com sucesso.')}
          />
          {isV7 && (
            <OkrDetailModalV7
              open={detailOkr !== null}
              onClose={() => setDetailOkr(null)}
              okr={detailOkr}
              okrs={calcOkrs}
              krs={calcKrs}
              className={isCycleClosed ? hierarchyStyles.dimmedModal : undefined}
            />
          )}
        </>
      )}

      {successToast && (
        <div className={hierarchyStyles.toastWrap}>
          <Notification
            type="icon"
            color="success"
            title="Sucesso"
            description={successToast.message}
            onClose={() => setSuccessToast(null)}
          />
        </div>
      )}
    </div>
  );
}
