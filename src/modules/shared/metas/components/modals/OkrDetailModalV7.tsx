import { Button, Modal, Tag } from '@smartleader/ui';
import { ChevronRight } from 'lucide-react';
import type { KeyResult, OKR } from '../../types';
import { calculateOKRProgress } from '../../logic/progress';
import { getTeamLabel } from '../../logic/teams';
import MiniProgress from '../MiniProgress';
import krStyles from '../../styles/kr.module.css';
import formStyles from '../../styles/forms.module.css';

interface OkrDetailModalV7Props {
  open: boolean;
  onClose: () => void;
  okr: OKR | null;
  okrs: OKR[];
  krs: KeyResult[];
  /** Classe extra no modal (ex.: grayscale quando o ciclo está encerrado). */
  className?: string;
}

type PillColor = 'purple' | 'brand';

interface Crumb {
  key: string;
  pillColor: PillColor;
  pillLabel: string;
  title: string;
  responsible: string;
}

/** Ancestralidade do OKR, do topo (Org) até o atual, via parentOkrId. */
function buildOkrCrumbs(okr: OKR, okrs: OKR[]): Crumb[] {
  const chain: OKR[] = [];
  const seen = new Set<string>();
  let current: OKR | undefined = okr;
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    chain.push(current);
    current = current.parentOkrId ? okrs.find(o => o.id === current!.parentOkrId) : undefined;
  }
  return chain.reverse().map(o => {
    const isTeam = o.ownerType === 'team';
    return {
      key: o.id,
      pillColor: isTeam ? 'purple' : 'brand',
      pillLabel: isTeam ? 'TIME' : 'ORG',
      title: o.title,
      responsible: o.responsible ?? o.owner,
    };
  });
}

function OkrDetailModalV7Body({
  okr,
  okrs,
  krs,
  onClose,
}: {
  okr: OKR;
  okrs: OKR[];
  krs: KeyResult[];
  onClose: () => void;
}) {
  const crumbs = buildOkrCrumbs(okr, okrs);
  const progress = calculateOKRProgress(okr.id, krs);
  const isTeam = okr.ownerType === 'team';
  const responsible = okr.responsible ?? okr.owner;
  const teamLabel = getTeamLabel(okr, okrs);
  const subtitle = isTeam
    ? `OKR de Time${teamLabel ? ` · ${teamLabel}` : ''}`
    : 'OKR de Organização';

  return (
    <>
      <div className={krStyles.detailCard}>
        <div className={krStyles.detailBreadcrumb}>
          {crumbs.map((crumb, depth) => {
            const isCurrent = depth === crumbs.length - 1;
            const rowClass = [
              depth === 0 ? krStyles.detailBreadcrumbRow : krStyles.detailBreadcrumbRowChild,
              isCurrent ? '' : krStyles.detailBreadcrumbAncestorRow,
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <div
                key={crumb.key}
                className={rowClass}
                style={
                  depth === 0
                    ? undefined
                    : { paddingLeft: `calc(var(--sl-spacing-lg) * ${depth})` }
                }
              >
                {depth > 0 && (
                  <ChevronRight
                    size={14}
                    strokeWidth={2}
                    className={krStyles.detailBreadcrumbChevron}
                    aria-hidden="true"
                  />
                )}
                <Tag size="sm" color={crumb.pillColor}>{crumb.pillLabel}</Tag>
                <span
                  className={isCurrent ? krStyles.detailBreadcrumbTitle : krStyles.detailBreadcrumbTitleAncestor}
                >
                  {crumb.title}
                </span>
                <span className={krStyles.detailBreadcrumbSeparator}>·</span>
                <span className={krStyles.detailBreadcrumbResponsible}>{crumb.responsible}</span>
              </div>
            );
          })}
        </div>

        <hr className={krStyles.detailDivider} />

        <div className={krStyles.detailKrTitleBlock}>
          <h3 className={krStyles.detailKrTitle}>{okr.title}</h3>
          <p className={krStyles.detailKrSubtitle}>{subtitle}</p>
        </div>

        <hr className={krStyles.detailDivider} />

        <div className={krStyles.detailGrid2}>
          <div>
            <p className={krStyles.detailFieldLabel}>Responsável</p>
            <p className={krStyles.detailFieldValue}>{responsible}</p>
          </div>
          <div>
            <p className={krStyles.detailFieldLabel}>Progresso</p>
            <p className={krStyles.detailFieldValue}>{progress}%</p>
          </div>
        </div>

        {/* Barra de progresso dentro do modal é sempre azul (brand). */}
        <MiniProgress value={progress} hideLabel tone="brand" />

        {okr.description && (
          <div>
            <p className={krStyles.detailFieldLabel}>Descrição</p>
            <p className={krStyles.detailFieldValue}>{okr.description}</p>
          </div>
        )}
      </div>

      <div className={formStyles.formActionsSpread}>
        <Button variant="secondary" size="md" onClick={onClose}>
          Voltar
        </Button>
      </div>
    </>
  );
}

export default function OkrDetailModalV7({ open, onClose, okr, okrs, krs, className }: OkrDetailModalV7Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Detalhe do OKR"
      size="xl"
      className={`${krStyles.modalLargeV5} ${className ?? ''}`.trim()}
    >
      {open && okr && (
        <OkrDetailModalV7Body
          key={okr.id}
          okr={okr}
          okrs={okrs}
          krs={krs}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
