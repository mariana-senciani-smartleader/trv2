import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import {
  DatePicker,
  Icon,
  Input,
  MultiselectField,
  Popover,
  Select,
  Textarea,
  Toggle,
} from '@smartleader/ui';
import {
  COMPETENCY_OPTIONS,
  DEFAULT_RESPONSIBLE,
  METHODOLOGY_OPTIONS,
  PDI_CATEGORIES,
  PLAN_DEADLINE_PRESETS,
  RESPONSIBLE_OPTIONS,
  SIA_PROMPT_CHIPS,
  type PlanDeadlinePreset,
} from '../../data/mock';
import type { PdiAction, PdiTask, TaskMethodology } from '../../data/types';
import styles from './PdiActionForm.module.css';

export interface PdiTaskValue {
  id: string;
  title: string;
  methodology: TaskMethodology;
  customLabel?: string;
  date: Date | null;
  done: boolean;
}

export interface PdiFormValues {
  visibleToCollaborator: boolean;
  visibleToLeader: boolean;
  category: string;
  /** O que vamos desenvolver. */
  action: string;
  /** Por que isso importa agora. */
  why: string;
  /** Compat · subtítulo na lista "Seu plano" (sincronizado com why). */
  develop: string;
  tasks: PdiTaskValue[];
  /** Competência principal (rótulo). */
  mainCompetency: string;
  deadlinePreset: PlanDeadlinePreset;
  /** Até quando. */
  deadline: Date | null;
  training: string;
  recommendedContentTitle: string;
  recommendedContentMeta: string;
  competencies: string[];
  responsible: string;
  notes: string;
}

const EMPTY: PdiFormValues = {
  visibleToCollaborator: true,
  visibleToLeader: true,
  category: '',
  action: '',
  why: '',
  develop: '',
  tasks: [],
  mainCompetency: '',
  deadlinePreset: '90',
  deadline: null,
  training: '',
  recommendedContentTitle: '',
  recommendedContentMeta: '',
  competencies: [],
  responsible: DEFAULT_RESPONSIBLE,
  notes: '',
};

export interface PdiActionFormHandle {
  submit: () => void;
}

export interface PdiActionFormProps {
  initialValues?: Partial<PdiFormValues>;
  /** Título da sugestão da SIA que originou o plano (mostra "Originado de"). */
  sourceTitle?: string;
  /** Plano-semente usado quando se gera com a SIA a partir do zero. */
  siaSeed?: Partial<PdiFormValues>;
  /** SIA ligada · exibe o bloco da SIA no topo. Desligada, o form é 100% manual. */
  siaEnabled?: boolean;
  onSave: (action: PdiAction) => void;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('pt-BR');
}

