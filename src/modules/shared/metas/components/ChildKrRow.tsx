import { ChevronRight, EyeOff, KeyRound } from 'lucide-react';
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
  const { updateKR, reopenKR, krEditRestrictedToManager } = useMetas();
  const { version } = useMetasOkrVersion();
  const viewProfile = useMetasViewProfile();
  // Encerrar/Excluir KR · Admin, criador (responsável), ou Líder via subtree/cadeia de pai.
  const canManageKr = canCloseKr(viewProfile, kr, okrs, krs);
  // Editar · segue o gate de gestão, MAS a policy "edição restrita ao Gestor" (Admin)
  // tira a edição do Colaborador. Encerrar/Excluir seguem no canManageKr.
  const canEditThisKr = canManageKr && !(krEditRestrictedToManager && viewProfile === 'collaborator');
  // V3 herda o visual da V2 · V4 cai no fallback V1 · V5 substitui painel inline por modal
  const isV2 = version === 'v2' || version === 'v3';
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const isV7 = version === 'v7';
  const manager = getManagerForKr(kr, okrs, krs);
  const progress = calculateKRProgress(kr);
  // KR filho encerrado · read-only e esmaecido (só "Reabrir KR"). O resultado segue
  // contando no consolidado da origem. Excluir é hard-delete · o filho some do estado.
  const isClosed = !kr.active;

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
      // V7 · incompleto + pode editar · reabre edit. Sem permissão de edição · detalhe.
      if (isV7 && !isKrComplete(kr) && canEditThisKr) {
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
            {(progress > 100 || kr.restricted) && (
              <div className={krStyles.krMetaRow}>
                {progress > 100 && <SurplusBadge variant="source" />}
                {kr.restricted && (
                  <span className={krStyles.restrictedBadge}>
                    <EyeOff size={10} strokeWidth={2.2} aria-hidden="true" />
                    Restrito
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
              isClosed
                ? canManageKr
                  ? [{ id: 'reopen', label: 'Reabrir KR', onSelect: guardWrite(() => reopenKR(kr.id)) }]
                  : []
                : [
                    ...(canEditThisKr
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
