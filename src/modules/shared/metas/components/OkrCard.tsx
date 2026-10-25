import { useEffect, useState } from 'react';
import { Avatar, DropdownMenu, Tooltip } from '@smartleader/ui';
import { ChevronRight, Plus, Target, Users } from 'lucide-react';
import type { KeyResult, OKR } from '../types';
import { calculateOKRProgress, okrTreeHasSurplus } from '../logic/progress';
import { isOkrComplete } from '../logic/completeness';
import { getAvatarUrl } from '../logic/avatars';
import { getTeamLabel } from '../logic/teams';
import { getInitials } from '../logic/format';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import { canCloseOkr, canCreateKr, canCreateOkr, canEditOkr } from '../logic/visibility';
import QuickAddInline from './forms/QuickAddInline';
import KrRow from './KrRow';
import KrsPill from './KrsPill';
import MiniProgress from './MiniProgress';
import SurplusBadge from './SurplusBadge';
import TeamOkrPill from './TeamOkrPill';
import { getOkrCardExpand, setOkrCardExpand } from './okrCardExpandStore';
import hierarchyStyles from '../styles/hierarchy.module.css';

interface OkrCardProps {
  okr: OKR;
  cycleOkrs: OKR[];
  cycleKrs: KeyResult[];
  selectedOkrIds: Set<string>;
  toggleOkrSelection: (id: string) => void;
  selectedKrIds: Set<string>;
  toggleKrSelection: (id: string) => void;
  isOkrVisible: (okr: OKR) => boolean;
  isKrVisible: (kr: KeyResult) => boolean;
  onEditOkr: (okr: OKR) => void;
  onDeleteOkr: (okr: OKR) => void;
  /* Roteia "Encerrar OKR" para um modal de confirmação (handler na tab). */
  onCloseOkr?: (okr: OKR) => void;
  onEditKr: (kr: KeyResult) => void;
  onDeleteKr: (kr: KeyResult) => void;
  /* Roteia "Encerrar KR" para um modal de confirmação. */
  onCloseKr?: (kr: KeyResult) => void;
  onEditChildKr: (kr: KeyResult) => void;
  onDeleteChildKr: (kr: KeyResult) => void;
  onCloseChildKr?: (kr: KeyResult) => void;
  /* V7 · quick-add inline · abre modal pré-preenchido sem persistir.
     Cancelar o modal não deixa órfão. */
  onCreateKrFromInline?: (okrId: string, title: string) => void;
  onCreateChildKrFromInline?: (parentKrId: string, okrId: string, title: string) => void;
  onCreateTeamOkrFromInline?: (parentOkrId: string, cycleId: string, title: string) => void;
  /* V5 · clique no row de KR abre modal de detalhe · undefined em outras versões */
  onOpenKrDetail?: (kr: KeyResult) => void;
  /* V7 · clique no box do OKR de Time abre o modal de detalhe (seta expande) */
  onOpenOkrDetail?: (okr: OKR) => void;
  nested?: boolean;
  disabled?: boolean;
  onBlockedWrite?: () => void;
}

