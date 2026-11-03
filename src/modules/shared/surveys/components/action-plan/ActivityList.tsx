import { useState, type KeyboardEvent } from 'react';
import { Button, Checkbox, Icon, Input, ProgressBar } from '@smartleader/ui';
import { newActivityId } from '../../data/action-plans';
import { ACTION_PLAN_ACTIVITY_MAX_LENGTH } from '../../rules';
import type { ActionPlanActivity } from '../../types';
import styles from './ActivityList.module.css';

/** Passo da barra · 10% por vez, então o teclado gera no máximo 10 registros no histórico. */
const PROGRESS_STEP = 10;

interface ProgressSliderProps {
  value: number;
  label: string;
  /** Edição do formulário · cada passo muda o rascunho. */
  onChange?: (value: number) => void;
  /** Modo leitura · só grava quando a pessoa solta a barra (mouse, toque ou tecla). */
  onCommit?: (value: number) => void;
}

/**
 * Barra de progresso arrastável · o DS não tem Slider (nem range), então é o
 * `<input type="range">` nativo com a cor de marca. Arrastando, o número acompanha;
 * no modo leitura, o valor só é gravado quando a pessoa solta.
 */
function ProgressSlider({ value, label, onChange, onCommit }: ProgressSliderProps) {
  const [dragValue, setDragValue] = useState<number | null>(null);
  const shown = dragValue ?? value;

  const commit = () => {
    if (dragValue !== null && dragValue !== value) onCommit?.(dragValue);
    setDragValue(null);
  };

  return (
    <div className={styles.progress}>
      <input
        type="range"
        className={styles.slider}
        min={0}
        max={100}
        step={PROGRESS_STEP}
        value={shown}
        aria-label={label}
        aria-valuetext={`${shown}%`}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (onChange) onChange(next);
          else setDragValue(next);
        }}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
      />
      <span className={styles.percent}>{shown}%</span>
    </div>
  );
}

function ActivityName({ activity }: { activity: ActionPlanActivity }) {
  return (
    <span className={styles.name} data-done={activity.progress >= 100 || undefined}>
      {activity.name}
    </span>
  );
}

type ActivityListProps =
  | { mode: 'read'; activities: readonly ActionPlanActivity[] }
  | {
      mode: 'progress';
      activities: readonly ActionPlanActivity[];
      onProgress: (activityId: string, progress: number) => void;
    }
  | {
      mode: 'edit';
      activities: readonly ActionPlanActivity[];
      onChange: (activities: ActionPlanActivity[]) => void;
      error?: string;
    };

/**
 * Atividades do plano em três modos:
 * - `read` · quem só olha (Admin que não criou, plano excluído);
 * - `progress` · criador e responsável no modo leitura: check e % gravam na hora;
 * - `edit` · formulário: cria, renomeia, ajusta o % e exclui (grava no Salvar).
 */
export function ActivityList(props: ActivityListProps) {
  const [newName, setNewName] = useState('');

  if (props.mode !== 'edit') {
    return (
      <ul className={styles.list}>
        {props.activities.map((activity) => (
          <li key={activity.id} className={styles.row}>
            <Checkbox
              size="md"
              checked={activity.progress >= 100}
              disabled={props.mode === 'read'}
              aria-label={`Concluir a atividade ${activity.name}`}
              onChange={(checked) => {
                if (props.mode === 'progress') props.onProgress(activity.id, checked ? 100 : 0);
              }}
            />
            <ActivityName activity={activity} />
            {props.mode === 'progress' ? (
              <ProgressSlider
                value={activity.progress}
                label={`Progresso da atividade ${activity.name}`}
                onCommit={(value) => props.onProgress(activity.id, value)}
              />
            ) : (
              <div className={styles.progress}>
                <ProgressBar value={activity.progress} size="sm" label={`Progresso da atividade ${activity.name}`} />
                <span className={styles.percent}>{activity.progress}%</span>
              </div>
            )}
          </li>
        ))}
      </ul>
    );
  }

  const { activities, onChange, error } = props;
  const update = (id: string, patch: Partial<ActionPlanActivity>) =>
    onChange(activities.map((activity) => (activity.id === id ? { ...activity, ...patch } : activity)));
  const remove = (id: string) => onChange(activities.filter((activity) => activity.id !== id));
  const add = () => {
    const name = newName.trim();
    if (name === '') return;
    onChange([...activities, { id: newActivityId(), name, progress: 0 }]);
    setNewName('');
  };
  const addOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    add();
  };

  return (
    <div className={styles.editor}>
      <div className={styles.newRow}>
        <div className={styles.newInput}>
          <Input
            id="action-plan-new-activity"
            aria-label="Nova atividade"
            placeholder="Digite para criar uma nova atividade"
            maxLength={ACTION_PLAN_ACTIVITY_MAX_LENGTH}
            value={newName}
            error={error}
            onChange={(event) => setNewName(event.target.value)}
            onKeyDown={addOnEnter}
          />
        </div>
        <Button variant="primary" size="md" onClick={add} disabled={newName.trim() === ''}>
          Criar
        </Button>
      </div>

      {activities.length > 0 && (
        <ul className={styles.list}>
          {activities.map((activity) => (
            <li key={activity.id} className={styles.row}>
              <Checkbox
                size="md"
                checked={activity.progress >= 100}
                aria-label={`Concluir a atividade ${activity.name}`}
                onChange={(checked) => update(activity.id, { progress: checked ? 100 : 0 })}
              />
              <div className={styles.nameInput}>
                <Input
                  id={`action-plan-activity-${activity.id}`}
                  size="sm"
                  aria-label="Nome da atividade"
                  maxLength={ACTION_PLAN_ACTIVITY_MAX_LENGTH}
                  value={activity.name}
                  destructive={activity.name.trim() === ''}
                  onChange={(event) => update(activity.id, { name: event.target.value })}
                />
              </div>
              <ProgressSlider
                value={activity.progress}
                label={`Progresso da atividade ${activity.name}`}
                onChange={(value) => update(activity.id, { progress: value })}
              />
              <Button
                variant="tertiary"
                size="sm"
                iconOnly
                aria-label={`Excluir a atividade ${activity.name}`}
                onClick={() => remove(activity.id)}
              >
                <Icon name="trash-01" size={16} />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
