import { useEffect, useState } from 'react';
import { Avatar, DropdownMenu, Tooltip } from '@smartleader/ui';
import { ChevronDown, Flag, Plus, Target, Trash2 } from 'lucide-react';
import type { KeyResult, OKR } from '../../types';
import { calculateOKRProgress, okrTreeHasSurplus } from '../../logic/progress';
import { isOkrComplete } from '../../logic/completeness';
import { getAvatarUrl } from '../../logic/avatars';
import { getTeamLabel } from '../../logic/teams';
import { getInitials } from '../../logic/format';
import { canCloseOkr, canCreateKr, canCreateOkr, canEditOkr } from '../../logic/visibility';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import MiniProgress from '../MiniProgress';
import SurplusBadge from '../SurplusBadge';
import QuickAddInline from '../forms/QuickAddInline';
import TreeKrRow from './TreeKrRow';
import { getOkrExpand, setOkrExpand } from './treeExpandStore';
import styles from './tree-cards.module.css';

export interface TreeOkrCardProps {
  okr: OKR;
  cycleOkrs: OKR[];
  cycleKrs: KeyResult[];
  selectedKrIds: Set<string>;
  toggleKrSelection: (id: string) => void;
  isOkrVisible: (okr: OKR) => boolean;
  isKrVisible: (kr: KeyResult) => boolean;
  /** B (Nova) · KR preservado-removido que sai da árvore · esconde só no RENDER. */
  isKrHidden?: (kr: KeyResult) => boolean;
  /** B (Nova) · KR preservado-removido na janela de saída · aplica fade antes de sumir. */
  isKrFading?: (krId: string) => boolean;
  /** B (Nova) · OKR de Time aninhado que saiu (excluído/encerrado) · esconde no RENDER fora da graça/toggle. */
  isOkrHidden?: (okr: OKR) => boolean;
  /** B (Nova) · OKR na janela de saída · aplica fade antes de sumir. */
  isOkrFading?: (okrId: string) => boolean;
  onEditOkr: (okr: OKR) => void;
  onDeleteOkr: (okr: OKR) => void;
  onCloseOkr?: (okr: OKR) => void;
  onEditKr: (kr: KeyResult) => void;
  onDeleteKr: (kr: KeyResult) => void;
  onCloseKr?: (kr: KeyResult) => void;
  onEditChildKr: (kr: KeyResult) => void;
  onDeleteChildKr: (kr: KeyResult) => void;
  onCloseChildKr?: (kr: KeyResult) => void;
  onCreateKrFromInline?: (okrId: string, title: string) => void;
  onCreateChildKrFromInline?: (parentKrId: string, okrId: string, title: string) => void;
  onCreateTeamOkrFromInline?: (parentOkrId: string, cycleId: string, title: string) => void;
  onOpenKrDetail?: (kr: KeyResult) => void;
  onOpenOkrDetail?: (okr: OKR) => void;
  nested?: boolean;
  disabled?: boolean;
  onBlockedWrite?: () => void;
}

/**
 * Card de OKR da apresentação "Nova" (tree-cards). Nó recursivo: Org (azul)
 * renderiza seus KRs + os OKRs de Time aninhados abaixo (com badge "Vinculado
 * a"); Time (roxo) renderiza só o próprio card + KRs. Reusa a lógica/permissões
 * da V7 (OkrCard) · só muda a apresentação.
 */
