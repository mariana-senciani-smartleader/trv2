import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Icon, Modal } from '@smartleader/ui';
import { EvaluationLayout } from '../components/EvaluationLayout/EvaluationLayout';
import type { ProfilePanelStep } from '../components/ProfilePanel/ProfilePanel';
import { ResultReport } from '../components/ResultReport/ResultReport';
import { PdiActionForm, type PdiFormValues } from '../components/PdiActionForm/PdiActionForm';
import { AiSuggestionCard } from '../components/AiSuggestionCard/AiSuggestionCard';
import { FinishConfirmModal } from '../components/modals/FinishConfirmModal';
import {
  AI_SUGGESTIONS,
  COMPETENCIES,
  DEADLINE_PRESETS,
  DEFAULT_RESPONSIBLE,
  JULIA,
  RESPONSIBLE_OPTIONS,
  type DeadlinePreset,
} from '../data/mock';
import type { AiActionSuggestion, PdiAction } from '../data/types';
import { useFlow } from '../hooks/useFlow';
import { useToast } from '../hooks/useToast';
import styles from './ReportView.module.css';

export interface ReportViewProps {
  readOnly?: boolean;
  onConfirmFinish?: () => void;
}

type DrawerPhase = 'loading' | 'list' | 'edit';

const DRAWER_MIN = 360;
const DRAWER_MAX = 760;
const DRAWER_DEFAULT = 460;
const DRAWER_STORAGE_KEY = 'pdi-drawer-width';
const SIA_LOADING_MS = 1300;

function readStoredDrawerWidth(): number {
  try {
    const saved = Number(localStorage.getItem(DRAWER_STORAGE_KEY));
    if (saved >= DRAWER_MIN && saved <= DRAWER_MAX) return saved;
  } catch {
    /* ignore */
  }
  return DRAWER_DEFAULT;
}

const ACTIVE_STEPS: ProfilePanelStep[] = [
  { label: '1. Realizar Avaliação', state: 'done' },
  { label: '2. Plano Individual (PDI)', state: 'active' },
  { label: '3. Relatório', state: 'pending' },
];

const DONE_STEPS: ProfilePanelStep[] = [
  { label: '1. Realizar Avaliação', state: 'done' },
  { label: '2. Plano Individual (PDI)', state: 'done' },
  { label: '3. Relatório', state: 'done' },
];

function offsetToPreset(days: number): DeadlinePreset {
  if (days === 30) return '30';
  if (days === 60) return '60';
  if (days === 90) return '90';
  return 'custom';
}

/** Converte uma sugestão da SIA nos valores iniciais do formulário. */
function suggestionToValues(suggestion: AiActionSuggestion): Partial<PdiFormValues> {
  const preset = offsetToPreset(suggestion.deadlineOffsetDays);
  let customDate: Date | null = null;
  if (preset === 'custom') {
    customDate = new Date();
    customDate.setDate(customDate.getDate() + suggestion.deadlineOffsetDays);
  }
  const competencyIds = COMPETENCIES.filter((c) => suggestion.competencies.includes(c.name)).map((c) => c.id);
  return {
    develop: suggestion.develop,
    action: suggestion.title,
    competencies: competencyIds,
    deadlinePreset: preset,
    deadline: customDate,
    training: suggestion.training ?? '',
    responsible: DEFAULT_RESPONSIBLE,
    category: 'comportamental',
  };
}

function responsibleLabel(value: string): string {
  return RESPONSIBLE_OPTIONS.find((r) => r.value === value)?.label ?? value;
}

function deadlineLabel(days: number): string {
  return DEADLINE_PRESETS.find((p) => p.value === offsetToPreset(days))?.label ?? `${days} dias`;
}

