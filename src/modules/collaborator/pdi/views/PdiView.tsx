import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Avatar, Badge, Button, Icon, SegmentedControl, Sheet } from '@smartleader/ui';
import { EvaluationLayout } from '../components/EvaluationLayout/EvaluationLayout';
import { PdiComboCard } from '../components/PdiComboCard/PdiComboCard';
import { RegeneratePdiModal } from '../components/modals/RegeneratePdiModal';
import {
  PdiActionForm,
  type PdiActionFormHandle,
  type PdiFormValues,
} from '../components/PdiActionForm/PdiActionForm';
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
import type { PdiAction, PdiCombo } from '../data/types';
import { buildCombos, comboToAction, suggestionToValues } from '../pdiSuggestions';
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
    recommendedContentTitle: action.recommendedContentTitle ?? '',
    recommendedContentMeta: action.recommendedContentMeta ?? '',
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
  const [editingActionId, setEditingActionId] = useState<string | null>(null);
  const [dismissedComboIds, setDismissedComboIds] = useState<string[]>([]);
  const [acceptedComboIds, setAcceptedComboIds] = useState<string[]>([]);
  const [planView, setPlanView] = useState<'list' | 'grid'>('list');
  const [formKey, setFormKey] = useState(0);
  const formRef = useRef<PdiActionFormHandle>(null);

  /* A SIA sintetiza as competências a desenvolver em sugestões (combos), agrupando
     competências próximas. A quantidade escala com o nº de competências. O usuário
     pode regerar por prompt · cada regeração produz uma variação com id próprio, então
     novas sugestões reaparecem mesmo que as anteriores tenham sido aceitas/removidas. */
  const [combos, setCombos] = useState<PdiCombo[]>(() => buildCombos());
  const [prompt, setPrompt] = useState('');
  const [regenerating, setRegenerating] = useState(false);
  const [regenOpen, setRegenOpen] = useState(false);
  const comboVariantRef = useRef(0);
  const regenTimerRef = useRef<number | null>(null);

  const pendingCombos = useMemo(
    () =>
      siaEnabled
        ? combos.filter((c) => !dismissedComboIds.includes(c.id) && !acceptedComboIds.includes(c.id))
        : [],
    [siaEnabled, combos, dismissedComboIds, acceptedComboIds],
  );

  const loadTimerRef = useRef<number | null>(null);

  useEffect(() => {
    loadTimerRef.current = window.setTimeout(() => setLoading(false), SIA_LOADING_MS);
    return () => {
      if (loadTimerRef.current !== null) window.clearTimeout(loadTimerRef.current);
      if (regenTimerRef.current !== null) window.clearTimeout(regenTimerRef.current);
    };
  }, []);

  const regenerate = useCallback(() => {
    if (regenerating) return;
    setRegenerating(true);
    comboVariantRef.current += 1;
    const variant = comboVariantRef.current;
    const promptText = prompt;
    if (regenTimerRef.current !== null) window.clearTimeout(regenTimerRef.current);
    regenTimerRef.current = window.setTimeout(() => {
      setCombos(buildCombos(variant, promptText));
      setRegenerating(false);
      setRegenOpen(false);
      show({ message: 'Novas sugestões geradas pela SIA', variant: 'success' });
    }, 1200);
  }, [prompt, regenerating, show]);

  const addPromptChip = useCallback((text: string) => {
    setPrompt((p) => (p.trim() ? `${p.trim()} ${text}` : text));
  }, []);

  const openNewPlan = useCallback(() => {
    setEditingActionId(null);
    setAppliedValues({ responsible: defaultResponsible });
    setFormKey((k) => k + 1);
    setEditOpen(true);
  }, [defaultResponsible]);

  const openEditAction = useCallback((action: PdiAction) => {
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

  const acceptCombo = useCallback(
    (combo: PdiCombo) => {
      const id = `pdi-${Date.now()}-${combo.id}`;
      addPdiAction(comboToAction(combo, defaultResponsible, id));
      setAcceptedComboIds((prev) => [...prev, combo.id]);
      show({ message: 'Sugestão adicionada ao plano · revise se quiser', variant: 'success' });
    },
    [addPdiAction, defaultResponsible, show],
  );

  const dismissCombo = useCallback(
    (combo: PdiCombo) => {
      setDismissedComboIds((prev) => [...prev, combo.id]);
      show({ message: 'Sugestão removida', variant: 'info' });
    },
    [show],
  );

  function handleSave(action: PdiAction) {
    if (editingActionId) {
      updatePdiAction({ ...action, id: editingActionId });
      setEditOpen(false);
      show({ message: 'PDI atualizado com sucesso!', variant: 'success' });
      return;
    }
    addPdiAction(action);
    setEditOpen(false);
    show({ message: 'Ação de PDI salva com sucesso!', variant: 'success' });
  }

  const hasPdi = pdiActions.length > 0;
  const hasPending = pendingCombos.length > 0;
  /* Loading generativo · a SIA está montando análise + sugestões (skeletons no lugar). */
  const suggestionsLoading = siaEnabled && loading;
  const skeletonCount = Math.max(combos.length, 1);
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
          <header className={`${styles.intro} ${styles.panel}`}>
            <div className={styles.introText}>
              <Badge className={styles.introBadge} type="pill-color" color="blue" icon="dot" size="sm">
                Plano Individual (PDI)
              </Badge>
              <h1 className={styles.title}>Plano de Desenvolvimento Individual</h1>
              <p className={styles.desc}>
                Defina ao menos uma ação de desenvolvimento para {firstName}.{' '}
                {siaEnabled
                  ? 'Aceite uma sugestão da SIA ou crie um PDI do zero.'
                  : 'Crie um PDI do zero.'}
              </p>
            </div>
          </header>

          <div className={styles.stack}>
              {siaEnabled && (
                <section className={`${styles.section} ${styles.panel}`}>
                  <div className={styles.analysisHead}>
                    <p className={styles.sectionTitle}>
                      <Icon name="stars-02" size={18} /> Análise com a SIA
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      iconLeading={<Icon name="refresh-cw-01" size={16} />}
                      onClick={() => setRegenOpen(true)}
                      disabled={loading}
                    >
                      Regerar sugestões
                    </Button>
                  </div>
                  {loading ? (
                    <>
                      <p role="status" className={styles.siaStatus}>
                        <span className={styles.siaStatusIcon}>
                          <Icon name="stars-02" size={15} />
                        </span>
                        A SIA está analisando o desempenho e as competências…
                      </p>
                      <div className={styles.analysisSkeleton} aria-hidden="true">
                        <span className={`${styles.skeleton} ${styles.skelText}`} />
                        <span className={`${styles.skeleton} ${styles.skelText}`} />
                        <span
                          className={`${styles.skeleton} ${styles.skelText}`}
                          style={{ width: '68%' }}
                        />
                      </div>
                    </>
                  ) : (
                    <p className={styles.analysisText}>
                      <strong className={styles.analysisStrong}>{firstName}</strong>{' '}
                      {renderHighlighted(SIA_ANALYSIS)}
                    </p>
                  )}
                </section>
              )}

              {siaEnabled && (suggestionsLoading || hasPending) && (
                <section className={styles.section}>
                  <div className={styles.planHead}>
                    <p className={styles.sectionTitle}>
                      <Icon name="lightbulb-02" size={18} /> Sugestões
                      {hasPending && !suggestionsLoading && (
                        <span className={styles.sectionCount}>{pendingCombos.length}</span>
                      )}
                    </p>
                    {hasPending && !suggestionsLoading && (
                      <SegmentedControl
                        ariaLabel="Visualização das sugestões"
                        value={planView}
                        onChange={setPlanView}
                        options={[
                          { value: 'list', label: <Icon name="rows-01" size={16} /> },
                          { value: 'grid', label: <Icon name="grid-01" size={16} /> },
                        ]}
                      />
                    )}
                  </div>

                  {suggestionsLoading ? (
                    <>
                      <p role="status" className={styles.siaStatus}>
                        <span className={styles.siaStatusIcon}>
                          <Icon name="stars-02" size={15} />
                        </span>
                        A SIA está gerando sugestões de PDI…
                      </p>
                      <ul className={styles.comboList} aria-hidden="true">
                        {Array.from({ length: skeletonCount }).map((_, i) => (
                          <li key={i} className={styles.comboSkeleton}>
                            <span className={`${styles.skeleton} ${styles.skelBadge}`} />
                            <span className={`${styles.skeleton} ${styles.skelTitle}`} />
                            <span className={`${styles.skeleton} ${styles.skelChips}`} />
                            <span className={`${styles.skeleton} ${styles.skelText}`} />
                            <span
                              className={`${styles.skeleton} ${styles.skelText}`}
                              style={{ width: '82%' }}
                            />
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <ul className={styles.comboList} data-view={planView}>
                      {pendingCombos.map((combo) => (
                        <PdiComboCard
                          key={combo.id}
                          combo={combo}
                          onAccept={acceptCombo}
                          onDismiss={dismissCombo}
                        />
                      ))}
                    </ul>
                  )}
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
                    <button type="button" className={styles.addScratch} onClick={openNewPlan}>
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
                          ? 'Aceite uma sugestão acima ou crie um PDI do zero.'
                          : 'Crie um novo PDI para seguir'}
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      size="md"
                      iconLeading={<Icon name="plus" size={16} />}
                      onClick={openNewPlan}
                    >
                      Criar novo PDI
                    </Button>
                  </div>
                )}
              </section>
            </div>
        </div>
      </EvaluationLayout>

      <RegeneratePdiModal
        open={regenOpen}
        prompt={prompt}
        regenerating={regenerating}
        onPromptChange={setPrompt}
        onAddChip={addPromptChip}
        onRegenerate={regenerate}
        onClose={() => setRegenOpen(false)}
      />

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
                {editingActionId ? 'Editar plano de desenvolvimento' : 'Novo plano de desenvolvimento'}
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
          siaSeed={suggestionToValues(AI_SUGGESTIONS[0])}
          siaEnabled={siaEnabled}
          onSave={handleSave}
        />
      </Sheet>
    </>
  );
}
