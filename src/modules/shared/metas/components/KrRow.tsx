import { useState } from 'react';
import { ChevronRight, EyeOff, KeyRound, Plus } from 'lucide-react';
import { DropdownMenu, Tooltip } from '@smartleader/ui';
import type { KeyResult, OKR } from '../types';
import { calculateKRProgress, krTreeHasSurplus } from '../logic/progress';
import { isKrComplete } from '../logic/completeness';
import { getManagerForKr } from '../logic/managers';
import { formatKrValue, truncate, KR_TITLE_MAX_DISPLAY } from '../logic/format';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import { canCloseKr } from '../logic/visibility';
import ChildKrRow from './ChildKrRow';
import InlineChildKrForm from './forms/InlineChildKrForm';
import QuickAddInline from './forms/QuickAddInline';
import KrAvatarsWithTooltips from './KrAvatarsWithTooltips';
import KrExpandedPanel from './KrExpandedPanel';
import MiniProgress from './MiniProgress';
import SurplusBadge from './SurplusBadge';
import hierarchyStyles from '../styles/hierarchy.module.css';
import krStyles from '../styles/kr.module.css';

interface KrRowProps {
  kr: KeyResult;
  okrs: OKR[];
  krs: KeyResult[];
  variant?: 'kr' | 'kr-team';
  selectedKrIds: Set<string>;
  toggleKrSelection: (id: string) => void;
  onEditKr: (kr: KeyResult) => void;
  onEditChildKr: (kr: KeyResult) => void;
  onDeleteKr: (kr: KeyResult) => void;
  onDeleteChildKr: (kr: KeyResult) => void;
  /* Roteia "Encerrar KR" para um modal de confirmação. */
  onCloseKr?: (kr: KeyResult) => void;
  onCloseChildKr?: (kr: KeyResult) => void;
  /* V7 · quick-add inline de KR filho · abre modal pré-preenchido sem persistir. */
  onCreateChildKrFromInline?: (parentKrId: string, okrId: string, title: string) => void;
  /* V5 · clique no row abre modal de detalhe · undefined em outras versões */
  onOpenKrDetail?: (kr: KeyResult) => void;
  isKrVisible: (kr: KeyResult) => boolean;
  disabled?: boolean;
  onBlockedWrite?: () => void;
}

