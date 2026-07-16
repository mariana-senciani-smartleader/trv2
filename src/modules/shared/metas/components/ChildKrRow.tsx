import { Archive, ChevronRight, EyeOff, KeyRound } from 'lucide-react';
import type { KeyResult, OKR } from '../types';
import { calculateKRProgress } from '../logic/progress';
import { isKrComplete } from '../logic/completeness';
import { getManagerForKr } from '../logic/managers';
import { formatKrValue, truncate, KR_TITLE_MAX_DISPLAY } from '../logic/format';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import { canCloseKr } from '../logic/visibility';
import KrAvatarsWithTooltips from './KrAvatarsWithTooltips';
import KrExpandedPanel from './KrExpandedPanel';
import { DropdownMenu } from '@smartleader/ui';
import MiniProgress from './MiniProgress';
import SurplusBadge from './SurplusBadge';
import hierarchyStyles from '../styles/hierarchy.module.css';
import krStyles from '../styles/kr.module.css';

interface ChildKrRowProps {
  kr: KeyResult;
  okrs: OKR[];
  krs: KeyResult[];
  selected: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  /* Roteia "Encerrar KR" pra modal de confirmação (handler já vinculado ao KR). */
  onCloseChildKr?: () => void;
  /* V5 · clique abre modal de detalhe · undefined em outras versões */
  onOpenKrDetail?: (kr: KeyResult) => void;
  disabled?: boolean;
  onBlockedWrite?: () => void;
  parentVariant?: 'kr' | 'kr-team';
}

export default function ChildKrRow({
  kr,
  okrs,
  krs,
  selected,
  onToggle,
  onEdit,
  onDelete,
  onCloseChildKr,
  onOpenKrDetail,
  disabled,
  onBlockedWrite,
  parentVariant = 'kr',
}: ChildKrRowProps) {
  const { updateKR, reopenKR } = useMetas();
  const { version } = useMetasOkrVersion();
  const viewProfile = useMetasViewProfile();
  // Encerrar/Excluir KR · Admin, criador (responsável), ou Líder via subtree/cadeia de pai.
  const canManageKr = canCloseKr(viewProfile, kr, okrs, krs);
  // V3 herda o visual da V2 · V4 cai no fallback V1 · V5 substitui painel inline por modal
  const isV2 = version === 'v2' || version === 'v3';
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const isV7 = version === 'v7';
  const manager = getManagerForKr(kr, okrs, krs);
  const progress = calculateKRProgress(kr);
  // KR filho removido com resultado preservado · read-only, sem ações, mas segue
  // contando no consolidado da origem (política do Admin · Configurações).
  const isPreserved = !!kr.resultPreserved;
  // KR filho encerrado · read-only e esmaecido (só "Reabrir KR"). Não vale pra preservado.
  const isClosed = !kr.active && !isPreserved;

  // Ciclo encerrado · qualquer escrita pede reabertura em vez de executar.
  const guardWrite = (action: () => void) => () => {
    if (disabled) {
      onBlockedWrite?.();
      return;
    }
    action();
  };

  const handleActivate = () => {
    if (isV5 && onOpenKrDetail) {
      // V7 · incompleto + tem permissão · reabre edit. Sem permissão · detalhe.
      if (isV7 && !isKrComplete(kr) && canManageKr) {
        guardWrite(onEdit)();
        return;
      }
      onOpenKrDetail(kr);
      return;
    }
    onToggle();
  };

  return (
    <div className={isV2 ? `${krStyles.krRowCardV2} ${hierarchyStyles.indentChildV2}` : ''}>
      <div
        role="button"
        tabIndex={0}
        className={`${krStyles.krRow} ${
          isV2
            ? ''
            : isV5
              ? hierarchyStyles.indentChild
              : parentVariant === 'kr-team'
                ? hierarchyStyles.indentChildTeam
                : hierarchyStyles.indentChild
        } ${isClosed ? krStyles.krRowClosed : ''} ${selected ? krStyles.krRowSelected : ''}`.trim().replace(/\s+/g, ' ')}
        onClick={handleActivate}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleActivate();
          }
        }}
      >
        <div className={krStyles.krRowLeft}>
          {!isV5 && (
            <ChevronRight
              className={`${hierarchyStyles.chevron} ${selected ? hierarchyStyles.chevronOpen : ''}`}
              aria-hidden="true"
            />
          )}
          <KeyRound
            className={`${krStyles.krIcon} ${parentVariant === 'kr-team' ? krStyles.krIconChild : krStyles.krIconRoot}`}
            aria-hidden="true"
          />
          <div>
            <p className={krStyles.krTitle} title={kr.title}>
              {truncate(kr.title, KR_TITLE_MAX_DISPLAY)}
            </p>
            {(progress > 100 || kr.restricted || isPreserved) && (
              <div className={krStyles.krMetaRow}>
                {progress > 100 && <SurplusBadge variant="source" />}
                {kr.restricted && (
                  <span className={krStyles.restrictedBadge}>
                    <EyeOff size={10} strokeWidth={2.2} aria-hidden="true" />
                    Restrito
                  </span>
                )}
                {isPreserved && (
                  <span className={krStyles.restrictedBadge}>
                    <Archive size={10} strokeWidth={2.2} aria-hidden="true" />
                    Resultado preservado
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        <KrAvatarsWithTooltips responsible={kr.responsible} manager={manager} />
        <MiniProgress
          value={progress}
          label={formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
          tone={isV5 && parentVariant === 'kr-team' ? 'team' : 'brand'}
        />
        <div onClick={event => event.stopPropagation()}>
          <DropdownMenu
            items={
              isPreserved
                ? // Preservado · read-only · sem ações (o resultado segue no consolidado).
                  []
                : isClosed
                ? canManageKr
                  ? [{ id: 'reopen', label: 'Reabrir KR', onSelect: guardWrite(() => reopenKR(kr.id)) }]
                  : []
                : [
                    ...(canManageKr
                      ? [{ id: 'edit', label: 'Editar', onSelect: guardWrite(onEdit) }]
                      : []),
                    ...(canManageKr
                      ? [{
                          id: 'close',
                          label: 'Encerrar KR',
                          onSelect: guardWrite(() =>
                            onCloseChildKr ? onCloseChildKr() : updateKR(kr.id, { active: false }),
                          ),
                        }]
                      : []),
                    ...(canManageKr
                      ? [{ id: 'delete', label: 'Excluir', onSelect: guardWrite(onDelete), destructive: true }]
                      : []),
                  ]
            }
          />
        </div>
      </div>
      {!isV5 && selected && (
        <KrExpandedPanel kr={kr} okrs={okrs} krs={krs} disabled={disabled} onBlockedWrite={onBlockedWrite} />
      )}
    </div>
  );
}
