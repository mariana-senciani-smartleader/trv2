import { useState } from 'react';
import {
  Button,
  DatePicker,
  Icon,
  Input,
  MultiselectField,
  Select,
  Textarea,
  Toggle,
} from '@smartleader/ui';
import {
  COMPETENCY_OPTIONS,
  DEADLINE_PRESETS,
  DEFAULT_RESPONSIBLE,
  PDI_CATEGORIES,
  RESPONSIBLE_OPTIONS,
  type DeadlinePreset,
} from '../../data/mock';
import type { PdiAction } from '../../data/types';
import styles from './PdiActionForm.module.css';

export interface PdiFormValues {
  visibleToCollaborator: boolean;
  visibleToLeader: boolean;
  category: string;
  action: string;
  develop: string;
  deadlinePreset: DeadlinePreset;
  deadline: Date | null;
  training: string;
  competencies: string[];
  responsible: string;
  notes: string;
}

const EMPTY: PdiFormValues = {
  visibleToCollaborator: true,
  visibleToLeader: true,
  category: '',
  action: '',
  develop: '',
  deadlinePreset: '30',
  deadline: null,
  training: '',
  competencies: [],
  responsible: DEFAULT_RESPONSIBLE,
  notes: '',
};

export interface PdiActionFormProps {
  title?: string;
  initialValues?: Partial<PdiFormValues>;
  onCancel: () => void;
  onSave: (action: PdiAction) => void;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('pt-BR');
}

/** Resolve o prazo final (string dd/mm/aaaa) a partir do preset ou data custom. */
function resolveDeadline(values: PdiFormValues): string {
  if (values.deadlinePreset === 'custom') {
    return values.deadline ? formatDate(values.deadline) : '';
  }
  const days = Number(values.deadlinePreset);
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

export function PdiActionForm({ title = 'Nova ação', initialValues, onCancel, onSave }: PdiActionFormProps) {
  const [values, setValues] = useState<PdiFormValues>({ ...EMPTY, ...initialValues });
  const [actionError, setActionError] = useState('');
  const [deadlineError, setDeadlineError] = useState('');

  function set<K extends keyof PdiFormValues>(key: K, value: PdiFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSave() {
    const missingAction = values.action.trim().length === 0;
    const missingDeadline = values.deadlinePreset === 'custom' && values.deadline === null;
    setActionError(missingAction ? 'Informe a ação a ser realizada.' : '');
    setDeadlineError(missingDeadline ? 'Selecione uma data.' : '');
    if (missingAction || missingDeadline) return;

    onSave({
      id: `pdi-${Date.now()}`,
      visibleToCollaborator: values.visibleToCollaborator,
      visibleToLeader: values.visibleToLeader,
      category: values.category,
      action: values.action.trim(),
      develop: values.develop.trim(),
      deadline: resolveDeadline(values),
      training: values.training.trim(),
      competencies: values.competencies,
      responsible: values.responsible,
      notes: values.notes.trim(),
    });
  }

  return (
    <div className={styles.form}>
      <header className={styles.header}>
        <Icon name="target-04" size={16} />
        <h2 className={styles.title}>{title}</h2>
      </header>

      <div className={styles.body}>
        <div className={styles.toggleRow}>
          <span className={styles.toggleLabel}>Tornar visível para o colaborador</span>
          <Toggle
            checked={values.visibleToCollaborator}
            onChange={(v) => set('visibleToCollaborator', v)}
            aria-label="Tornar visível para o colaborador"
          />
        </div>
        <div className={styles.toggleRow}>
          <span className={styles.toggleLabel}>Tornar visível para o líder</span>
          <Toggle
            checked={values.visibleToLeader}
            onChange={(v) => set('visibleToLeader', v)}
            aria-label="Tornar visível para o líder"
          />
        </div>

        <Select
          id="pdi-category"
          label="Categorias (Opcional)"
          placeholder="Selecione a categoria"
          options={PDI_CATEGORIES}
          value={values.category}
          onChange={(v) => set('category', v)}
        />

        <Textarea
          id="pdi-develop"
          label="O que você quer desenvolver?"
          placeholder="O que você quer desenvolver?"
          value={values.develop}
          onChange={(e) => set('develop', e.target.value)}
          rows={3}
        />

        <Input
          id="pdi-action"
          label="Ação a ser realizada"
          required
          placeholder="Descreva a ação"
          value={values.action}
          error={actionError || undefined}
          onChange={(e) => {
            set('action', e.target.value);
            if (actionError) setActionError('');
          }}
        />

        <MultiselectField
          id="pdi-competencies"
          label="Competências/Comportamentos"
          placeholder="Selecione as competências"
          options={COMPETENCY_OPTIONS}
          value={values.competencies}
          onChange={(v) => set('competencies', v)}
        />

        <div className={styles.field}>
          <span className={styles.fieldLabel}>
            Prazo <span className={styles.required}>*</span>
          </span>
          <div className={styles.presets} role="group" aria-label="Prazo">
            {DEADLINE_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                className={`${styles.preset} ${values.deadlinePreset === preset.value ? styles.presetActive : ''}`}
                aria-pressed={values.deadlinePreset === preset.value}
                onClick={() => {
                  set('deadlinePreset', preset.value);
                  if (deadlineError) setDeadlineError('');
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
          {values.deadlinePreset === 'custom' && (
            <DatePicker
              id="pdi-deadline"
              value={values.deadline}
              placeholder="DD/MM/AAAA"
              error={deadlineError || undefined}
              onChange={(d) => {
                set('deadline', d);
                if (deadlineError) setDeadlineError('');
              }}
            />
          )}
        </div>

        <Input
          id="pdi-training"
          label="Treinamento (Opcional)"
          iconLeading={<Icon name="play" size={18} />}
          placeholder="Adicionar treinamento"
          value={values.training}
          onChange={(e) => set('training', e.target.value)}
        />

        <Select
          id="pdi-responsible"
          label="Responsável"
          placeholder="Selecionar responsável"
          options={RESPONSIBLE_OPTIONS}
          value={values.responsible}
          onChange={(v) => set('responsible', v)}
        />

        <Textarea
          id="pdi-notes"
          label="Observações (Opcional)"
          placeholder="Sem observações"
          value={values.notes}
          onChange={(e) => set('notes', e.target.value)}
          rows={3}
        />
      </div>

      <footer className={styles.actions}>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button variant="primary" onClick={handleSave}>
          Salvar
        </Button>
      </footer>
    </div>
  );
}
