import { useState } from 'react';
import { ChevronDown, EyeOff, Flag, KeyRound, Plus, Trash2 } from 'lucide-react';
import { DropdownMenu, Tooltip } from '@smartleader/ui';
import type { KeyResult, OKR } from '../../types';
import { calculateKRProgress, krTreeHasSurplus } from '../../logic/progress';
import { isKrComplete } from '../../logic/completeness';
import { getManagerForKr } from '../../logic/managers';
import { isConfidenceVisible, latestConfidence } from '../../logic/confidence';
import { formatKrValue, truncate, KR_TITLE_MAX_DISPLAY } from '../../logic/format';
import { canCloseKr, canDeleteKr, canEditKrFields } from '../../logic/visibility';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import KrAvatarsWithTooltips from '../KrAvatarsWithTooltips';
import MiniProgress from '../MiniProgress';
import SurplusBadge from '../SurplusBadge';
import ConfidencePill from '../ConfidencePill';
import QuickAddInline from '../forms/QuickAddInline';
import styles from './tree-cards.module.css';

interface TreeKrRowProps {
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
  onCloseKr?: (kr: KeyResult) => void;
  onCloseChildKr?: (kr: KeyResult) => void;
  onCreateChildKrFromInline?: (parentKrId: string, okrId: string, title: string) => void;
  onOpenKrDetail?: (kr: KeyResult) => void;
  isKrVisible: (kr: KeyResult) => boolean;
  /** B (Nova) · KR preservado-removido que sai da árvore · esconde só no RENDER
   *  (continua em `krs` pro cálculo de progresso/superávit do KR de origem). */
  isKrHidden?: (kr: KeyResult) => boolean;
  /** B (Nova) · KR preservado-removido na janela de saída · aplica fade antes de sumir. */
  isKrFading?: (krId: string) => boolean;
  disabled?: boolean;
  onBlockedWrite?: () => void;
}

/**
 * Linha de KR da apresentação "Nova" (tree-cards). Espelha o comportamento V7
 * do KrRow (permissões, decompor, encerrar, detalhe, superávit, sub-KRs) com o
 * markup/conectores do modelo do PO. Sub-KRs expandem via `selectedKrIds`.
 */
