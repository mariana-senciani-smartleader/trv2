import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Avatar, Badge, Button, Icon, Sheet } from '@smartleader/ui';
import { EvaluationLayout } from '../components/EvaluationLayout/EvaluationLayout';
import { AiSuggestionCard } from '../components/AiSuggestionCard/AiSuggestionCard';
import {
  PdiActionForm,
  type PdiActionFormHandle,
  type PdiFormValues,
} from '../components/PdiActionForm/PdiActionForm';
import { PdiSuggestionPreviewModal } from '../components/modals/PdiSuggestionPreviewModal';
import {
  AI_SUGGESTIONS,
  COMPETENCIES,
  DEADLINE_PRESETS,
  DEFAULT_RESPONSIBLE,
  DEFAULT_RESPONSIBLE_LEADER,
  JULIA,
  RESPONSIBLE_OPTIONS,
  SIA_ANALYSIS,
  TEAM_MEMBER,
} from '../data/mock';
import type { AiActionSuggestion, PdiAction } from '../data/types';
import { suggestionToValues, suggestionVisual } from '../pdiSuggestions';
import { buildSteps } from '../steps';
import { useFlow } from '../hooks/useFlow';
import { useToast } from '../hooks/useToast';
import { useDevMode } from '../../../../hooks/useDevMode';
import styles from './PdiView.module.css';

const SIA_LOADING_MS = 1300;

export interface PdiViewProps {
  onConfirmFinish: () => void;
}

function competencyName(id: string): string {
  return COMPETENCIES.find((c) => c.id === id)?.name ?? id;
}

function responsibleLabel(value: string): string {
  return RESPONSIBLE_OPTIONS.find((r) => r.value === value)?.label ?? value;
}

function deadlineText(action: PdiAction): string {
  return DEADLINE_PRESETS.find((p) => p.value === action.deadline)?.label ?? action.deadline;
}

/** Prazo absoluto (dd/mm/aaaa) a partir do offset em dias da sugestão. */
function deadlineFromOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('pt-BR');
}

/** Renderiza texto com trechos **...** em negrito de destaque. */
function renderHighlighted(text: string): ReactNode[] {
  return text.split(/\*\*(.+?)\*\*/g).map((seg, i) =>
    i % 2 === 1 ? (
      <strong key={i} className={styles.analysisStrong}>
        {seg}
      </strong>
    ) : (
      <Fragment key={i}>{seg}</Fragment>
    ),
  );
}

function parseBrDate(value: string): Date | null {
  const m = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])) : null;
}

/** Converte um PDI já salvo de volta nos valores do formulário (edição). */
function actionToValues(action: PdiAction): Partial<PdiFormValues> {
  return {
    action: action.action,
    why: action.why,
    develop: action.develop,
    tasks: action.tasks.map((t) => ({
      id: t.id,
      title: t.title,
      methodology: t.methodology,
      customLabel: t.customLabel,
      date: parseBrDate(t.date),
      done: t.done,
    })),
    mainCompetency: action.mainCompetency,
    competencies: action.competencies,
    deadline: parseBrDate(action.deadline),
    deadlinePreset: 'custom',
    training: action.training,
    responsible: action.responsible,
    category: action.category,
    notes: action.notes,
    visibleToCollaborator: action.visibleToCollaborator,
    visibleToLeader: action.visibleToLeader,
  };
}