export default function TreeOkrCard(props: TreeOkrCardProps) {
  const {
    okr,
    cycleOkrs,
    cycleKrs,
    selectedKrIds,
    toggleKrSelection,
    isOkrVisible,
    isKrVisible,
    onEditOkr,
    onDeleteOkr,
    onCloseOkr,
    onCreateKrFromInline,
    onCreateTeamOkrFromInline,
    onOpenOkrDetail,
    nested = false,
    disabled = false,
    onBlockedWrite,
  } = props;

  const { deactivateOKR, reopenOKR, restoreOKR, krs: allKrs, deletedOkrIds } = useMetas();
  const viewProfile = useMetasViewProfile();
  const canManageOkr = canCloseOkr(viewProfile, okr, cycleOkrs);
  const canEdit = canEditOkr(viewProfile, okr);

  const isTeam = okr.ownerType === 'team';
  // Excluído (soft-delete) e encerrado (active:false) são estados distintos ·
  // badges mutuamente exclusivos (Excluído tem prioridade sobre Encerrado).
  const isExcluded = deletedOkrIds.has(okr.id);
  const isClosed = !okr.active;
  const isClosedOnly = isClosed && !isExcluded;
  const okrComplete = isOkrComplete(okr);
  const progress = calculateOKRProgress(okr.id, allKrs);
  const hasSurplus = okrTreeHasSurplus(okr.id, cycleOkrs, allKrs);
  const responsibleLabel = okr.responsible ?? okr.owner;

  // Esconde do RENDER os KRs de topo excluídos (soft-delete) fora da janela/toggle ·
  // seguem em cycleKrs pro cálculo, mas não aparecem na árvore.
  const okrKrs = cycleKrs.filter(
    kr =>
      kr.okrId === okr.id &&
      !kr.parentKrId &&
      isKrVisible(kr) &&
      !(props.isKrHidden?.(kr) ?? false),
  );
  const teamChildren = !isTeam
    ? cycleOkrs.filter(
        o =>
          o.parentOkrId === okr.id &&
          o.ownerType === 'team' &&
          isOkrVisible(o) &&
          !(props.isOkrHidden?.(o) ?? false),
      )
    : [];

  // Estado de expansão inicializado do store (sobrevive ao desmonte · troca
  // Atual↔Nova) e persistido de volta pelo effect abaixo.
  const [krsExpanded, setKrsExpanded] = useState(() => getOkrExpand(okr.id).krs);
  const [teamsExpanded, setTeamsExpanded] = useState(() => getOkrExpand(okr.id).teams);
  const [descOpen, setDescOpen] = useState(() => getOkrExpand(okr.id).desc);
  const [creatingKr, setCreatingKr] = useState(false);
  const [creatingTeamOkr, setCreatingTeamOkr] = useState(false);

  // Sincroniza o estado de expansão no store (efeito externo, não setState).
  useEffect(() => {
    setOkrExpand(okr.id, { krs: krsExpanded, teams: teamsExpanded, desc: descOpen });
  }, [okr.id, krsExpanded, teamsExpanded, descOpen]);

  const guardWrite = (action: () => void) => () => {
    if (disabled) {
      onBlockedWrite?.();
      return;
    }
    action();
  };

  // Clicar no header do card de OKR:
  //  - Card incompleto (stub do quick-add) → reabre a edição pra completar.
  //  - OKR de Time → abre o modal de detalhe (o clique no card é a entrada
  //    principal pro detalhe; a descrição fica acessível pelo modal).
  //  - OKR de Org → alterna a Descrição inline (comportamento mantido).
  const handleHeaderActivate = () => {
    if (!okrComplete && canEdit && !isClosed && !isExcluded) {
      guardWrite(() => onEditOkr(okr))();
      return;
    }
    if (isTeam) {
      onOpenOkrDetail?.(okr);
      return;
    }
    setDescOpen(prev => !prev);
  };

  const menuItems = isExcluded
    ? canManageOkr
      ? [{ id: 'restore', label: 'Restaurar OKR', onSelect: guardWrite(() => restoreOKR(okr.id)) }]
      : []
    : isClosed
    ? canManageOkr
      ? [{ id: 'reopen', label: 'Reabrir OKR', onSelect: guardWrite(() => reopenOKR(okr.id)) }]
      : []
    : [
        ...(canEdit
          ? [{ id: 'edit', label: 'Editar', onSelect: guardWrite(() => onEditOkr(okr)) }]
          : []),
        {
          id: 'create-kr',
          label: 'Criar KR',
          onSelect: guardWrite(() => {
            setKrsExpanded(true);
            setCreatingKr(true);
          }),
        },
        ...(canManageOkr
          ? [{
              id: 'close',
              label: 'Encerrar OKR',
              onSelect: guardWrite(() => (onCloseOkr ? onCloseOkr(okr) : deactivateOKR(okr.id))),
            }]
          : []),
        ...(canManageOkr
          ? [{
              id: 'delete',
              label: 'Excluir',
              onSelect: guardWrite(() => onDeleteOkr(okr)),
              destructive: true,
            }]
          : []),
      ];

  // Separador "·" em vez de preposição ("de/do/da") · evita concordância de
  // gênero errada com o nome do setor seguinte (ex: "OKR · Marketing"). Usa o
  // middle dot (mesmo separador do resto do produto), leve e no peso do texto.
  const subtitle = isTeam
    ? `OKR · ${okr.sector ? getTeamLabel(okr, cycleOkrs) : 'Time'}`
    : 'OKR Organizacional';

  // Permissões de criação (mesma regra da Atual) · liberam o chip + o botão de
  // criar MESMO com 0 itens visíveis (ex: Líder de time num OKR de Org · não vê
  // os KRs, mas pode criar KR/OKR de time vinculado).
  const canAddKr = !isClosed && !isExcluded && canCreateKr(viewProfile, okr, cycleOkrs, cycleKrs);
  const canAddTeamOkr = !isTeam && !isClosed && !isExcluded && canCreateOkr(viewProfile);
  const showKrChip = okrKrs.length > 0 || canAddKr;
  const showTeamChip = !isTeam && (teamChildren.length > 0 || canAddTeamOkr);

  const bodyOpen = krsExpanded;
  const teamsOpen = teamsExpanded;
  // Card "aberto" (descrição/KRs/times expandidos) · usado só pro respiro extra
  // abaixo dos cards de Org (parentBlockOpen).
  const isOpen = descOpen || krsExpanded || teamsExpanded;

  const card = (
    <div
      className={`${styles.okrCard} ${isTeam ? styles.okrTeam : styles.okrOrg} ${isClosed || isExcluded ? styles.okrCardClosed : ''} ${props.isOkrFading?.(okr.id) ? styles.preservedLeaving : ''}`.trim().replace(/\s+/g, ' ')}
    >
      <div
        role="button"
        tabIndex={0}
        className={styles.okrHeader}
        onClick={handleHeaderActivate}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleHeaderActivate();
          }
        }}
      >
        <span className={styles.okrIcon}>
          <Target size={isTeam ? 16 : 18} strokeWidth={2} aria-hidden="true" />
        </span>
        <div className={styles.okrText}>
          <p className={styles.okrTitle}>{okr.title}</p>
          <div className={styles.subtitleRow}>
            <span className={styles.okrSubtitle}>{subtitle}</span>
            {hasSurplus && <SurplusBadge variant="contains" />}
            {isClosedOnly && (
              <span className={styles.closedBadge}>
                <Flag size={10} strokeWidth={2.2} aria-hidden="true" />
                Encerrado
              </span>
            )}
            {isExcluded && (
              <span className={styles.excludedBadge}>
                <Trash2 size={10} strokeWidth={2.2} aria-hidden="true" />
                Excluído
              </span>
            )}
          </div>
        </div>
        <div className={styles.headerRight}>
          <Tooltip text={`Responsável: ${responsibleLabel}`} side="top">
            <span>
              <Avatar
                size="sm"
                src={getAvatarUrl(responsibleLabel)}
                initials={getInitials(responsibleLabel)}
                alt={responsibleLabel}
                ring
              />
            </span>
          </Tooltip>
          <div className={styles.progressSlot}>
            <MiniProgress
              value={progress}
              label={`${progress}%`}
              tone={isTeam ? 'team' : 'brand'}
              labelWeight={600}
              labelColor="var(--sl-text-primary)"
            />
          </div>
          {menuItems.length > 0 ? (
            <div onClick={event => event.stopPropagation()}>
              <DropdownMenu items={menuItems} />
            </div>
          ) : (
            <span className={styles.menuSpacer} aria-hidden="true" />
          )}
        </div>
      </div>

      {/* Descrição controlada por `descOpen` · descolapsar um chip a abre
          (setDescOpen(true) nos handlers), e o clique no header a alterna/esconde
          mesmo com os chips abertos. */}
      {descOpen && okr.description && (
        <div className={styles.okrDescription}>
          <p className={styles.okrDescriptionLabel}>Descrição</p>
          <p className={styles.okrDescriptionText}>{okr.description}</p>
        </div>
      )}

      {bodyOpen && (
        <div className={styles.okrBody}>
          {okrKrs.map(kr => (
            <TreeKrRow
              key={kr.id}
              kr={kr}
              okrs={cycleOkrs}
              krs={cycleKrs}
              variant={isTeam ? 'kr-team' : 'kr'}
              selectedKrIds={selectedKrIds}
              toggleKrSelection={toggleKrSelection}
              onEditKr={props.onEditKr}
              onEditChildKr={props.onEditChildKr}
              onDeleteKr={props.onDeleteKr}
              onDeleteChildKr={props.onDeleteChildKr}
              onCloseKr={props.onCloseKr}
              onCloseChildKr={props.onCloseChildKr}
              onCreateChildKrFromInline={props.onCreateChildKrFromInline}
              onOpenKrDetail={props.onOpenKrDetail}
              isKrVisible={isKrVisible}
              isKrHidden={props.isKrHidden}
              isKrFading={props.isKrFading}
              disabled={disabled}
              onBlockedWrite={onBlockedWrite}
            />
          ))}
          {creatingKr && !disabled && (
            <div className={styles.quickAddWrap}>
              <QuickAddInline
                placeholder="Nome do Key Result..."
                surface="plain"
                onSave={title => {
                  setCreatingKr(false);
                  onCreateKrFromInline?.(okr.id, title);
                }}
                onCancel={() => setCreatingKr(false)}
              />
            </div>
          )}
          {!creatingKr && !isClosed && !isExcluded && canCreateKr(viewProfile, okr, cycleOkrs, cycleKrs) && (
            <button
              type="button"
              className={`${styles.createRow} ${styles.createKr}`}
              onClick={guardWrite(() => {
                setKrsExpanded(true);
                setCreatingKr(true);
              })}
            >
              <Plus size={15} strokeWidth={2} aria-hidden="true" />
              Criar Key Result
            </button>
          )}
        </div>
      )}

      <div className={styles.okrActions}>
        {showKrChip && (
          <button
            type="button"
            className={`${styles.toggleChip} ${styles.chipKrs} ${krsExpanded ? styles.toggleChipOpen : ''}`.trim()}
            aria-expanded={krsExpanded}
            onClick={() => {
              // Expandir abre a descrição junto (o clique no header a esconde).
              // Acordeão · abrir os KRs fecha os OKRs de time (exclusão mútua).
              // Colapsar volta ao repouso · esconde a descrição e o card assume
              // a cor de repouso (isOpen = false).
              if (!krsExpanded) {
                setTeamsExpanded(false);
                setDescOpen(true);
                setKrsExpanded(true);
              } else {
                setKrsExpanded(false);
                setDescOpen(false);
              }
            }}
          >
            {okrKrs.length} {okrKrs.length === 1 ? 'KR' : 'KRs'}
            <ChevronDown size={12} strokeWidth={2} className={styles.toggleChevron} aria-hidden="true" />
          </button>
        )}
        {showTeamChip && (
          <button
            type="button"
            className={`${styles.toggleChip} ${styles.chipTeams} ${teamsExpanded ? styles.toggleChipOpen : ''}`.trim()}
            aria-expanded={teamsExpanded}
            onClick={() => {
              // Expandir abre a descrição junto (o clique no header a esconde).
              // Acordeão · abrir os OKRs de time fecha os KRs (exclusão mútua).
              // Colapsar volta ao repouso · esconde a descrição e o card assume
              // a cor de repouso (isOpen = false).
              if (!teamsExpanded) {
                setKrsExpanded(false);
                setDescOpen(true);
                setTeamsExpanded(true);
              } else {
                setTeamsExpanded(false);
                setDescOpen(false);
              }
            }}
          >
            {teamChildren.length} {teamChildren.length === 1 ? 'OKR de time' : 'OKRs de time'}
            <ChevronDown size={12} strokeWidth={2} className={styles.toggleChevron} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );

  if (isTeam || nested) {
    return card;
  }

  // Org · card + OKRs de Time aninhados abaixo (badge "Vinculado a" + spine).
  return (
    <div className={`${styles.parentBlock} ${isOpen ? styles.parentBlockOpen : ''}`.trim()}>
      {card}
      {teamsOpen && (
        <>
          {/* Só os wraps ficam no teamChildren · assim a spine (linha-guia por
              wrap) termina exatamente no conector do último card de time. */}
          <div className={styles.teamChildren}>
            {teamChildren.map(team => (
              <div key={team.id} className={styles.okrTimeWrap}>
                <TreeOkrCard {...props} okr={team} nested />
              </div>
            ))}
            {/* Input de criação no MESMO wrap dos cards de time (okrTimeWrap) ·
                herda a indentação/largura e a linha-guia (spine) conectada, como
                se fosse o próximo card de time. */}
            {creatingTeamOkr && !disabled && (
              <div className={styles.okrTimeWrap}>
                <QuickAddInline
                  placeholder="Nome do OKR de Time..."
                  surface="plain"
                  flush
                  onSave={title => {
                    setCreatingTeamOkr(false);
                    onCreateTeamOkrFromInline?.(okr.id, okr.cycleId, title);
                  }}
                  onCancel={() => setCreatingTeamOkr(false)}
                />
              </div>
            )}
          </div>
          {!creatingTeamOkr && !isClosed && !isExcluded && canCreateOkr(viewProfile) && (
            <button
              type="button"
              className={`${styles.createRow} ${styles.createTeamOkr}`}
              onClick={guardWrite(() => setCreatingTeamOkr(true))}
            >
              <Plus size={15} strokeWidth={2} aria-hidden="true" />
              Criar OKR de Time vinculado
            </button>
          )}
        </>
      )}
    </div>
  );
}
