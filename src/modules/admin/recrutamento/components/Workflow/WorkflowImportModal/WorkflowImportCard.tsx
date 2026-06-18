import { useMemo } from 'react';
import { Icon, ProgressSteps, Radio } from '@smartleader/ui';
import type { ProgressStep } from '@smartleader/ui';
import { AnimatedReveal } from '../../Aplicacao/AnimatedReveal';
import type { Workflow } from '../../../data/workflows';
import styles from './WorkflowImportModal.module.css';

export interface WorkflowImportCardProps {
  workflow: Workflow;
  selected: boolean;
  expanded: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
}

/* Card de workflow no modal de importação · radio + nome + "N etapas" +
   botão Ver/Ocultar etapas. Quando expandido, mostra o preview das etapas
   via ProgressSteps featured vertical dentro de um AnimatedReveal (transição
   suave). Selecionado · border brand + bg sutil. */
export function WorkflowImportCard({
  workflow,
  selected,
  expanded,
  onSelect,
  onToggleExpand,
}: WorkflowImportCardProps) {
  /* Preview das etapas · etapas fixas (Triagem/Aprovados) sem description
     no preview · matches Figma. currentStep = length → todas full-opacity. */
  const previewSteps = useMemo<ProgressStep[]>(
    () =>
      workflow.stages.map((s) => ({
        id: s.id,
        title: s.title,
        description: s.fixed ? undefined : s.description,
        icon: <Icon name={s.iconName} size={20} />,
      })),
    [workflow.stages],
  );

  return (
    <div className={styles.card} data-selected={selected || undefined}>
      <div
        className={styles.cardHeader}
        data-expanded={expanded || undefined}
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
          }
        }}
      >
        <Radio
          checked={selected}
          onChange={() => onSelect()}
          aria-label={`Selecionar ${workflow.name}`}
        />
        <span className={styles.cardIcon} aria-hidden="true">
          <Icon name="git-branch-01" size={16} />
        </span>
        <div className={styles.cardInfo}>
          <span className={styles.cardName}>{workflow.name}</span>
          <span className={styles.cardCount}>{workflow.stages.length} etapas</span>
        </div>
        <button
          type="button"
          className={styles.verEtapasBtn}
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand();
          }}
        >
          {expanded ? 'Ocultar etapas' : 'Ver etapas'}
        </button>
      </div>

      <AnimatedReveal show={expanded}>
        <div className={styles.preview}>
          <ProgressSteps
            steps={previewSteps}
            currentStep={workflow.stages.length}
            type="featured"
            orientation="vertical"
          />
        </div>
      </AnimatedReveal>
    </div>
  );
}
