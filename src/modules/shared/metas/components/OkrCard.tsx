import { useEffect, useState } from 'react';
import { Avatar, DropdownMenu, SegmentedControl, Tooltip } from '@smartleader/ui';
import { ChevronRight, Plus, Target, Users } from 'lucide-react';
import type { KeyResult, OKR } from '../types';
import { calculateOKRProgress, okrTreeHasSurplus } from '../logic/progress';
import { isOkrComplete } from '../logic/completeness';
import { getAvatarUrl } from '../logic/avatars';
import { getTeamLabel } from '../logic/teams';
import { getInitials } from '../logic/format';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import { canCloseOkr, canCreateKr, canCreateOkr, canEditOkr } from '../logic/visibility';
import InlineKrForm from './forms/InlineKrForm';
import InlineTeamOkrForm from './forms/InlineTeamOkrForm';
import QuickAddInline from './forms/QuickAddInline';
import KrRow from './KrRow';
import KrsPill from './KrsPill';
import MiniProgress from './MiniProgress';
import SubsectionHeader from './SubsectionHeader';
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
  const { version } = useMetasOkrVersion();
  const viewProfile = useMetasViewProfile();
  // Encerrar/Excluir OKR · Admin, criador (responsável), ou Líder com OKR no subtree.
  const canManageOkr = canCloseOkr(viewProfile, okr, cycleOkrs);
  // Editar · só Admin e Responsável (regra mais estrita que encerrar/excluir).
  const canEdit = canEditOkr(viewProfile, okr);
  // V3 herda o visual da V2 · V4 tem renderização própria · V5 herda layout V4
  const isV2 = version === 'v2' || version === 'v3';
  const isV4 = version === 'v4' || version === 'v5' || version === 'v6' || version === 'v7';
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const isV6 = version === 'v6';
  const isV7 = version === 'v7';
  const [creatingKr, setCreatingKr] = useState(false);
  const [creatingTeamOkr, setCreatingTeamOkr] = useState(false);
  // V5 · seção "KRs" aninhada · toggle expand/collapse · default aberto. Em V7 (A do
  // A/B) o estado vem do store de sessão pra sobreviver ao alternar A↔B (igual à B).
  const [krsSectionExpanded, setKrsSectionExpanded] = useState(() =>
    isV7 ? getOkrCardExpand(okr.id).krs : true,
  );
  // V5 · seção "OKRs DO TIME" aninhada · toggle expand/collapse · default aberto (mesmo store em V7).
  const [teamSectionExpanded, setTeamSectionExpanded] = useState(() =>
    isV7 ? getOkrCardExpand(okr.id).teams : true,
  );
  // V6 · aba ativa do body do OKR pai · substitui as pills-toggle de V5
  const [activeCardTab, setActiveCardTab] = useState<'krs' | 'team'>('krs');

  // V7 (A do A/B) · persiste o expand das seções no store de sessão pra sobreviver
  // ao desmonte do card ao alternar A↔B (write externo · não é setState).
  useEffect(() => {
    if (!isV7) return;
    setOkrCardExpand(okr.id, { krs: krsSectionExpanded, teams: teamSectionExpanded });
  }, [isV7, okr.id, krsSectionExpanded, teamSectionExpanded]);

  const isTeam = okr.ownerType === 'team';
  // OKR encerrado · renderiza esmaecido e read-only (só "Reabrir" no menu). Aparece
  // na árvore apenas com o toggle "Mostrar encerrados" ligado (card OKR V2 · CRUD).
  const isClosed = !okr.active;
  const isSelected = selectedOkrIds.has(okr.id);
  const okrComplete = isOkrComplete(okr);
  // V7 · OKR de Time se comporta como KR: box abre o modal de detalhe, a seta
  // expande os KRs. OKR de Org mantém o expand inline (com a Descrição).
  const opensDetailModal = isV7 && isTeam && Boolean(onOpenOkrDetail);
  // V7 · card incompleto (criado inline, sem dados preenchidos) · clicar reabre
  // a edição pra terminar de preencher. Completo (ou outras versões) · expande/detalha.
  const handleHeaderActivate = () => {
    // V7 · card incompleto + tem permissão · reabre edit pra completar.
    // Sem permissão (ou encerrado · read-only) · cai pro detalhe/expand.
    if (isV7 && !okrComplete && canEdit && !isClosed) {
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
  // V5 aninha OKRs de Time dentro do pai (igual V1/V2/V3) · só V4 puro mantém seção separada
  const isV4Strict = version === 'v4';
  const teamChildren = !isTeam && !isV4Strict
    ? cycleOkrs.filter(o => o.parentOkrId === okr.id && o.ownerType === 'team' && isOkrVisible(o))
    : [];
  // Breadcrumb do pai só aparece em V4 puro · em V5 aninhado o título do pai já está acima
  const parentOkrTitle = isV4 && isTeam && okr.parentOkrId && !nested
    ? cycleOkrs.find(o => o.id === okr.parentOkrId)?.title
    : undefined;
  // V6 · abas controlam a seção visível · team OKR (sem sub-times) mostra KRs direto
  const showKrsContent = isV6 ? (isTeam || activeCardTab === 'krs') : (!isV5 || krsSectionExpanded);
  const showTeamContent = isV6 ? activeCardTab === 'team' : (!isV5 || teamSectionExpanded);
  const responsibleLabel = okr.responsible ?? okr.owner;
  // V7 · OKR de Time exibe o time/área dono (sector) como chip na linha de meta.
  const showTeamTag = isV7 && isTeam && Boolean(okr.sector);
  const metaParts: string[] = [];
  if (teamChildren.length > 0) {
    metaParts.push(`${teamChildren.length} ${teamChildren.length === 1 ? 'OKR' : 'OKRs'}`);
  }
  if (okrKrs.length > 0) {
    metaParts.push(`${okrKrs.length} ${okrKrs.length === 1 ? 'KR' : 'KRs'}`);
  }

  return (
    <div
      className={`${hierarchyStyles.okrCard} ${isClosed ? hierarchyStyles.okrCardClosed : ''} ${isV7 && !isTeam && !nested ? hierarchyStyles.okrCardOrg : ''} ${isV4 ? hierarchyStyles.okrCardRowV4 : ''} ${isSelected && !nested ? hierarchyStyles.okrCardSelected : ''} ${nested ? hierarchyStyles.okrCardNested : ''} ${nested && isV2 ? hierarchyStyles.okrCardNestedV2 : ''} ${nested && isV2 ? hierarchyStyles.okrCardNestedElevated : ''} ${!nested && isV2 ? hierarchyStyles.okrCardElevated : ''}`.trim().replace(/\s+/g, ' ')}
    >
      <div
        role="button"
        tabIndex={0}
        className={`${hierarchyStyles.okrCardHeader} ${isSelected ? hierarchyStyles.okrCardHeaderSelected : ''} ${isSelected && isTeam ? hierarchyStyles.okrCardHeaderSelectedTeam : ''} ${isSelected && isV5 ? hierarchyStyles.okrCardHeaderSelectedV5 : ''}`.trim().replace(/\s+/g, ' ')}
        onClick={handleHeaderActivate}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleHeaderActivate();
          }
        }}
      >
        <div className={hierarchyStyles.okrCardHeaderLeft}>
          {(!isV5 || okrKrs.length > 0 || teamChildren.length > 0 || opensDetailModal) && (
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
        <MiniProgress value={progress} label={`${progress}%`} tone={isV4 && isTeam ? 'team' : 'brand'} />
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
                        setActiveCardTab('krs');     // V6 · aba KRs
                        setKrsSectionExpanded(true); // V5 · expande seção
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
        <div className={`${hierarchyStyles.okrCardBody} ${isV2 ? hierarchyStyles.okrCardBodyV2 : ''}`.trim()}>
          {/* V6 · abas KRs / OKR de Time substituem as pills-toggle de V5 · só no OKR pai */}
          {isV6 && !isTeam && (
            <div className={hierarchyStyles.tabBarV6}>
              <SegmentedControl
                value={activeCardTab}
                onChange={setActiveCardTab}
                ariaLabel="Abas do OKR"
                options={[
                  {
                    value: 'krs',
                    label: (
                      <>
                        KRs <span className={hierarchyStyles.tabCount}>{okrKrs.length}</span>
                      </>
                    ),
                  },
                  {
                    value: 'team',
                    label: (
                      <>
                        OKR de Time{' '}
                        <span className={hierarchyStyles.tabCount}>{teamChildren.length}</span>
                      </>
                    ),
                  },
                ]}
              />
            </div>
          )}
          {/* V7 · ao expandir o OKR (Org ou Time) mostra a Observação da criação,
              evitando um modal só pra isso. Vale pra todos os perfis. */}
          {((!isV2 && !isV4) || isV7) && okr.description && (
            <div
              className={`${hierarchyStyles.descriptionBlock} ${
                isV2 ? hierarchyStyles.descriptionBlockV2 : ''
              }`.trim()}
            >
              <p className={hierarchyStyles.descriptionLabel}>Descrição</p>
              <p className={hierarchyStyles.descriptionText}>{okr.description}</p>
            </div>
          )}

          {!isV2 && !isV4 && <SubsectionHeader count={okrKrs.length} label="KRs" emphasized={isV2} />}
          {/* V5 · pill azul "KRs" com chevron · toggle expand/collapse das KR rows (V6 usa abas) */}
          {isV5 && !isV6 && okrKrs.length > 0 && (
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
            isV5 ? (
              <QuickAddInline
                placeholder="Nome do Key Result..."
                onSave={title => {
                  if (isV7 && onCreateKrFromInline) {
                    // V7 · não persiste nada · só abre modal pré-preenchido.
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
            ) : (
              <InlineKrForm okrId={okr.id} onClose={() => setCreatingKr(false)} />
            )
          )}
          {showKrsContent && !creatingKr && !isClosed && canCreateKr(viewProfile, okr, cycleOkrs, cycleKrs) && (
            <div className={`${isV2 ? hierarchyStyles.inlineCreateNarrowV2 : isV7 ? hierarchyStyles.indentCreateKrV5 : isV5 ? hierarchyStyles.indentKr : isTeam ? hierarchyStyles.indentKrTeam : hierarchyStyles.indentKr} ${hierarchyStyles.inlineCreate}`}>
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
              {!isV2 && !isV4 && (
                <SubsectionHeader
                  count={teamChildren.length}
                  label="OKRs do Time"
                  tone={isV2 ? 'strong' : 'default'}
                  emphasized={isV2}
                />
              )}
              {/* V5 · pill roxa "OKRs DO TIME" com chevron · toggle expand/collapse da lista aninhada
                  · variante Flush · sem cascata · alinhada com a borda esquerda do header (V6 usa abas) */}
              {isV5 && !isV6 && teamChildren.length > 0 && (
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
                (isV2 || isV5 ? (
                  teamChildren.map(team => (
                    <OkrCard key={team.id} {...props} okr={team} nested />
                  ))
                ) : (
                  <div className={hierarchyStyles.subOkrList}>
                    {teamChildren.map(team => (
                      <OkrCard key={team.id} {...props} okr={team} nested />
                    ))}
                  </div>
                ))}
              {showTeamContent && creatingTeamOkr && !disabled && (
                isV5 ? (
                  <QuickAddInline
                    placeholder="Nome do OKR de Time..."
                    onSave={title => {
                      if (isV7 && onCreateTeamOkrFromInline) {
                        // V7 · não persiste nada · só abre modal pré-preenchido.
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
                ) : (
                  <InlineTeamOkrForm
                    cycleId={okr.cycleId}
                    parentOkrId={okr.id}
                    onClose={() => setCreatingTeamOkr(false)}
                  />
                )
              )}
              {showTeamContent && !creatingTeamOkr && !isClosed && canCreateOkr(viewProfile) && (
                <div className={`${isV2 ? hierarchyStyles.inlineCreateNarrowV2 : hierarchyStyles.indentKr} ${hierarchyStyles.inlineCreate}`}>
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