function addDays(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function toInputDate(d: Date | null): string {
  if (!d) return '';
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function fromInputDate(v: string): Date | null {
  if (!v) return null;
  const [y, m, d] = v.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Resolve o prazo final (dd/mm/aaaa) a partir do preset ou data custom. */
function resolveDeadline(values: PdiFormValues): string {
  if (values.deadlinePreset === 'custom') {
    return values.deadline ? formatDate(values.deadline) : '';
  }
  const preset = PLAN_DEADLINE_PRESETS.find((p) => p.value === values.deadlinePreset);
  return formatDate(addDays(preset?.days ?? 90));
}

const CUSTOM_COLOR = 'var(--sl-sia-tone-violet)';
const NONE_COLOR = 'var(--sl-text-tertiary)';

function methodologyColor(m: TaskMethodology): string {
  if (m === 'custom') return CUSTOM_COLOR;
  if (m === 'none') return NONE_COLOR;
  return METHODOLOGY_OPTIONS.find((o) => o.value === m)?.color ?? NONE_COLOR;
}

function methodologyLabel(task: Pick<PdiTaskValue, 'methodology' | 'customLabel'>): string {
  if (task.methodology === 'custom') return task.customLabel?.trim() || 'Personalizada';
  if (task.methodology === 'none') return 'Sem metodologia';
  return METHODOLOGY_OPTIONS.find((o) => o.value === task.methodology)?.label ?? task.methodology;
}

const STANDARD_METHODOLOGIES = ['pratica', 'social', 'formal'];

/* Reescritas alternativas do "por que importa" · dão sensação de regeneração
   pela SIA a cada "Refazer" (mock · no produto viriam da API). */
const ALT_WHY = [
  'Priorizamos esta frente porque é a de maior impacto no ciclo atual e destrava outras competências dependentes — avançar aqui gera efeito cascata no desempenho.',
  'Os dados da avaliação e os feedbacks recentes apontam esta como a alavanca de desenvolvimento mais urgente. Endereçá-la agora acelera a evolução e reduz riscos no médio prazo.',
];

const VARIANT_PRESETS: PlanDeadlinePreset[] = ['90', '30', '180'];

/** Gera uma variação dos valores da SIA (reordena tarefas, alterna prazo e "porquê"). */
function buildVariant(base: Partial<PdiFormValues>, variant: number): Partial<PdiFormValues> {
  if (variant === 0) return base;

  const baseTasks = base.tasks ?? [];
  const shift = baseTasks.length ? variant % baseTasks.length : 0;
  const tasks = baseTasks.map((_, i) => baseTasks[(i + shift) % baseTasks.length]);

  const whyPool = [base.why ?? '', ...ALT_WHY].filter(Boolean);
  const why = whyPool.length ? whyPool[variant % whyPool.length] : base.why;

  const preset = VARIANT_PRESETS[variant % VARIANT_PRESETS.length];
  const days = preset === '180' ? 180 : Number(preset);

  return {
    ...base,
    why,
    develop: why,
    tasks,
    deadlinePreset: preset,
    deadline: addDays(days),
  };
}

export const PdiActionForm = forwardRef<PdiActionFormHandle, PdiActionFormProps>(function PdiActionForm(
  { initialValues, sourceTitle, siaSeed, siaEnabled = true, onSave },
  ref,
) {
  const siaValues = useRef<Partial<PdiFormValues>>(initialValues ?? {});
  const [values, setValues] = useState<PdiFormValues>({ ...EMPTY, ...initialValues });
  const [manual, setManual] = useState(false);
  const [generated, setGenerated] = useState(Boolean(sourceTitle));
  const [actionError, setActionError] = useState('');
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [openMethodTaskId, setOpenMethodTaskId] = useState<string | null>(null);
  const [customInput, setCustomInput] = useState<{ taskId: string; value: string } | null>(null);
  /* Criar do zero (sem sugestão de origem) já abre o editor da SIA direto ·
     vindo de sugestão, começa no meta compacto ("Usar SIA"). */
  const [composeMode, setComposeMode] = useState(!sourceTitle);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const genTimer = useRef<number | null>(null);
  const variantRef = useRef(0);

  useEffect(
    () => () => {
      if (genTimer.current !== null) window.clearTimeout(genTimer.current);
    },
    [],
  );

  /* SIA disponível no topo enquanto o usuário não optar por preencher manualmente
     · vale tanto pra plano vindo de sugestão quanto criado do zero. Desligada a
     SIA (modo manual global), o bloco nunca aparece. */
  const siaActive = siaEnabled && !manual;

  /* Corpo do form só aparece depois de uma ação: gerar com a SIA (`generated`),
     preencher manualmente (`manual`), ou editar um plano existente
     (`generated` já inicia true via `sourceTitle`). Sem SIA, aparece direto. */
  const showForm = !siaEnabled || generated || manual;

  function set<K extends keyof PdiFormValues>(key: K, value: PdiFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function updateTask(id: string, patch: Partial<PdiTaskValue>) {
    setValues((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }

  function addTask() {
    setValues((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        { id: `t-${Date.now()}`, title: '', methodology: 'pratica', date: addDays(30), done: false },
      ],
    }));
  }

  function removeTask(id: string) {
    setValues((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  }

  /** Gera o plano com skeleton · aplica uma variação da SIA a cada chamada.
     Sem valores de origem (plano do zero), usa o seed padrão. */
  function runGeneration() {
    setGenerating(true);
    variantRef.current += 1;
    const variant = variantRef.current;
    const hasSiaContent = Boolean(siaValues.current.action || siaValues.current.tasks?.length);
    const base = hasSiaContent ? siaValues.current : (siaSeed ?? {});
    if (genTimer.current !== null) window.clearTimeout(genTimer.current);
    genTimer.current = window.setTimeout(() => {
      setValues((prev) => ({ ...EMPTY, ...buildVariant(base, variant), responsible: prev.responsible }));
      setManual(false);
      setGenerated(true);
      setGenerating(false);
    }, 1400);
  }

  function regenerate() {
    runGeneration();
  }

  function addChip(text: string) {
    setPrompt((p) => (p.trim() ? `${p.trim()} ${text}` : text));
  }

  /* CTA "Gerar com SIA" · envia o texto descrito (o prompt) pra consulta e
     gera o plano. (Mock: `runGeneration` usa o seed; o prompt fica pronto pra
     alimentar o backend real quando existir.) */
  function generateWithSia() {
    if (!prompt.trim()) return;
    setComposeMode(false);
    runGeneration();
  }

  function fillManually() {
    setManual(true);
    setValues((prev) => ({
      ...prev,
      action: '',
      why: '',
      develop: '',
      tasks: [],
      training: '',
      recommendedContentTitle: '',
      recommendedContentMeta: '',
    }));
  }

  function handleSave() {
    const missingAction = values.action.trim().length === 0;
    setActionError(missingAction ? 'Informe o que vamos desenvolver.' : '');
    if (missingAction) return;

    const tasks: PdiTask[] = values.tasks
      .filter((t) => t.title.trim().length > 0)
      .map((t) => ({
        id: t.id,
        title: t.title.trim(),
        methodology: t.methodology,
        customLabel: t.methodology === 'custom' ? t.customLabel?.trim() : undefined,
        date: t.date ? formatDate(t.date) : '',
        done: t.done,
      }));

    onSave({
      id: `pdi-${Date.now()}`,
      visibleToCollaborator: values.visibleToCollaborator,
      visibleToLeader: values.visibleToLeader,
      category: values.category,
      action: values.action.trim(),
      develop: values.why.trim(),
      why: values.why.trim(),
      deadline: resolveDeadline(values),
      training: values.training.trim(),
      recommendedContentTitle: values.recommendedContentTitle.trim(),
      recommendedContentMeta: values.recommendedContentMeta.trim(),
      competencies: values.competencies,
      mainCompetency: values.mainCompetency.trim(),
      tasks,
      responsible: values.responsible,
      notes: values.notes.trim(),
    });
  }

  useImperativeHandle(ref, () => ({ submit: handleSave }));

  const distribution = useMemo(() => {
    const total = values.tasks.length || 1;
    const standard = METHODOLOGY_OPTIONS.map((o) => {
      const count = values.tasks.filter((t) => t.methodology === o.value).length;
      return { key: o.value as string, label: o.label as string, color: o.color as string, count, pct: (count / total) * 100 };
    });
    const otherCount = values.tasks.filter((t) => !STANDARD_METHODOLOGIES.includes(t.methodology)).length;
    if (otherCount > 0) {
      standard.push({
        key: 'other',
        label: 'Outros',
        color: 'var(--sl-gray-300, var(--sl-text-tertiary))',
        count: otherCount,
        pct: (otherCount / total) * 100,
      });
    }
    return standard;
  }, [values.tasks]);

  const hasContent = values.recommendedContentTitle.trim().length > 0;

  return (
    <div className={styles.form}>
      {siaActive && (
        <div className={styles.source}>
          {sourceTitle ? (
            <>
              <span className={styles.sourceLabel}>Originado de</span>
              <p className={styles.sourceTitle}>{sourceTitle}</p>
            </>
          ) : (
            <span className={styles.sourceLabel}>Montar com a SIA</span>
          )}

          {composeMode ? (
            <>
              <span className={styles.composeHead}>
                <Icon name="stars-02" size={15} /> Descreva a situação. A SIA cria o plano.
              </span>
              <textarea
                className={styles.composeInput}
                rows={2}
                placeholder="Descreva o contexto, o problema ou o objetivo…"
                aria-label="Descreva a situação para a SIA"
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  /* auto-grow · acompanha o conteúdo sem barra de rolagem */
                  e.target.style.height = 'auto';
                  e.target.style.height = `${e.target.scrollHeight}px`;
                }}
              />
              <div className={styles.chips}>
                {SIA_PROMPT_CHIPS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    className={styles.chip}
                    title={c.prompt}
                    onClick={() => addChip(c.prompt)}
                  >
                    <Icon name={c.icon} size={14} /> {c.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={styles.generateBtn}
                onClick={generateWithSia}
                disabled={!prompt.trim()}
              >
                <Icon name="stars-02" size={16} /> Gerar com SIA
              </button>
            </>
          ) : (
            <div className={styles.sourceMeta}>
              <span className={styles.sourceOrigin}>
                <Icon name="stars-02" size={14} />{' '}
                {sourceTitle
                  ? 'Gerado a partir da análise de desempenho'
                  : 'Descreva a situação e a SIA monta o plano pra você'}
              </span>
              <button type="button" className={styles.sourceLink} onClick={() => setComposeMode(true)}>
                Usar SIA
              </button>
            </div>
          )}

          <div className={styles.sourceDivider}>
            <button type="button" className={styles.manualLink} onClick={fillManually}>
              ou preencher manualmente
            </button>
          </div>
        </div>
      )}

      {generating ? (
        <div className={styles.skeleton} aria-hidden="true">
          <span className={styles.skelLabel} />
          <span className={styles.skelLineLg} />
          <span className={styles.skelBox} />
          <span className={styles.skelLine} />
          <span className={styles.skelCard} />
          <span className={styles.skelCard} />
          <span className={styles.skelCard} />
        </div>
      ) : showForm ? (
        <>
          {siaActive && generated && (
            <div className={styles.suggestedHead}>
              <span className={styles.suggestedLabel}>
                <Icon name="stars-02" size={15} /> Plano sugerido
              </span>
              <button type="button" className={styles.regenBtn} onClick={regenerate}>
                <Icon name="refresh-cw-02" size={14} /> Refazer
              </button>
            </div>
          )}

          <div className={styles.field}>
        <label className={styles.fieldLabel} htmlFor="pdi-action">
          O que vamos desenvolver <span className={styles.required}>*</span>
        </label>
        <Input
          id="pdi-action"
          placeholder="Descreva a competência ou comportamento a desenvolver"
          value={values.action}
          error={actionError || undefined}
          onChange={(e) => {
            set('action', e.target.value);
            if (actionError) setActionError('');
          }}
        />
      </div>

      <div className={styles.whyField}>
        <Textarea
          id="pdi-why"
          label="Por que isso importa agora"
          placeholder="O contexto e o impacto esperado desse desenvolvimento"
          value={values.why}
          onChange={(e) => set('why', e.target.value)}
          rows={7}
        />
      </div>

      {/* --- Tarefas do plano --- */}
      <div className={styles.tasksBlock}>
        <div className={styles.tasksHead}>
          <span className={styles.fieldLabel}>Tarefas do plano</span>
          <span className={styles.methodologyHint}>Metodologia 70:20:10</span>
        </div>

        <div className={styles.taskList}>
          {values.tasks.map((task) => (
            <div key={task.id} className={styles.taskItem}>
              <div className={styles.taskTop}>
                <input
                  className={styles.taskTitle}
                  placeholder="Descreva a tarefa"
                  value={task.title}
                  onChange={(e) => updateTask(task.id, { title: e.target.value })}
                />
                <button
                  type="button"
                  className={styles.taskRemove}
                  aria-label="Remover tarefa"
                  onClick={() => removeTask(task.id)}
                >
                  <Icon name="trash-01" size={14} />
                </button>
              </div>
              <div className={styles.taskBottom}>
                <Popover
                  open={openMethodTaskId === task.id}
                  onOpenChange={(o) => {
                    setOpenMethodTaskId(o ? task.id : null);
                    if (!o) setCustomInput(null);
                  }}
                  placement="bottom-start"
                  trigger={
                    <button
                      type="button"
                      className={styles.methodTag}
                      style={{ '--tag-color': methodologyColor(task.methodology) } as CSSProperties}
                      aria-label="Metodologia da tarefa"
                    >
                      <span className={styles.methodDot} />
                      {methodologyLabel(task)}
                      <Icon name="chevron-down" size={12} />
                    </button>
                  }
                >
                  {customInput?.taskId === task.id ? (
                    <div className={styles.methodCustom}>
                      <span className={styles.methodCustomLabel}>Metodologia personalizada</span>
                      <input
                        className={styles.methodCustomInput}
                        autoFocus
                        placeholder="Ex.: Mentoria, Job rotation…"
                        value={customInput.value}
                        onChange={(e) => setCustomInput({ taskId: task.id, value: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && customInput.value.trim()) {
                            updateTask(task.id, { methodology: 'custom', customLabel: customInput.value.trim() });
                            setCustomInput(null);
                            setOpenMethodTaskId(null);
                          }
                        }}
                      />
                      <div className={styles.methodCustomActions}>
                        <button
                          type="button"
                          className={styles.methodCustomCancel}
                          onClick={() => setCustomInput(null)}
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          className={styles.methodCustomSave}
                          disabled={!customInput.value.trim()}
                          onClick={() => {
                            updateTask(task.id, { methodology: 'custom', customLabel: customInput.value.trim() });
                            setCustomInput(null);
                            setOpenMethodTaskId(null);
                          }}
                        >
                          Adicionar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.methodMenu}>
                      {METHODOLOGY_OPTIONS.map((o) => (
                        <button
                          key={o.value}
                          type="button"
                          className={styles.methodOption}
                          data-active={o.value === task.methodology ? 'true' : 'false'}
                          onClick={() => {
                            updateTask(task.id, { methodology: o.value, customLabel: undefined });
                            setOpenMethodTaskId(null);
                          }}
                        >
                          <span className={styles.methodOptionDot} style={{ background: o.color }} />
                          <span className={styles.methodOptionText}>
                            <span className={styles.methodOptionTitle}>
                              {o.weight}% — {o.title}
                            </span>
                            <span className={styles.methodOptionHint}>{o.hint}</span>
                          </span>
                        </button>
                      ))}

                      <div className={styles.methodDivider} />

                      <button
                        type="button"
                        className={styles.methodOption}
                        data-active={task.methodology === 'none' ? 'true' : 'false'}
                        onClick={() => {
                          updateTask(task.id, { methodology: 'none', customLabel: undefined });
                          setOpenMethodTaskId(null);
                        }}
                      >
                        <span className={styles.methodOptionDot} style={{ background: NONE_COLOR }} />
                        <span className={styles.methodOptionText}>
                          <span className={styles.methodOptionTitle}>Sem metodologia</span>
                          <span className={styles.methodOptionHint}>Tarefa livre, fora do 70:20:10</span>
                        </span>
                      </button>

                      <button
                        type="button"
                        className={styles.methodOption}
                        onClick={() => setCustomInput({ taskId: task.id, value: task.customLabel ?? '' })}
                      >
                        <span className={styles.methodOptionIcon}>
                          <Icon name="plus" size={14} />
                        </span>
                        <span className={styles.methodOptionText}>
                          <span className={styles.methodOptionTitle}>Personalizada…</span>
                          <span className={styles.methodOptionHint}>Criar uma metodologia própria</span>
                        </span>
                      </button>
                    </div>
                  )}
                </Popover>
                <input
                  type="date"
                  className={styles.taskDate}
                  value={toInputDate(task.date)}
                  aria-label="Prazo da tarefa"
                  onChange={(e) => updateTask(task.id, { date: fromInputDate(e.target.value) })}
                />
              </div>
            </div>
          ))}

          <button type="button" className={styles.addTask} onClick={addTask}>
            <Icon name="plus" size={16} /> Adicionar tarefa
          </button>
        </div>

        {values.tasks.length > 0 && (
          <div className={styles.distribution}>
            <span className={styles.distLabel}>Distribuição</span>
            <div className={styles.distBar}>
              {distribution.map((d) => (
                <span
                  key={d.key}
                  className={styles.distSeg}
                  style={{ width: `${d.pct}%`, background: d.color }}
                />
              ))}
            </div>
            <div className={styles.distLegend}>
              {distribution.map((d) => (
                <span key={d.key} className={styles.distLegendItem}>
                  <span className={styles.distDot} style={{ background: d.color }} />
                  {d.label}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* --- Prazo + competência principal --- */}
      <div className={styles.twoCol}>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>Até quando</span>
          <DatePicker
            id="pdi-deadline"
            value={values.deadline ?? (values.deadlinePreset !== 'custom' ? addDays(Number(values.deadlinePreset === '180' ? 180 : values.deadlinePreset)) : null)}
            placeholder="DD/MM/AAAA"
            onChange={(d) => {
              set('deadline', d);
              set('deadlinePreset', 'custom');
            }}
          />
          <div className={styles.presets} role="group" aria-label="Prazo">
            {PLAN_DEADLINE_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                className={`${styles.preset} ${values.deadlinePreset === preset.value ? styles.presetActive : ''}`}
                aria-pressed={values.deadlinePreset === preset.value}
                onClick={() => {
                  set('deadlinePreset', preset.value);
                  set('deadline', addDays(preset.days));
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="pdi-main-competency">
            Competência principal
          </label>
          <Input
            id="pdi-main-competency"
            placeholder="Ex.: Comunicação"
            value={values.mainCompetency}
            onChange={(e) => set('mainCompetency', e.target.value)}
          />
        </div>
      </div>

      {/* --- Conteúdo recomendado --- */}
      {hasContent && (
        <div className={styles.field}>
          <span className={styles.fieldLabel}>Conteúdo recomendado</span>
          <div className={styles.contentCard}>
            <span className={styles.contentIcon}>
              <Icon name="play" size={18} />
            </span>
            <div className={styles.contentText}>
              <p className={styles.contentTitle}>{values.recommendedContentTitle}</p>
              <p className={styles.contentMeta}>{values.recommendedContentMeta}</p>
            </div>
          </div>
        </div>
      )}

      {/* --- Configurações avançadas --- */}
      <div className={styles.advanced}>
        <button
          type="button"
          className={styles.advancedToggle}
          aria-expanded={advancedOpen}
          onClick={() => setAdvancedOpen((o) => !o)}
        >
          <Icon name={advancedOpen ? 'chevron-down' : 'chevron-right'} size={16} /> Configurações avançadas
        </button>

        {advancedOpen && (
          <div className={styles.advancedBody}>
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
              label="Categoria (Opcional)"
              placeholder="Selecione a categoria"
              options={PDI_CATEGORIES}
              value={values.category}
              onChange={(v) => set('category', v)}
            />

            <MultiselectField
              id="pdi-competencies"
              label="Competências/Comportamentos"
              placeholder="Selecione as competências"
              options={COMPETENCY_OPTIONS}
              value={values.competencies}
              onChange={(v) => set('competencies', v)}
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
        )}
      </div>
        </>
      ) : null}
    </div>
  );
});