export default function KrRow({
  kr,
  okrs,
  krs,
  variant = 'kr',
  selectedKrIds,
  toggleKrSelection,
  onEditKr,
  onEditChildKr,
  onDeleteKr,
  onDeleteChildKr,
  onCloseKr,
  onCloseChildKr,
  onCreateChildKrFromInline,
  onOpenKrDetail,
  isKrVisible,
  disabled,
  onBlockedWrite,
}: KrRowProps) {
  const { updateKR, addKR, reopenKR, krEditRestrictedToManager } = useMetas();
  const { version } = useMetasOkrVersion();
  const viewProfile = useMetasViewProfile();
  // Encerrar/Excluir KR · Admin, criador (responsável), ou Líder via subtree/cadeia de pai.
  const canManageKr = canCloseKr(viewProfile, kr, okrs, krs);
  // Editar · segue o gate de gestão, MAS a policy "edição restrita ao Gestor" (Admin)
  // tira a edição do Colaborador. Encerrar/Excluir/Criar seguem no canManageKr.
  const canEditThisKr = canManageKr && !(krEditRestrictedToManager && viewProfile === 'collaborator');
  // V3 herda o visual da V2 · V4 cai no fallback V1 · V5 substitui painel inline por modal
  const isV2 = version === 'v2' || version === 'v3';
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const isV7 = version === 'v7';
  const [creatingChild, setCreatingChild] = useState(false);

  // Ciclo encerrado · qualquer escrita pede reabertura em vez de executar.
  const guardWrite = (action: () => void) => () => {
    if (disabled) {
      onBlockedWrite?.();
      return;
    }
    action();
  };

  const handleRowActivate = () => {
    if (isV5 && onOpenKrDetail) {
      // V7 · incompleto + pode editar · reabre edit. Sem permissão de edição · detalhe.
      if (isV7 && !isKrComplete(kr) && canEditThisKr) {
        guardWrite(() => onEditKr(kr))();
        return;
      }
      onOpenKrDetail(kr);
      return;
    }
    toggleKrSelection(kr.id);
  };

  const manager = getManagerForKr(kr, okrs, krs);
  const progress = calculateKRProgress(kr);
  // Superávit deste KR ou de algum filho · marcador propaga subindo a árvore.
  const hasSurplus = krTreeHasSurplus(kr.id, krs);
  // V5 · cascata uniforme · KRs de org e team usam o mesmo indent (48px) relativo
  // ao card pai · alinha key icons na mesma posição visual em ambos contextos.
  const indentClass = isV2
    ? ''
    : isV5
      ? hierarchyStyles.indentKr
      : variant === 'kr-team'
        ? hierarchyStyles.indentKrTeam
        : hierarchyStyles.indentKr;
  const isSelected = selectedKrIds.has(kr.id);
  // KR encerrado · read-only e esmaecido (só "Reabrir KR"). Aparece com o toggle
  // "Mostrar encerrados" ligado (card OKR V2 · CRUD de OKR).
  const isClosed = !kr.active;
  // `krs` aqui já é o `cycleKrs` pré-filtrado (active OU toggle ligado) · não refiltra
  // por active, senão os filhos encerrados sumiriam mesmo com o toggle.
  // `allChildren` = TODOS os filhos (inclui os de Visibilidade restrita que este perfil
  // não enxerga) · usado na CONTAGEM e na semântica de "KR desdobrado" (badge, progresso
  // consolidado), pra a quantidade bater com o cálculo. `children` = só os visíveis ·
  // usado pra RENDERIZAR as linhas (não vaza o KR restrito de quem não pode ver).
  const allChildren = krs.filter(c => c.parentKrId === kr.id);
  const children = allChildren.filter(isKrVisible);
  const hasChildren = allChildren.length > 0;
  const hasVisibleChildren = children.length > 0;
  const label = hasChildren
    ? `${progress}%`
    : formatKrValue(kr.currentValue, kr.targetValue, kr.unit);

  return (
    <div className={isV2 ? krStyles.krRowCardV2 : ''}>
      <div
        role="button"
        tabIndex={0}
        className={`${krStyles.krRow} ${indentClass} ${isClosed ? krStyles.krRowClosed : ''} ${isSelected ? krStyles.krRowSelected : ''}`.trim().replace(/\s+/g, ' ')}
        onClick={handleRowActivate}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleRowActivate();
          }
        }}
      >
        <div className={krStyles.krRowLeft}>
          {isV5 ? (
            hasVisibleChildren ? (
              <button
                type="button"
                aria-label={isSelected ? 'Colapsar KRs filhos' : 'Expandir KRs filhos'}
                aria-expanded={isSelected}
                className={krStyles.chevronButton}
                onClick={event => {
                  event.stopPropagation();
                  toggleKrSelection(kr.id);
                }}
              >
                <ChevronRight
                  className={`${hierarchyStyles.chevron} ${isSelected ? hierarchyStyles.chevronOpen : ''}`}
                  aria-hidden="true"
                />
              </button>
            ) : (
              /* Spacer invisível · reserva o espaço do chevron · key icon mantém posição
                 alinhada entre KRs raiz com e sem filhos (mesma cascata em org/team) */
              <span className={krStyles.chevronSpacer} aria-hidden="true" />
            )
          ) : (
            <ChevronRight
              className={`${hierarchyStyles.chevron} ${isSelected ? hierarchyStyles.chevronOpen : ''}`}
              aria-hidden="true"
            />
          )}
          <KeyRound
            className={`${krStyles.krIcon} ${variant === 'kr-team' ? krStyles.krIconTeam : krStyles.krIconRoot}`}
            aria-hidden="true"
          />
          <div>
            <p className={krStyles.krTitle} title={kr.title}>
              {truncate(kr.title, KR_TITLE_MAX_DISPLAY)}
            </p>
            {(hasSurplus || hasChildren) && (
              <div className={krStyles.krMetaRow}>
                {hasSurplus && <SurplusBadge variant={progress > 100 ? 'source' : 'contains'} />}
                {hasChildren && (
                  <span className={krStyles.krMeta}>
                    {allChildren.length} {allChildren.length === 1 ? 'KR Filho' : 'KRs Filhos'}
                  </span>
                )}
                {/* Há filhos com Visibilidade restrita que este perfil não enxerga · avisa
                    que a contagem/consolidado inclui KRs ocultos (card 86ahbgzaa · evita
                    a leitura de "conta N, mostra menos" como bug). */}
                {allChildren.length > children.length && (
                  <Tooltip
                    text="Este KR tem KRs filhos com visibilidade restrita que você não pode ver."
                    supportingText="A contagem e o progresso consolidado incluem esses KRs ocultos."
                    side="top"
                  >
                    <span
                      className={krStyles.krMeta}
                      style={{ display: 'inline-flex', alignItems: 'center', cursor: 'help' }}
                    >
                      <EyeOff size={12} aria-label="Contém KRs filhos restritos" />
                    </span>
                  </Tooltip>
                )}
              </div>
            )}
          </div>
        </div>
        <KrAvatarsWithTooltips responsible={kr.responsible} manager={manager} />
        <MiniProgress
          value={progress}
          label={label}
          tone={isV5 && variant === 'kr-team' ? 'team' : 'brand'}
        />
        <div onClick={event => event.stopPropagation()}>
          <DropdownMenu
            items={
              isClosed
                ? // Encerrado · read-only · única ação é reabrir (se tiver permissão).
                  canManageKr
                  ? [{ id: 'reopen', label: 'Reabrir KR', onSelect: guardWrite(() => reopenKR(kr.id)) }]
                  : []
                : [
                    ...(canEditThisKr
                      ? [{ id: 'edit', label: 'Editar', onSelect: guardWrite(() => onEditKr(kr)) }]
                      : []),
                    // Decompor (criar KR filho) = mesma permissão de gerir o KR ·
                    // responsável do KR pai, Admin e Gestor (canCloseKr). Card 86ahbgzaa.
                    ...(canManageKr
                      ? [{
                          id: 'create-child',
                          label: 'Criar KR filho',
                          onSelect: guardWrite(() => setCreatingChild(true)),
                        }]
                      : []),
                    ...(canManageKr
                      ? [{
                          id: 'close',
                          label: 'Encerrar KR',
                          onSelect: guardWrite(() =>
                            onCloseKr ? onCloseKr(kr) : updateKR(kr.id, { active: false }),
                          ),
                        }]
                      : []),
                    ...(canManageKr
                      ? [{
                          id: 'delete',
                          label: 'Excluir',
                          onSelect: guardWrite(() => onDeleteKr(kr)),
                          destructive: true,
                        }]
                      : []),
                  ]
            }
          />
        </div>
      </div>

      {isV5 ? (
        <>
          {isSelected && children.length > 0 && (
            <div className={isV2 ? hierarchyStyles.childKrListV2 : ''}>
              {children.map(childKr => (
                <ChildKrRow
                  key={childKr.id}
                  kr={childKr}
                  okrs={okrs}
                  krs={krs}
                  selected={selectedKrIds.has(childKr.id)}
                  onToggle={() => toggleKrSelection(childKr.id)}
                  onEdit={() => onEditChildKr(childKr)}
                  onDelete={() => onDeleteChildKr(childKr)}
                  onCloseChildKr={onCloseChildKr ? () => onCloseChildKr(childKr) : undefined}
                  onOpenKrDetail={onOpenKrDetail}
                  disabled={disabled}
                  onBlockedWrite={onBlockedWrite}
                  parentVariant={variant}
                />
              ))}
            </div>
          )}
          {creatingChild && !disabled && (
            <QuickAddInline
              placeholder="Nome do Key Result Filho..."
              onSave={title => {
                if (isV7 && onCreateChildKrFromInline) {
                  // V7 · não persiste nada · só abre modal pré-preenchido.
                  setCreatingChild(false);
                  onCreateChildKrFromInline(kr.id, kr.okrId, title);
                  return;
                }
                addKR({
                  okrId: kr.okrId,
                  parentKrId: kr.id,
                  title,
                  responsible: 'Você',
                  targetValue: 0,
                  initialValue: 0,
                  type: 'growth',
                });
                setCreatingChild(false);
              }}
              onCancel={() => setCreatingChild(false)}
            />
          )}
        </>
      ) : (
        isSelected && (
            <>
              <KrExpandedPanel kr={kr} okrs={okrs} krs={krs} disabled={disabled} onBlockedWrite={onBlockedWrite} />
              {children.length > 0 && (
                <div className={isV2 ? hierarchyStyles.childKrListV2 : ''}>
                  {children.map(childKr => (
                    <ChildKrRow
                      key={childKr.id}
                      kr={childKr}
                      okrs={okrs}
                      krs={krs}
                      selected={selectedKrIds.has(childKr.id)}
                      onToggle={() => toggleKrSelection(childKr.id)}
                      onEdit={() => onEditChildKr(childKr)}
                      onDelete={() => onDeleteChildKr(childKr)}
                      onCloseChildKr={onCloseChildKr ? () => onCloseChildKr(childKr) : undefined}
                      disabled={disabled}
                      onBlockedWrite={onBlockedWrite}
                      parentVariant={variant}
                    />
                  ))}
                </div>
              )}
              {creatingChild && (
                <InlineChildKrForm parentKr={kr} onClose={() => setCreatingChild(false)} />
              )}
              {!creatingChild && (
                <div className={`${isV2 ? hierarchyStyles.inlineCreateNarrowV2 : hierarchyStyles.indentChild} ${hierarchyStyles.inlineCreate}`}>
                  <button
                    type="button"
                    className={hierarchyStyles.inlineCreateButton}
                    onClick={guardWrite(() => setCreatingChild(true))}
                  >
                    <Plus size={16} strokeWidth={2} aria-hidden="true" />
                    Criar Key Result Filho
                  </button>
                </div>
              )}
            </>
          )
      )}
    </div>
  );
}