export default function TreeKrRow({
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
  isKrHidden,
  isKrFading,
  disabled,
  onBlockedWrite,
}: TreeKrRowProps) {
  const { updateKR, reopenKR, krEditRoles, checkIns, confidenceSettings } = useMetas();
  const viewProfile = useMetasViewProfile();
  const canManageKr = canCloseKr(viewProfile, kr, okrs, krs);
  // Excluir tem regra extra: Colaborador não exclui KR (ou subárvore) com check-in
  // registrado · Encerrar segue no canManageKr (preserva o resultado).
  const canDeleteThisKr = canDeleteKr(viewProfile, kr, okrs, krs, checkIns);
  // Papéis autorizados + trava individual + gate de gestão, na ordem · a composição
  // vive em `canEditKrFields` (mesma usada no painel de distribuição de metas).
  // Encerrar/Excluir/Criar sub-KR seguem sempre no canManageKr.
  const canEditThisKr = canEditKrFields(viewProfile, kr, okrs, krs, krEditRoles);
  const [creatingChild, setCreatingChild] = useState(false);

  const guardWrite = (action: () => void) => () => {
    if (disabled) {
      onBlockedWrite?.();
      return;
    }
    action();
  };

  const isTeam = variant === 'kr-team';
  const manager = getManagerForKr(kr, okrs, krs);
  const progress = calculateKRProgress(kr);
  const hasSurplus = krTreeHasSurplus(kr.id, krs);
  const isClosed = !kr.active;
  // Excluído (soft-delete) · sai do consolidado; marca com o ícone de lixeira.
  const isExcludedOnly = !!kr.deleted;
  // Encerrado (não excluído) · ganha a pill "Encerrado" e segue contando no consolidado.
  const isClosedOnly = isClosed && !kr.deleted;
  // Janela de saída (2s pós-exclusão) · toca o fade antes de sumir.
  const isFading = isKrFading?.(kr.id) ?? false;
  const isExpanded = selectedKrIds.has(kr.id);
  /* Pill de confiança no card é STATUS · sem borda e sem clique (a edição mora no
     modal de detalhe, onde a pill vira botão com borda). Com a feature desligada em
     Configurações ela some, a menos que o Admin tenha ligado a persistência · aí o
     último nível declarado continua à vista, congelado. */
  const confidenceVisible = isConfidenceVisible(confidenceSettings);
  const krConfidence = confidenceVisible ? latestConfidence(kr) : undefined;

  // `krs` completo alimenta o cálculo (progresso/superávit); o excluído é escondido
  // do RENDER via isKrHidden e sai do consolidado (recomputeParents ignora deletado).
  const allChildren = krs.filter(c => c.parentKrId === kr.id && !(isKrHidden?.(c) ?? false));
  const children = allChildren.filter(isKrVisible);
  const hasChildren = allChildren.length > 0;
  const label = hasChildren
    ? `${progress}%`
    : formatKrValue(kr.currentValue, kr.targetValue, kr.unit);

  const handleRowActivate = () => {
    if (onOpenKrDetail) {
      // V7 · incompleto + tem permissão · reabre edit; senão abre o detalhe.
      if (!isKrComplete(kr) && canEditThisKr) {
        guardWrite(() => onEditKr(kr))();
        return;
      }
      onOpenKrDetail(kr);
    }
  };

  const menuItems = isClosed
    ? canManageKr
      ? [{
          id: 'reopen',
          // Excluído (soft-delete) restaura · encerrado reabre. Ambos via reopenKR
          // (active:true, deleted:false), só o rótulo muda.
          label: kr.deleted ? 'Restaurar KR' : 'Reabrir KR',
          onSelect: guardWrite(() => reopenKR(kr.id)),
        }]
      : []
    : [
        ...(canEditThisKr
          ? [{ id: 'edit', label: 'Editar', onSelect: guardWrite(() => onEditKr(kr)) }]
          : []),
        ...(canManageKr
          ? [{
              id: 'create-child',
              label: 'Criar sub-KR',
              // O quick-add inline só renderiza com a linha expandida · abrir pelo
              // menu com o KR colapsado precisa expandir antes, senão nada aparece.
              onSelect: guardWrite(() => {
                if (!isExpanded) toggleKrSelection(kr.id);
                setCreatingChild(true);
              }),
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
        ...(canDeleteThisKr
          ? [{
              id: 'delete',
              label: 'Excluir',
              onSelect: guardWrite(() => onDeleteKr(kr)),
              destructive: true,
            }]
          : []),
      ];

  return (
    <div className={styles.krGroup}>
      <div
        role="button"
        tabIndex={0}
        className={`${styles.krRow} ${isFading ? styles.preservedLeaving : ''}`.trim()}
        style={isClosed && !isFading ? { opacity: 0.55 } : undefined}
        onClick={handleRowActivate}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleRowActivate();
          }
        }}
      >
        <KeyRound size={15} strokeWidth={2} className={styles.krIcon} aria-hidden="true" />
        <div className={styles.krText}>
          <p className={styles.krTitle} title={kr.title}>
            {truncate(kr.title, KR_TITLE_MAX_DISPLAY)}
          </p>
          {(krConfidence || hasSurplus || isClosedOnly || isExcludedOnly || kr.restricted) && (
            <div className={styles.krMetaRow}>
              {krConfidence && <ConfidencePill confidence={krConfidence} />}
              {hasSurplus && <SurplusBadge variant={progress > 100 ? 'source' : 'contains'} />}
              {isClosedOnly && (
                <span className={styles.closedBadge}>
                  <Flag size={10} strokeWidth={2.2} aria-hidden="true" />
                  Encerrado
                </span>
              )}
              {isExcludedOnly && (
                <span className={styles.excludedBadge}>
                  <Trash2 size={10} strokeWidth={2.2} aria-hidden="true" />
                  Excluído
                </span>
              )}
              {/* Visibilidade restrita · sempre por último na meta row. */}
              {kr.restricted && (
                <Tooltip text="Visibilidade restrita" side="top">
                  <span className={styles.krMeta} style={{ display: 'inline-flex', cursor: 'help' }}>
                    <EyeOff size={12} aria-label="Visibilidade restrita" />
                  </span>
                </Tooltip>
              )}
            </div>
          )}
        </div>
        {hasChildren && (
          <div className={styles.subToggleGroup}>
            {allChildren.length > children.length && (
              <Tooltip
                text="Este KR tem sub-KRs com visibilidade restrita que você não pode ver."
                supportingText="A contagem e o progresso consolidado incluem esses KRs ocultos."
                side="top"
              >
                <span className={styles.krMeta} style={{ display: 'inline-flex', cursor: 'help' }}>
                  <EyeOff size={12} aria-label="Contém sub-KRs restritos" />
                </span>
              </Tooltip>
            )}
            <button
              type="button"
              className={`${styles.subToggle} ${isExpanded ? styles.subToggleOpen : ''}`.trim()}
              aria-expanded={isExpanded}
              aria-label={isExpanded ? 'Colapsar sub-KRs' : 'Expandir sub-KRs'}
              onClick={event => {
                event.stopPropagation();
                toggleKrSelection(kr.id);
              }}
            >
              <KeyRound size={11} strokeWidth={2} aria-hidden="true" />
              {allChildren.length} {allChildren.length === 1 ? 'sub-KR' : 'sub-KRs'}
              <ChevronDown size={11} strokeWidth={2} className={styles.subToggleChevron} aria-hidden="true" />
            </button>
          </div>
        )}
        <KrAvatarsWithTooltips responsible={kr.responsible} manager={manager} />
        <div className={styles.progressSlot}>
          <MiniProgress
            value={progress}
            label={label}
            tone={isTeam ? 'team' : 'brand'}
            labelWeight={400}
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

      {isExpanded &&
        children.map(child => {
          const childProgress = calculateKRProgress(child);
          const childClosed = !child.active;
          const childExcludedOnly = !!child.deleted;
          const childClosedOnly = childClosed && !child.deleted;
          const childFading = isKrFading?.(child.id) ?? false;
          const childConfidence = confidenceVisible ? latestConfidence(child) : undefined;
          // Permissão POR sub-KR · colaborador só gerencia o sub-KR de que é
          // responsável (canCloseKr pula a lógica de líder pra colaborador).
          // Sem isso, Editar/Encerrar/Excluir apareciam pra qualquer sub-KR visível.
          const canManageChild = canCloseKr(viewProfile, child, okrs, krs);
          const canDeleteThisChild = canDeleteKr(viewProfile, child, okrs, krs, checkIns);
          const canEditThisChild = canEditKrFields(viewProfile, child, okrs, krs, krEditRoles);
          const childMenu = !canManageChild
            ? []
            : childClosed
              ? [{
                  id: 'reopen',
                  label: child.deleted ? 'Restaurar KR' : 'Reabrir KR',
                  onSelect: guardWrite(() => reopenKR(child.id)),
                }]
              : [
                  ...(canEditThisChild
                    ? [{ id: 'edit', label: 'Editar', onSelect: guardWrite(() => onEditChildKr(child)) }]
                    : []),
                  {
                    id: 'close',
                    label: 'Encerrar KR',
                    onSelect: guardWrite(() =>
                      onCloseChildKr ? onCloseChildKr(child) : updateKR(child.id, { active: false }),
                    ),
                  },
                  ...(canDeleteThisChild
                    ? [{
                        id: 'delete',
                        label: 'Excluir',
                        onSelect: guardWrite(() => onDeleteChildKr(child)),
                        destructive: true,
                      }]
                    : []),
                ];
          return (
            <div
              key={child.id}
              role="button"
              tabIndex={0}
              className={`${styles.krChildRow} ${childFading ? styles.preservedLeaving : ''}`.trim()}
              style={childClosed && !childFading ? { opacity: 0.55 } : undefined}
              onClick={() => onOpenKrDetail?.(child)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onOpenKrDetail?.(child);
                }
              }}
            >
              <KeyRound size={13} strokeWidth={2} className={styles.krChildIcon} aria-hidden="true" />
              <div className={styles.krChildText}>
                <p className={styles.krChildTitle} title={child.title}>
                  {truncate(child.title, KR_TITLE_MAX_DISPLAY)}
                </p>
                {(childConfidence ||
                  childProgress > 100 ||
                  childClosedOnly ||
                  childExcludedOnly ||
                  child.restricted) && (
                  <div className={styles.krMetaRow}>
                    {childConfidence && <ConfidencePill confidence={childConfidence} />}
                    {childProgress > 100 && <SurplusBadge variant="source" />}
                    {childClosedOnly && (
                      <span className={styles.closedBadge}>
                        <Flag size={10} strokeWidth={2.2} aria-hidden="true" />
                        Encerrado
                      </span>
                    )}
                    {childExcludedOnly && (
                      <span className={styles.excludedBadge}>
                        <Trash2 size={10} strokeWidth={2.2} aria-hidden="true" />
                        Excluído
                      </span>
                    )}
                    {/* Visibilidade restrita · sempre por último na meta row. */}
                    {child.restricted && (
                      <Tooltip text="Visibilidade restrita" side="top">
                        <span className={styles.krMeta} style={{ display: 'inline-flex', cursor: 'help' }}>
                          <EyeOff size={12} aria-label="Visibilidade restrita" />
                        </span>
                      </Tooltip>
                    )}
                  </div>
                )}
              </div>
              <KrAvatarsWithTooltips
                responsible={child.responsible}
                manager={getManagerForKr(child, okrs, krs)}
              />
              <div className={styles.progressSlot}>
                <MiniProgress
                  value={childProgress}
                  label={formatKrValue(child.currentValue, child.targetValue, child.unit)}
                  tone={isTeam ? 'team' : 'brand'}
                  labelWeight={400}
                />
              </div>
              {childMenu.length > 0 ? (
                <div onClick={event => event.stopPropagation()}>
                  <DropdownMenu items={childMenu} />
                </div>
              ) : (
                <span className={styles.menuSpacer} aria-hidden="true" />
              )}
            </div>
          );
        })}

      {isExpanded && creatingChild && !disabled && (
        <div className={styles.quickAddWrapChild}>
          <QuickAddInline
            placeholder="Nome do sub-KR..."
            surface="plain"
            onSave={title => {
              setCreatingChild(false);
              onCreateChildKrFromInline?.(kr.id, kr.okrId, title);
            }}
            onCancel={() => setCreatingChild(false)}
          />
        </div>
      )}

      {isExpanded && !creatingChild && !isClosed && canManageKr && (
        <button
          type="button"
          className={`${styles.createRow} ${styles.createSubKr}`}
          onClick={guardWrite(() => setCreatingChild(true))}
        >
          <Plus size={14} strokeWidth={2} aria-hidden="true" />
          Criar sub-KR
        </button>
      )}
    </div>
  );
}
