import { useState } from 'react';
import { Avatar, Icon, Popover, ProgressBar } from '@smartleader/ui';
import type { Person } from '../../data/types';
import { useFlow } from '../../hooks/useFlow';
import { ProfileResults, type ProfilePanelStep } from '../ProfilePanel/ProfilePanel';
import { SelfAssessmentDrawer } from '../panels/SelfAssessmentDrawer';
import { ConsolidatedReportModal } from '../modals/ConsolidatedReportModal';
import styles from './StepperBar.module.css';

export interface StepperBarProps {
  person: Person;
  steps: ProfilePanelStep[];
  onClose: () => void;
}

/** Remove o prefixo "N. " do label (o marcador já mostra o número). */
function cleanLabel(label: string): string {
  return label.replace(/^\d+\.\s*/, '');
}

/**
 * Stepper horizontal fixo no topo do conteúdo · indicador primário de
 * "onde estou" no fluxo da avaliação. À esquerda: chip do avaliado (abre um
 * popover com os resultados no hover/clique) + fechar.
 */
export function StepperBar({ person, steps, onClose }: StepperBarProps) {
  const { relation, anonymized } = useFlow();
  const isLeader = relation === 'leader';

  const [popoverOpen, setPopoverOpen] = useState(false);
  const [selfOpen, setSelfOpen] = useState(false);
  const [consolidatedOpen, setConsolidatedOpen] = useState(false);

  const doneCount = steps.filter((s) => s.state === 'done').length;
  const allDone = steps.length > 0 && doneCount === steps.length;
  const activeIdx = steps.findIndex((s) => s.state === 'active');
  const currentNumber = allDone ? steps.length : Math.max(0, activeIdx) + 1;
  const progress = steps.length > 0 ? (allDone ? 100 : (doneCount / steps.length) * 100) : 0;

  const displayName = anonymized ? '* * *' : person.name;
  const firstName = anonymized ? displayName : displayName.split(' ')[0];

  return (
    <div className={styles.bar}>
      <div className={styles.lead}>
        <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Fechar avaliação">
          <Icon name="x" size={18} />
        </button>

        <Popover
          open={popoverOpen}
          onOpenChange={setPopoverOpen}
          placement="bottom-start"
          className={styles.profilePopover}
          trigger={
            <button
              type="button"
              className={styles.profileChip}
              aria-label={`Resultados de ${displayName}`}
              onMouseEnter={() => setPopoverOpen(true)}
            >
              {anonymized ? (
                <span className={styles.chipBlob} aria-hidden="true" />
              ) : (
                <Avatar size="sm" src={person.avatarUrl} alt={person.name} />
              )}
              <span className={styles.chipName}>{firstName}</span>
              <Icon name="chevron-down" size={14} />
            </button>
          }
        >
          <ProfileResults
            person={person}
            onOpenSelf={() => {
              setPopoverOpen(false);
              setSelfOpen(true);
            }}
            onOpenConsolidated={() => {
              setPopoverOpen(false);
              setConsolidatedOpen(true);
            }}
          />
        </Popover>

        <span className={styles.leadDivider} aria-hidden="true" />
      </div>

      <ol className={styles.steps}>
        {steps.map((step, idx) => (
          <li key={step.label} className={styles.step} data-state={step.state}>
            <span className={styles.marker}>
              {step.state === 'done' ? <Icon name="check" size={12} /> : idx + 1}
            </span>
            <span className={styles.label}>{cleanLabel(step.label)}</span>
            {idx < steps.length - 1 && <span className={styles.connector} aria-hidden="true" />}
          </li>
        ))}
      </ol>

      <div className={styles.meta}>
        <span className={styles.metaLabel}>
          Etapa {currentNumber} de {steps.length}
        </span>
        <div className={styles.metaProgress}>
          <ProgressBar value={progress} size="sm" label="Progresso da avaliação" />
        </div>
        <span className={styles.metaPct}>{Math.round(progress)}%</span>
      </div>

      {isLeader && (
        <>
          <SelfAssessmentDrawer open={selfOpen} onClose={() => setSelfOpen(false)} />
          <ConsolidatedReportModal open={consolidatedOpen} onClose={() => setConsolidatedOpen(false)} />
        </>
      )}
    </div>
  );
}