export function ReportView({ readOnly = false, onConfirmFinish }: ReportViewProps) {
  const { goToList, pdiActions, addPdiAction } = useFlow();
  const { show } = useToast();

  const [pdiFormOpen, setPdiFormOpen] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const [drawerPhase, setDrawerPhase] = useState<DrawerPhase>('list');
  const [appliedValues, setAppliedValues] = useState<Partial<PdiFormValues>>({});
  const [editingSuggestionId, setEditingSuggestionId] = useState<string | null>(null);
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [previewSuggestion, setPreviewSuggestion] = useState<AiActionSuggestion | null>(null);
  const [formKey, setFormKey] = useState(0);

  const [drawerWidth, setDrawerWidth] = useState(readStoredDrawerWidth);
  const drawerWidthRef = useRef(drawerWidth);
  const suggestionsLoadedRef = useRef(false);
  const loadTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (loadTimerRef.current !== null) window.clearTimeout(loadTimerRef.current);
    },
    [],
  );

  const persistDrawerWidth = useCallback(() => {
    try {
      localStorage.setItem(DRAWER_STORAGE_KEY, String(drawerWidthRef.current));
    } catch {
      /* ignore */
    }
  }, []);

  /* Drawer arrastável pela borda esquerda · arrastar pra esquerda = mais largo. */
  const handleDrawerResizeDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startWidth = drawerWidthRef.current;
      const onMove = (ev: PointerEvent) => {
        const next = Math.min(DRAWER_MAX, Math.max(DRAWER_MIN, startWidth + (startX - ev.clientX)));
        drawerWidthRef.current = next;
        setDrawerWidth(next);
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        document.body.style.removeProperty('user-select');
        document.body.style.removeProperty('cursor');
        persistDrawerWidth();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';
    },
    [persistDrawerWidth],
  );

  const handleDrawerResizeKey = useCallback(
    (e: React.KeyboardEvent) => {
      const step = e.shiftKey ? 40 : 16;
      let delta: number;
      if (e.key === 'ArrowLeft') delta = step;
      else if (e.key === 'ArrowRight') delta = -step;
      else return;
      e.preventDefault();
      const next = Math.min(DRAWER_MAX, Math.max(DRAWER_MIN, drawerWidthRef.current + delta));
      drawerWidthRef.current = next;
      setDrawerWidth(next);
      persistDrawerWidth();
    },
    [persistDrawerWidth],
  );

  function openDrawer() {
    setPdiFormOpen(true);
    /* SIA gera sugestões só na 1ª vez (chave avaliação × avaliador × avaliado). */
    if (!suggestionsLoadedRef.current) {
      setDrawerPhase('loading');
      loadTimerRef.current = window.setTimeout(() => {
        suggestionsLoadedRef.current = true;
        setDrawerPhase('list');
      }, SIA_LOADING_MS);
    } else {
      setDrawerPhase('list');
    }
  }

  function closeDrawer() {
    setPdiFormOpen(false);
    setDrawerPhase('list');
  }

  function goToEdit(suggestion: AiActionSuggestion | null) {
    setEditingSuggestionId(suggestion?.id ?? null);
    setAppliedValues(suggestion ? suggestionToValues(suggestion) : {});
    setFormKey((k) => k + 1);
    setDrawerPhase('edit');
  }

  function applySuggestion(suggestion: AiActionSuggestion) {
    setPreviewSuggestion(null);
    show({ message: 'Sugestão aplicada · revise e salve o PDI', variant: 'info' });
    goToEdit(suggestion);
  }

  function viewSuggestion(suggestion: AiActionSuggestion) {
    if (appliedIds.includes(suggestion.id)) {
      goToEdit(suggestion);
    } else {
      setPreviewSuggestion(suggestion);
    }
  }

  function handleSaveAction(action: PdiAction) {
    addPdiAction(action);
    if (editingSuggestionId) {
      setAppliedIds((prev) => (prev.includes(editingSuggestionId) ? prev : [...prev, editingSuggestionId]));
    }
    show({ message: 'Ação de PDI salva com sucesso!', variant: 'success' });
    setDrawerPhase('list');
  }

  function handlePrint() {
    show({ message: 'Preparando impressão do relatório...', variant: 'info' });
  }

  function handleGenerateAnalysis() {
    show({ message: 'A SIA está gerando a análise do relatório...', variant: 'info' });
  }

  const hasSuggestions = AI_SUGGESTIONS.length > 0;

  const report = (
    <ResultReport
      evaluator={JULIA}
      evaluated={JULIA}
      badgeLabel={readOnly ? 'Finalizada' : 'Plano Individual (PDI)'}
      badgeColor={readOnly ? 'success' : 'blue'}
      showActions={readOnly}
      compact={pdiFormOpen}
      onPrint={handlePrint}
      onGenerateAnalysis={handleGenerateAnalysis}
    />
  );

  return (
    <>
      <EvaluationLayout
        person={JULIA}
        steps={readOnly ? DONE_STEPS : ACTIVE_STEPS}
        onClose={goToList}
        footer={
          readOnly ? undefined : (
            <>
              {pdiActions.length > 0 && (
                <span className={styles.footerHint}>
                  <Icon name="check-circle" size={16} /> {pdiActions.length}{' '}
                  {pdiActions.length === 1 ? 'ação de PDI criada' : 'ações de PDI criadas'}
                </span>
              )}
              <Button
                variant="secondary"
                onClick={pdiFormOpen ? closeDrawer : openDrawer}
                iconLeading={<Icon name={pdiFormOpen ? 'x' : 'plus'} size={16} />}
              >
                {pdiFormOpen ? 'Fechar PDI' : 'Planejar PDI'}
              </Button>
              <Button variant="primary" onClick={() => setFinishOpen(true)}>
                Próxima Etapa
              </Button>
            </>
          )
        }
      >
        {pdiFormOpen ? (
          <div className={styles.split}>
            <div className={styles.splitReport}>{report}</div>
            <aside className={styles.drawer} style={{ flex: `0 0 ${drawerWidth}px`, width: drawerWidth }}>
              <div
                className={styles.drawerResize}
                role="separator"
                aria-orientation="vertical"
                aria-label="Redimensionar painel"
                aria-valuenow={drawerWidth}
                aria-valuemin={DRAWER_MIN}
                aria-valuemax={DRAWER_MAX}
                tabIndex={0}
                onPointerDown={handleDrawerResizeDown}
                onKeyDown={handleDrawerResizeKey}
              >
                <span className={styles.drawerGrip} aria-hidden="true" />
              </div>

              <div className={styles.drawerScroll}>
                {drawerPhase === 'loading' && (
                  <div className={styles.loading}>
                    <span className={styles.spinner} aria-hidden="true" />
                    <p className={styles.loadingTitle}>A SIA está gerando sugestões de PDI...</p>
                    <p className={styles.loadingSub}>
                      Analisando os resultados da avaliação, competências e o histórico recente.
                    </p>
                    <div className={styles.skeletonList} aria-hidden="true">
                      <div className={styles.skeletonCard} />
                      <div className={styles.skeletonCard} />
                    </div>
                  </div>
                )}

                {drawerPhase === 'list' &&
                  (hasSuggestions ? (
                    <>
                      <div className={styles.suggestions}>
                        <p className={styles.suggestionsTitle}>
                          <Icon name="stars-02" size={16} /> Sugestões da SIA para o PDI
                        </p>
                        {AI_SUGGESTIONS.map((s) => (
                          <AiSuggestionCard
                            key={s.id}
                            suggestion={s}
                            applied={appliedIds.includes(s.id)}
                            onApply={applySuggestion}
                            onView={viewSuggestion}
                          />
                        ))}
                      </div>
                      <button type="button" className={styles.scratchLink} onClick={() => goToEdit(null)}>
                        <Icon name="plus" size={16} /> Criar PDI do zero
                      </button>
                    </>
                  ) : (
                    <div className={styles.emptyState}>
                      <span className={styles.emptyIcon}>
                        <Icon name="stars-02" size={24} />
                      </span>
                      <p className={styles.emptyTitle}>Sem sugestões por enquanto</p>
                      <p className={styles.emptySub}>
                        Ainda não há dados suficientes pra gerar sugestões automáticas. Você pode criar um PDI do
                        zero.
                      </p>
                      <Button variant="primary" size="sm" iconLeading={<Icon name="plus" size={16} />} onClick={() => goToEdit(null)}>
                        Criar PDI do zero
                      </Button>
                    </div>
                  ))}

                {drawerPhase === 'edit' && (
                  <>
                    <button type="button" className={styles.backLink} onClick={() => setDrawerPhase('list')}>
                      <Icon name="chevron-left" size={16} /> Voltar para sugestões
                    </button>
                    <PdiActionForm
                      key={formKey}
                      title={editingSuggestionId ? 'Editar PDI' : 'Nova ação'}
                      initialValues={appliedValues}
                      onCancel={() => setDrawerPhase('list')}
                      onSave={handleSaveAction}
                    />
                  </>
                )}
              </div>
            </aside>
          </div>
        ) : (
          <div className={styles.single}>{report}</div>
        )}
      </EvaluationLayout>

      {/* Ver PDI · preview dos campos que serão preenchidos antes de aplicar. */}
      <Modal
        open={previewSuggestion !== null}
        onClose={() => setPreviewSuggestion(null)}
        size="md"
        eyebrow="Sugestão da SIA"
        title={previewSuggestion?.title ?? ''}
        subtitle="Campos que serão preenchidos ao aplicar. Você poderá editar tudo depois."
        actionsType="verticalFill"
        actions={
          <>
            <Button
              variant="primary"
              iconLeading={<Icon name="magic-wand-02" size={16} />}
              onClick={() => previewSuggestion && applySuggestion(previewSuggestion)}
            >
              Aplicar PDI
            </Button>
            <Button variant="secondary" onClick={() => setPreviewSuggestion(null)}>
              Fechar
            </Button>
          </>
        }
      >
        {previewSuggestion && (
          <dl className={styles.preview}>
            <div className={styles.previewRow}>
              <dt>O que desenvolver</dt>
              <dd>{previewSuggestion.develop}</dd>
            </div>
            <div className={styles.previewRow}>
              <dt>Ação a ser realizada</dt>
              <dd>{previewSuggestion.title}</dd>
            </div>
            <div className={styles.previewRow}>
              <dt>Competências/Comportamentos</dt>
              <dd>{previewSuggestion.competencies.join(' · ')}</dd>
            </div>
            <div className={styles.previewRow}>
              <dt>Prazo</dt>
              <dd>{deadlineLabel(previewSuggestion.deadlineOffsetDays)}</dd>
            </div>
            <div className={styles.previewRow}>
              <dt>Responsável</dt>
              <dd>{responsibleLabel(DEFAULT_RESPONSIBLE)}</dd>
            </div>
            {previewSuggestion.training && (
              <div className={styles.previewRow}>
                <dt>Treinamento</dt>
                <dd>{previewSuggestion.training}</dd>
              </div>
            )}
          </dl>
        )}
      </Modal>

      <FinishConfirmModal
        open={finishOpen}
        onClose={() => setFinishOpen(false)}
        onConfirm={() => {
          setFinishOpen(false);
          onConfirmFinish?.();
        }}
      />
    </>
  );
}
