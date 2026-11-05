import type { ReactNode } from 'react';
import { Icon, type IconName } from '@smartleader/ui';
import { COMPETENCIES, DEADLINE_PRESETS, METHODOLOGY_OPTIONS, RESPONSIBLE_OPTIONS } from '../../data/mock';
import type { PdiAction, PdiTask } from '../../data/types';
import styles from './CreatedPdiCard.module.css';

export interface CreatedPdiCardProps {
  action: PdiAction;
  index: number;
  onEdit: (action: PdiAction) => void;
  onRemove: (action: PdiAction) => void;
}

interface TimelineStepProps {
  variant?: 'plan' | 'task';
  planNumber?: number;
  title: string;
  aside?: ReactNode;
  state?: 'plan' | 'pending' | 'done';
  children: ReactNode;
}

function TimelineStep({ variant = 'task', planNumber, title, aside, state = 'pending', children }: TimelineStepProps) {
  const isPlan = variant === 'plan';

  return (
    <li className={styles.step} data-variant={variant}>
      <span className={isPlan ? styles.node : styles.dot} data-state={state} aria-hidden="true">
        {isPlan ? <span className={styles.nodeNumber}>{planNumber}</span> : null}
      </span>
      <div className={styles.stepContent}>
        <div className={styles.stepHeading}>
          {isPlan ? (
            <h3 className={styles.stepTitle}>{title}</h3>
          ) : (
            <span className={styles.taskLabel}>{title}</span>
          )}
          {aside}
        </div>
        {children}
      </div>
    </li>
  );
}

function competencyName(id: string): string {
  return COMPETENCIES.find((competency) => competency.id === id)?.name ?? id;
}

function competencyIcon(id: string): IconName {
  return COMPETENCIES.find((competency) => competency.id === id)?.icon ?? 'target-04';
}

function responsibleLabel(value: string): string {
  return RESPONSIBLE_OPTIONS.find((responsible) => responsible.value === value)?.label ?? value;
}

function deadlineText(action: PdiAction): string {
  return DEADLINE_PRESETS.find((preset) => preset.value === action.deadline)?.label ?? action.deadline;
}

function methodologyLabel(task: PdiTask): string {
  const option = METHODOLOGY_OPTIONS.find((item) => item.value === task.methodology);

  if (task.methodology === 'custom') return task.customLabel || 'Personalizada';
  if (task.methodology === 'none') return 'Sem metodologia';
  return option?.label ?? task.methodology;
}

export function CreatedPdiCard({ action, index, onEdit, onRemove }: CreatedPdiCardProps) {
  return (
    <li className={styles.card}>
      <ol className={styles.timeline}>
        <TimelineStep
          variant="plan"
          state="plan"
          planNumber={index}
          title={action.action}
          aside={
            <div className={styles.actions}>
              <button type="button" className={styles.actionButton} aria-label="Editar PDI" onClick={() => onEdit(action)}>
                <Icon name="edit-01" size={16} />
              </button>
              <button
                type="button"
                className={`${styles.actionButton} ${styles.removeButton}`}
                aria-label="Remover PDI"
                onClick={() => onRemove(action)}
              >
                <Icon name="trash-01" size={16} />
              </button>
            </div>
          }
        >
          {action.develop && <p className={styles.description}>{action.develop}</p>}
          <div className={styles.chips}>
            <span className={styles.chip}>
              <Icon className={styles.chipIcon} name="calendar" size={14} />
              {deadlineText(action)}
            </span>
            <span className={styles.chip}>
              <Icon className={styles.chipIcon} name="user-01" size={14} />
              {responsibleLabel(action.responsible)}
            </span>
            {action.competencies.map((id) => (
              <span key={id} className={styles.chip}>
                <Icon className={styles.chipIcon} name={competencyIcon(id)} size={14} />
                {competencyName(id)}
              </span>
            ))}
          </div>
        </TimelineStep>

        {action.tasks.map((task) => {
          return (
            <TimelineStep
              key={task.id}
              variant="task"
              state={task.done ? 'done' : 'pending'}
              title={methodologyLabel(task)}
              aside={<time className={styles.deadline}>Até {task.date}</time>}
            >
              <div className={styles.taskBlock}>
                <p className={styles.taskTitle}>{task.title}</p>
              </div>
            </TimelineStep>
          );
        })}
      </ol>
    </li>
  );
}