export default function OkrCard(props: OkrCardProps) {
  const {
    okr,
    cycleOkrs,
    cycleKrs,
    selectedOkrIds,
    toggleOkrSelection,
    selectedKrIds,
    toggleKrSelection,
    isOkrVisible,
    isKrVisible,
    onEditOkr,
    onDeleteOkr,
    onCloseOkr,
    onEditKr,
    onDeleteKr,
    onCloseKr,
    onEditChildKr,
    onDeleteChildKr,
    onCloseChildKr,
    onCreateKrFromInline,
    onCreateChildKrFromInline,
    onCreateTeamOkrFromInline,
    onOpenKrDetail,
    onOpenOkrDetail,
    nested = false,
    disabled = false,
    onBlockedWrite,
  } = props;

  // Ciclo encerrado · qualquer escrita pede reabertura em vez de executar.
  const guardWrite = (action: () => void) => () => {
    if (disabled) {
      onBlockedWrite?.();
      return;
    }
    action();
  };

  const { deactivateOKR, reopenOKR, addKR, addOKR, krs: allKrs } = useMetas();
  const viewProfile = useMetasViewProfile();
  // Encerrar/Excluir OKR · Admin, criador (responsável), ou Líder com OKR no subtree.
  const canManageOkr = canCloseOkr(viewProfile, okr, cycleOkrs);
  // Editar · só Admin e Responsável (regra mais estrita que encerrar/excluir).
  const canEdit = canEditOkr(viewProfile, okr);
  const [creatingKr, setCreatingKr] = useState(false);
  const [creatingTeamOkr, setCreatingTeamOkr] = useState(false);
  // Seção "KRs" aninhada · toggle expand/collapse · o estado vem do store de sessão
  // pra sobreviver ao alternar A↔B (igual à apresentação Nova).
  const [krsSectionExpanded, setKrsSectionExpanded] = useState(
    () => getOkrCardExpand(okr.id).krs,
  );
  // Seção "OKRs DO TIME" aninhada · toggle expand/collapse · mesmo store.
  const [teamSectionExpanded, setTeamSectionExpanded] = useState(
    () => getOkrCardExpand(okr.id).teams,
  );

  // Persiste o expand das seções no store de sessão pra sobreviver ao desmonte do
  // card ao alternar A↔B (write externo · não é setState).
  useEffect(() => {
    setOkrCardExpand(okr.id, { krs: krsSectionExpanded, teams: teamSectionExpanded });
  }, [okr.id, krsSectionExpanded, teamSectionExpanded]);

  const isTeam = okr.ownerType === 'team';
  // OKR encerrado · renderiza esmaecido e read-only (só "Reabrir" no menu). Aparece
  // na árvore apenas com o toggle "Mostrar encerrados" ligado (card OKR V2 · CRUD).
  const isClosed = !okr.active;
  const isSelected = selectedOkrIds.has(okr.id);
  const okrComplete = isOkrComplete(okr);
  // OKR de Time se comporta como KR: box abre o modal de detalhe, a seta
  // expande os KRs. OKR de Org mantém o expand inline (com a Descrição).
  const opensDetailModal = isTeam && Boolean(onOpenOkrDetail);
  // Card incompleto (criado inline, sem dados preenchidos) · clicar reabre
  // a edição pra terminar de preencher. Completo · expande/detalha.
  const handleHeaderActivate = () => {
    // Card incompleto + tem permissão · reabre edit pra completar.
    // Sem permissão (ou encerrado · read-only) · cai pro detalhe/expand.
    if (!okrComplete && canEdit && !isClosed) {
      guardWrite(() => onEditOkr(okr))();
      return;
    }
    if (opensDetailModal) {
      onOpenOkrDetail!(okr);
      return;
    }
    toggleOkrSelection(okr.id);
  };
  // Progresso conta KRs ativos E encerrados deste OKR (resultado congelado segue
  // contabilizado) · usa a base completa (`allKrs`), não a lista de visibilidade que
  // esconde encerrados com o toggle. O filtro por okrId isola este OKR.
  const progress = calculateOKRProgress(okr.id, allKrs);
  // Superávit propaga de baixo pra cima · acende se este OKR (ou um OKR de Time
  // descendente) tem KR com resultado acima da meta. Base completa (allKrs), igual ao progresso.
  const hasSurplus = okrTreeHasSurplus(okr.id, cycleOkrs, allKrs);
  const okrKrs = cycleKrs.filter(kr => kr.okrId === okr.id && !kr.parentKrId && isKrVisible(kr));
  // OKRs de Time ficam aninhados dentro do pai.
  const teamChildren = !isTeam
    ? cycleOkrs.filter(o => o.parentOkrId === okr.id && o.ownerType === 'team' && isOkrVisible(o))
    : [];
  // Aninhado, o título do pai já está acima · breadcrumb só no card solto.
  const parentOkrTitle = isTeam && okr.parentOkrId && !nested
    ? cycleOkrs.find(o => o.id === okr.parentOkrId)?.title
    : undefined;
  const showKrsContent = krsSectionExpanded;
  const showTeamContent = teamSectionExpanded;
  const responsibleLabel = okr.responsible ?? okr.owner;
  // OKR de Time exibe o time/área dono (sector) como chip na linha de meta.
  const showTeamTag = isTeam && Boolean(okr.sector);
  const metaParts: string[] = [];
  if (teamChildren.length > 0) {
    metaParts.push(`${teamChildren.length} ${teamChildren.length === 1 ? 'OKR' : 'OKRs'}`);
  }
  if (okrKrs.length > 0) {
    metaParts.push(`${okrKrs.length} ${okrKrs.length === 1 ? 'KR' : 'KRs'}`);
  }

  return (
    <div
      className={`${hierarchyStyles.okrCard} ${isClosed ? hierarchyStyles.okrCardClosed : ''} ${!isTeam && !nested ? hierarchyStyles.okrCardOrg : ''} ${hierarchyStyles.okrCardRowV4} ${isSelected && !nested ? hierarchyStyles.okrCardSelected : ''} ${nested ? hierarchyStyles.okrCardNested : ''}`.trim().replace(/\s+/g, ' ')}
    >
      <div
        role="button"
        tabIndex={0}
        className={`${hierarchyStyles.okrCardHeader} ${isSelected ? hierarchyStyles.okrCardHeaderSelected : ''} ${isSelected && isTeam ? hierarchyStyles.okrCardHeaderSelectedTeam : ''} ${isSelected ? hierarchyStyles.okrCardHeaderSelectedV5 : ''}`.trim().replace(/\s+/g, ' ')}
        onClick={handleHeaderActivate}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleHeaderActivate();
          }
        }}
      >
        <div className={hierarchyStyles.okrCardHeaderLeft}>
          {(okrKrs.length > 0 || teamChildren.length > 0 || opensDetailModal) && (
            opensDetailModal ? (
              <button
                type="button"
                className={hierarchyStyles.chevronButton}
                aria-label={isSelected ? 'Colapsar' : 'Expandir'}
                aria-expanded={isSelected}
                onClick={event => {
                  event.stopPropagation();
                  toggleOkrSelection(okr.id);
                }}
              >
                <ChevronRight
                  className={`${hierarchyStyles.chevron} ${isSelected ? hierarchyStyles.chevronOpen : ''}`}
                  aria-hidden="true"
                />
              </button>
            ) : (
              <ChevronRight
                className={`${hierarchyStyles.chevron} ${isSelected ? hierarchyStyles.chevronOpen : ''}`}
                aria-hidden="true"
              />
            )
          )}
          <span
            className={`${hierarchyStyles.okrIcon} ${isTeam ? hierarchyStyles.okrIconTeam : hierarchyStyles.okrIconOrg}`}
          >
            <Target size={16} strokeWidth={2} aria-hidden="true" />
          </span>
          <div className={hierarchyStyles.okrTitleBlock}>
            {parentOkrTitle && (
              <p className={hierarchyStyles.teamBreadcrumbV4}>{parentOkrTitle}</p>
            )}
            <p className={hierarchyStyles.okrTitle}>{okr.title}</p>
            {(hasSurplus || showTeamTag || metaParts.length > 0) && (
              <div className={hierarchyStyles.okrMetaRow}>
                {hasSurplus && <SurplusBadge variant="contains" />}
                {showTeamTag && (
                  <span className={hierarchyStyles.okrTeamTag}>
                    <Users size={11} strokeWidth={2} aria-hidden="true" />
                    {getTeamLabel(okr, cycleOkrs)}
                  </span>
                )}
                {metaParts.length > 0 && (
                  <span className={hierarchyStyles.okrSubMeta}>{metaParts.join(' • ')}</span>
                )}
              </div>
            )}
          </div>
        </div>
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
        <MiniProgress value={progress} label={`${progress}%`} tone={isTeam ? 'team' : 'brand'} />
        <div onClick={event => event.stopPropagation()}>
          <DropdownMenu
            items={
              isClosed
                ? // Encerrado · read-only · única ação é reabrir (se tiver permissão).
                  canManageOkr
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
                        /* Garante que o card esteja expandido pra mostrar o form/quick-add inline.
                           Não usa toggle binário (que fecharia se já estivesse aberto). */
                        if (!selectedOkrIds.has(okr.id)) toggleOkrSelection(okr.id);
                        setKrsSectionExpanded(true); // expande a seção de KRs
                        setCreatingKr(true);
                      }),
                    },
                    ...(canManageOkr
                      ? [{
                          id: 'close',
                          label: 'Encerrar OKR',
                          onSelect: guardWrite(() =>
                            onCloseOkr ? onCloseOkr(okr) : deactivateOKR(okr.id),
                          ),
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
                  ]
            }
          />
        </div>
      </div>

      {isSelected && (
        <div className={hierarchyStyles.okrCardBody}>
          {/* Ao expandir o OKR (Org ou Time) mostra a Observação da criação,
              evitando um modal só pra isso. Vale pra todos os perfis. */}
          {okr.description && (
            <div className={hierarchyStyles.descriptionBlock}>
              <p className={hierarchyStyles.descriptionLabel}>Descrição</p>
              <p className={hierarchyStyles.descriptionText}>{okr.description}</p>
            </div>
          )}

          {/* Pill azul "KRs" com chevron · toggle expand/collapse das KR rows */}
          {okrKrs.length > 0 && (
            <button
              type="button"
              className={hierarchyStyles.teamPillRowV5}
              onClick={() => setKrsSectionExpanded(prev => !prev)}
              aria-expanded={krsSectionExpanded}
              aria-label={krsSectionExpanded ? 'Colapsar KRs' : 'Expandir KRs'}
            >
              <ChevronRight
                className={`${hierarchyStyles.chevron} ${krsSectionExpanded ? hierarchyStyles.chevronOpen : ''}`}
                aria-hidden="true"
              />
              <KrsPill team={isTeam} />
              <span className={hierarchyStyles.orgSectionCount}>{okrKrs.length}</span>
            </button>
          )}
          {showKrsContent && okrKrs.map(kr => (
            <KrRow
              key={kr.id}
              kr={kr}
              okrs={cycleOkrs}
              krs={cycleKrs}
              variant={isTeam ? 'kr-team' : 'kr'}
              selectedKrIds={selectedKrIds}
              toggleKrSelection={toggleKrSelection}
              onEditKr={onEditKr}
              onDeleteKr={onDeleteKr}
              onCloseKr={onCloseKr}
              onEditChildKr={onEditChildKr}
              onDeleteChildKr={onDeleteChildKr}
              onCloseChildKr={onCloseChildKr}
              onCreateChildKrFromInline={onCreateChildKrFromInline}
              onOpenKrDetail={onOpenKrDetail}
              isKrVisible={isKrVisible}
              disabled={disabled}
              onBlockedWrite={onBlockedWrite}
            />
          ))}
          {showKrsContent && creatingKr && !disabled && (
            <QuickAddInline
              placeholder="Nome do Key Result..."
              onSave={title => {
                if (onCreateKrFromInline) {
                  // Não persiste nada · só abre modal pré-preenchido.
                  setCreatingKr(false);
                  onCreateKrFromInline(okr.id, title);
                  return;
                }
                addKR({
                  okrId: okr.id,
                  title,
                  responsible: 'Você',
                  targetValue: 0,
                  initialValue: 0,
                  type: 'growth',
                });
                setCreatingKr(false);
              }}
              onCancel={() => setCreatingKr(false)}
            />
          )}
          {showKrsContent && !creatingKr && !isClosed && canCreateKr(viewProfile, okr, cycleOkrs, cycleKrs) && (
            <div className={`${hierarchyStyles.indentCreateKrV5} ${hierarchyStyles.inlineCreate}`}>
              <button
                type="button"
                className={hierarchyStyles.inlineCreateButton}
                onClick={guardWrite(() => {
                  setKrsSectionExpanded(true);
                  setCreatingKr(true);
                })}
              >
                <Plus size={16} strokeWidth={2} aria-hidden="true" />
                Criar Key Result
              </button>
            </div>
          )}

          {!isTeam && (
            <>
              {/* Pill roxa "OKRs DO TIME" com chevron · toggle expand/collapse da lista
                  aninhada · variante Flush · sem cascata · alinhada com a borda esquerda
                  do header */}
              {teamChildren.length > 0 && (
                <button
                  type="button"
                  className={`${hierarchyStyles.teamPillRowV5} ${hierarchyStyles.teamPillRowV5Flush}`}
                  onClick={() => setTeamSectionExpanded(prev => !prev)}
                  aria-expanded={teamSectionExpanded}
                  aria-label={teamSectionExpanded ? 'Colapsar OKRs do time' : 'Expandir OKRs do time'}
                >
                  <ChevronRight
                    className={`${hierarchyStyles.chevron} ${teamSectionExpanded ? hierarchyStyles.chevronOpen : ''}`}
                    aria-hidden="true"
                  />
                  <TeamOkrPill />
                  <span className={hierarchyStyles.orgSectionCount}>{teamChildren.length}</span>
                </button>
              )}
              {teamChildren.length > 0 &&
                showTeamContent &&
                teamChildren.map(team => (
                  <OkrCard key={team.id} {...props} okr={team} nested />
                ))}
              {showTeamContent && creatingTeamOkr && !disabled && (
                <QuickAddInline
                  placeholder="Nome do OKR de Time..."
                  onSave={title => {
                    if (onCreateTeamOkrFromInline) {
                      // Não persiste nada · só abre modal pré-preenchido.
                      setCreatingTeamOkr(false);
                      onCreateTeamOkrFromInline(okr.id, okr.cycleId, title);
                      return;
                    }
                    addOKR({
                      cycleId: okr.cycleId,
                      title,
                      owner: 'Você',
                      ownerType: 'team',
                      responsible: 'Você',
                      parentOkrId: okr.id,
                    });
                    setCreatingTeamOkr(false);
                  }}
                  onCancel={() => setCreatingTeamOkr(false)}
                />
              )}
              {showTeamContent && !creatingTeamOkr && !isClosed && canCreateOkr(viewProfile) && (
                <div className={`${hierarchyStyles.indentKr} ${hierarchyStyles.inlineCreate}`}>
                  <button
                    type="button"
                    className={hierarchyStyles.inlineCreateButton}
                    onClick={guardWrite(() => setCreatingTeamOkr(true))}
                  >
                    <Plus size={16} strokeWidth={2} aria-hidden="true" />
                    Criar OKR de Time
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