export function PdiView({ onConfirmFinish }: PdiViewProps) {
  const {
    relation,
    goToList,
    goToForm,
    goToFeedback,
    goToConsenso,
    pdiActions,
    addPdiAction,
    updatePdiAction,
    removePdiAction,
  } = useFlow();
  const { siaEnabled } = useDevMode();
  const { show } = useToast();

  const isLeader = relation === 'leader';
  const evaluated = isLeader ? TEAM_MEMBER : JULIA;
  const defaultResponsible = isLeader ? DEFAULT_RESPONSIBLE_LEADER : DEFAULT_RESPONSIBLE;

  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [appliedValues, setAppliedValues] = useState<Partial<PdiFormValues>>({});
  const [editingSuggestionId, setEditingSuggestionId] = useState<string | null>(null);
  const [editingActionId, setEditingActionId] = useState<string | null>(null);
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [previewSuggestion, setPreviewSuggestion] = useState<AiActionSuggestion | null>(null);
  const [formKey, setFormKey] = useState(0);
  const formRef = useRef<PdiActionFormHandle>(null);

  const sourceTitle = editingSuggestionId
    ? AI_SUGGESTIONS.find((s) => s.id === editingSuggestionId)?.title
    : undefined;

  /* DoD · no máximo 5 sugestões, com acento/ícone/nome da categoria. */
  const suggestions = useMemo(
    () => AI_SUGGESTIONS.slice(0, 5).map((s) => ({ suggestion: s, ...suggestionVisual(s) })),
    [],
  );
  const loadTimerRef = useRef<number | null>(null);

  useEffect(() => {
    loadTimerRef.current = window.setTimeout(() => setLoading(false), SIA_LOADING_MS);
    return () => {
      if (loadTimerRef.current !== null) window.clearTimeout(loadTimerRef.current);
    };
  }, []);

  const openEdit = useCallback(
    (suggestion: AiActionSuggestion | null) => {
      const base = suggestion ? suggestionToValues(suggestion) : {};
      setEditingSuggestionId(suggestion?.id ?? null);
      setEditingActionId(null);
      setAppliedValues({ ...base, responsible: defaultResponsible });
      setFormKey((k) => k + 1);
      setEditOpen(true);
    },
    [defaultResponsible],
  );

  const openEditAction = useCallback((action: PdiAction) => {
    setEditingSuggestionId(null);
    setEditingActionId(action.id);
    setAppliedValues(actionToValues(action));
    setFormKey((k) => k + 1);
    setEditOpen(true);
  }, []);

  const handleRemove = useCallback(
    (action: PdiAction) => {
      removePdiAction(action.id);
      show({ message: 'PDI removido', variant: 'info' });
    },
    [removePdiAction, show],
  );

  const applySuggestion = useCallback(
    (suggestion: AiActionSuggestion) => {
      setPreviewSuggestion(null);
      show({ message: 'Sugestão aplicada · revise e salve o PDI', variant: 'info' });
      openEdit(suggestion);
    },
    [openEdit, show],
  );

  const viewSuggestion = useCallback(
    (suggestion: AiActionSuggestion) => {
      if (appliedIds.includes(suggestion.id)) openEdit(suggestion);
      else setPreviewSuggestion(suggestion);
    },
    [appliedIds, openEdit],
  );

  function handleSave(action: PdiAction) {
    if (editingActionId) {
      updatePdiAction({ ...action, id: editingActionId });
      setEditOpen(false);
      show({ message: 'PDI atualizado com sucesso!', variant: 'success' });
      return;
    }
    addPdiAction(action);
    if (editingSuggestionId) {
      setAppliedIds((prev) => (prev.includes(editingSuggestionId) ? prev : [...prev, editingSuggestionId]));
    }
    setEditOpen(false);
    show({ message: 'Ação de PDI salva com sucesso!', variant: 'success' });
  }

  const hasPdi = pdiActions.length > 0;
  const firstName = evaluated.name.split(' ')[0];

  return (
    <>
      <EvaluationLayout
        person={evaluated}
        steps={buildSteps(relation, 'report')}
        onClose={goToList}
        footer={
          <>
            <span className={hasPdi ? styles.footerHint : styles.footerWarning}>
              {hasPdi ? (
                <>
                  <Icon name="check-circle" size={16} /> {pdiActions.length}{' '}
                  {pdiActions.length === 1 ? 'ação de PDI criada' : 'ações de PDI criadas'}
                </>
              ) : (
                <>
                  <Icon name="alert-circle" size={16} /> Crie ao menos um PDI para continuar
                </>
              )}
            </span>
            <Button variant="secondary" onClick={() => (isLeader ? goToFeedback() : goToForm())}>
              Voltar
            </Button>
            <Button
              variant="primary"
              disabled={!hasPdi}
              onClick={() => (isLeader ? goToConsenso() : onConfirmFinish())}
            >
              Próxima Etapa
            </Button>
          </>
        }
      >
        <div className={styles.content}>
          <header className={styles.intro}>
            <div className={styles.introText}>
              <Badge className={styles.introBadge} type="pill-color" color="blue" icon="dot" size="sm">
                Plano Individual (PDI)
              </Badge>
              <h1 className={styles.title}>Plano de Desenvolvimento Individual</h1>
              <p className={styles.desc}>
                Defina ao menos uma ação de desenvolvimento para {firstName}.{' '}
                {siaEnabled ? 'Aplique uma sugestão da SIA ou crie um PDI do zero.' : 'Crie um PDI do zero.'}
              </p>
            </div>
          </header>

          {siaEnabled && loading ? (
            <div className={styles.loading}>
              <span className={styles.spinner} aria-hidden="true" />
              <p className={styles.loadingTitle}>A SIA está gerando sugestões de PDI...</p>
              <p className={styles.loadingSub}>
                Analisando os resultados da avaliação, competências e o histórico recente.
              </p>
            </div>
          ) : (
            <div className={styles.stack}>
              {siaEnabled && (
                <section className={styles.section}>
                  <div className={styles.analysisHead}>
                    <p className={styles.sectionTitle}>
                      <Icon name="stars-02" size={18} /> Análise com a SIA
                    </p>
                  </div>
                  <span className={styles.aiBadge}>
                    <Icon name="stars-02" size={13} /> análise gerada pela IA
                  </span>
                  <p className={styles.analysisText}>
                    <strong className={styles.analysisStrong}>{firstName}</strong>{' '}
                    {renderHighlighted(SIA_ANALYSIS)}
                  </p>
                  <p className={styles.suggestedLabel}>PDIs sugeridos · {suggestions.length}</p>
                  <div className={styles.grid}>
                    {suggestions.map(({ suggestion, accent, icon }) => (
                      <AiSuggestionCard
                        key={suggestion.id}
                        suggestion={suggestion}
                        accent={accent}
                        icon={icon}
                        categoryName={suggestion.competencyName}
                        deadlineLabel={deadlineFromOffset(suggestion.deadlineOffsetDays)}
                        applied={appliedIds.includes(suggestion.id)}
                        appliedToName={evaluated.name}
                        onApply={applySuggestion}
                        onView={viewSuggestion}
                      />
                    ))}
                  </div>
                </section>
              )}

              <section className={styles.section}>
                <div className={styles.planHead}>
                  <p className={styles.sectionTitle}>
                    <Icon name="target-04" size={18} /> Seu plano
                    <span className={styles.sectionCount} data-has={hasPdi ? 'true' : 'false'}>
                      {pdiActions.length}
                    </span>
                  </p>
                </div>

                {hasPdi ? (
                  <>
                  <ul className={styles.createdList}>
                    {pdiActions.map((action) => (
                      <li key={action.id} className={styles.createdItem}>
                        <div className={styles.createdBody}>
                          <p className={styles.createdTitle}>{action.action}</p>
                          {action.develop && <p className={styles.createdDevelop}>{action.develop}</p>}
                          <div className={styles.createdMeta}>
                            <span className={styles.metaChip}>
                              <Icon name="calendar-check-01" size={12} /> {deadlineText(action)}
                            </span>
                            <span className={styles.metaChip}>
                              <Icon name="user-01" size={12} /> {responsibleLabel(action.responsible)}
                            </span>
                            {action.competencies.map((id) => (
                              <span key={id} className={styles.metaTag}>
                                {competencyName(id)}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className={styles.createdActions}>
                          <button
                            type="button"
                            className={styles.createdAction}
                            aria-label="Editar PDI"
                            onClick={() => openEditAction(action)}
                          >
                            <Icon name="edit-02" size={16} />
                          </button>
                          <button
                            type="button"
                            className={`${styles.createdAction} ${styles.createdActionDanger}`}
                            aria-label="Remover PDI"
                            onClick={() => handleRemove(action)}
                          >
                            <Icon name="trash-01" size={16} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className={styles.addScratch} onClick={() => openEdit(null)}>
                    <Icon name="plus" size={16} /> Criar novo PDI
                  </button>
                  </>
                ) : (
                  <div className={styles.planEmpty}>
                    <span className={styles.planEmptyIcon}>
                      <Icon name="clipboard-check" size={22} />
                    </span>
                    <div className={styles.planEmptyText}>
                      <p className={styles.planEmptyTitle}>Nenhuma ação ainda</p>
                      <p className={styles.planEmptySub}>
                        {siaEnabled
                          ? 'Esta etapa é obrigatória. Aplique uma sugestão acima ou crie um PDI do zero.'
                          : 'Crie um novo PDI para seguir'}
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      size="md"
                      iconLeading={<Icon name="plus" size={16} />}
                      onClick={() => openEdit(null)}
                    >
                      Criar novo PDI
                    </Button>
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </EvaluationLayout>

      {previewSuggestion && (
        <PdiSuggestionPreviewModal
          key={previewSuggestion.id}
          suggestion={previewSuggestion}
          accent={suggestionVisual(previewSuggestion).accent}
          icon={suggestionVisual(previewSuggestion).icon}
          onApply={applySuggestion}
          onClose={() => setPreviewSuggestion(null)}
        />
      )}

      <Sheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        side="right"
        size="lg"
        title={
          <span className={styles.drawerTitle}>
            <Avatar size="md" src={evaluated.avatarUrl} alt={evaluated.name} />
            <span className={styles.drawerTitleText}>
              <span className={styles.drawerTitleName}>
                {editingActionId || appliedIds.includes(editingSuggestionId ?? '')
                  ? 'Editar plano de desenvolvimento'
                  : 'Novo plano de desenvolvimento'}
              </span>
              <span className={styles.drawerTitleSub}>
                {evaluated.name} · {evaluated.role}
              </span>
            </span>
          </span>
        }
        actions={
          <>
            <span className={styles.drawerHint}>Revise, ajuste ou regere se precisar</span>
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={() => formRef.current?.submit()}>
              {editingActionId ? 'Salvar plano' : 'Criar plano'}
            </Button>
          </>
        }
      >
        <PdiActionForm
          key={formKey}
          ref={formRef}
          initialValues={appliedValues}
          sourceTitle={editingSuggestionId ? sourceTitle : undefined}
          siaSeed={suggestionToValues(AI_SUGGESTIONS[0])}
          siaEnabled={siaEnabled}
          onSave={handleSave}
        />
      </Sheet>
    </>
  );
}
