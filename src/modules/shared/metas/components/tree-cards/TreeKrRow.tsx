import { useState } from 'react';
import { ChevronDown, EyeOff, KeyRound, Plus } from 'lucide-react';
import { DropdownMenu, Tooltip } from '@smartleader/ui';
import type { KeyResult, OKR } from '../../types';
import { calculateKRProgress, krTreeHasSurplus } from '../../logic/progress';
import { isKrComplete } from '../../logic/completeness';
import { getManagerForKr } from '../../logic/managers';
import { formatKrValue, truncate, KR_TITLE_MAX_DISPLAY } from '../../logic/format';
import { canCloseKr, canEditKr } from '../../logic/visibility';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import KrAvatarsWithTooltips from '../KrAvatarsWithTooltips';
import MiniProgress from '../MiniProgress';
import SurplusBadge from '../SurplusBadge';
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
  disabled?: boolean;
  onBlockedWrite?: () => void;
}

/**
 * Linha de KR da apresentação "Nova" (tree-cards). Espelha o comportamento V7
 * do KrRow (permissões, decompor, encerrar, detalhe, superávit, sub-KRs) com o
 * markup/conectores do modelo do PO. Filhos expandem via `selectedKrIds`.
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
  disabled,
  onBlockedWrite,
}: TreeKrRowProps) {
  const { updateKR, reopenKR } = useMetas();
  const viewProfile = useMetasViewProfile();
  const canManageKr = canCloseKr(viewProfile, kr, okrs, krs);
  // "Bloquear edição" (editLocked) · com trava, só quem criou + Admin editam
  // (canEditKr), independente de gestão. Sem trava, o gate de gestão decide.
  // Encerrar/Excluir/Criar sub-KR seguem sempre no canManageKr.
  const canEditThisKr = kr.editLocked ? canEditKr(viewProfile, kr) : canManageKr;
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
  const isExpanded = selectedKrIds.has(kr.id);

  const allChildren = krs.filter(c => c.parentKrId === kr.id);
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
      ? [{ id: 'reopen', label: 'Reabrir KR', onSelect: guardWrite(() => reopenKR(kr.id)) }]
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
        ...(canManageKr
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
        className={styles.krRow}
        style={isClosed ? { opacity: 0.55 } : undefined}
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
          {(hasSurplus || kr.restricted) && (
            <div className={styles.krMetaRow}>
              {hasSurplus && <SurplusBadge variant={progress > 100 ? 'source' : 'contains'} />}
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
          // Permissão POR sub-KR · colaborador só gerencia o sub-KR de que é
          // responsável (canCloseKr pula a lógica de líder pra colaborador).
          // Sem isso, Editar/Encerrar/Excluir apareciam pra qualquer sub-KR visível.
          const canManageChild = canCloseKr(viewProfile, child, okrs, krs);
          const canEditThisChild = child.editLocked
            ? canEditKr(viewProfile, child)
            : canManageChild;
          const childMenu = !canManageChild
            ? []
            : childClosed
              ? [{ id: 'reopen', label: 'Reabrir KR', onSelect: guardWrite(() => reopenKR(child.id)) }]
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
                  {
                    id: 'delete',
                    label: 'Excluir',
                    onSelect: guardWrite(() => onDeleteChildKr(child)),
                    destructive: true,
                  },
                ];
          return (
            <div
              key={child.id}
              role="button"
              tabIndex={0}
              className={styles.krChildRow}
              style={childClosed ? { opacity: 0.55 } : undefined}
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
                {(childProgress > 100 || child.restricted) && (
                  <div className={styles.krMetaRow}>
                    {childProgress > 100 && <SurplusBadge variant="source" />}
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
