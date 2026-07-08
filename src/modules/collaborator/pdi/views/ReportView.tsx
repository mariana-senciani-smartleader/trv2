import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Icon } from '@smartleader/ui';
import type { IconName } from '@smartleader/ui';
import { EvaluationLayout } from '../components/EvaluationLayout/EvaluationLayout';
import { ResultReport } from '../components/ResultReport/ResultReport';
import { PdiActionForm, type PdiFormValues } from '../components/PdiActionForm/PdiActionForm';
import { AiSuggestionCard } from '../components/AiSuggestionCard/AiSuggestionCard';
import { PdiDrawerHeader } from '../components/PdiDrawerHeader/PdiDrawerHeader';
import { FinishConfirmModal } from '../components/modals/FinishConfirmModal';
import { PdiSuggestionPreviewModal } from '../components/modals/PdiSuggestionPreviewModal';
import {
  AI_SUGGESTIONS,
  COMPETENCIES,
  DEFAULT_RESPONSIBLE,
  DEFAULT_RESPONSIBLE_LEADER,
  EVALUATOR,
  JULIA,
  LEADER_METRICS,
  METRICS,
  TEAM_MEMBER,
  type DeadlinePreset,
} from '../data/mock';
import type { AiActionSuggestion, PdiAction } from '../data/types';
import { buildSteps } from '../steps';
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

/** Cor de acento por tom (mesma linguagem visual dos indicadores). */
const ACCENT_VAR: Record<string, string> = {
  blue: 'var(--sl-sia-tone-blue)',
  green: 'var(--sl-sia-tone-green)',
  orange: 'var(--sl-sia-tone-orange)',
  violet: 'var(--sl-sia-tone-violet)',
  gray: 'var(--sl-sia-tone-gray)',
};

interface SuggestionGroup {
  id: string;
  name: string;
  accent: string;
  icon: IconName;
  items: AiActionSuggestion[];
}

/** Acento (cor) + ícone da categoria de uma sugestão. */
function suggestionVisual(suggestion: AiActionSuggestion): { accent: string; icon: IconName } {
  const competency = COMPETENCIES.find((c) => c.id === suggestion.competencyId);
  const accentKey = competency?.indicators[0]?.accent ?? 'gray';
  return {
    accent: ACCENT_VAR[accentKey] ?? ACCENT_VAR.gray,
    icon: competency?.icon ?? 'stars-02',
  };
}

/** Agrupa as sugestões por competência, preservando a ordem. */
function groupSuggestions(): SuggestionGroup[] {
  const map = new Map<string, SuggestionGroup>();
  /* DoD · no máximo 5 sugestões por contexto. */
  for (const suggestion of AI_SUGGESTIONS.slice(0, 5)) {
    const competency = COMPETENCIES.find((c) => c.id === suggestion.competencyId);
    const accent = competency?.indicators[0]?.accent ?? 'gray';
    if (!map.has(suggestion.competencyId)) {
      map.set(suggestion.competencyId, {
        id: suggestion.competencyId,
        name: suggestion.competencyName,
        accent: ACCENT_VAR[accent] ?? ACCENT_VAR.gray,
        icon: competency?.icon ?? 'stars-02',
        items: [],
      });
    }
    map.get(suggestion.competencyId)?.items.push(suggestion);
  }
  return Array.from(map.values());
}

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

export function ReportView({ readOnly = false, onConfirmFinish }: ReportViewProps) {
  const { relation, goToList, goToConsenso, pdiActions, addPdiAction, anonymized, setLeftCollapsed } = useFlow();
  const { show } = useToast();

  const isLeader = relation === 'leader';
  /* Avaliado (foco do painel) · líder avalia membro da equipe; self = a própria Julia. */
  const evaluated = isLeader ? TEAM_MEMBER : JULIA;
  const evaluator = isLeader ? EVALUATOR : JULIA;
  const metrics = isLeader ? LEADER_METRICS : METRICS;
  const defaultResponsible = isLeader ? DEFAULT_RESPONSIBLE_LEADER : DEFAULT_RESPONSIBLE;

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
    /* Recolhe o painel esquerdo pra dar espaço ao drawer de PDI. */
    setLeftCollapsed(true);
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
    setLeftCollapsed(false);
  }

  function goToEdit(suggestion: AiActionSuggestion | null) {
    const base = suggestion ? suggestionToValues(suggestion) : {};
    setEditingSuggestionId(suggestion?.id ?? null);
    /* Responsável default = avaliado (líder → membro da equipe). */
    setAppliedValues({ ...base, responsible: defaultResponsible });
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

  const suggestionGroups = useMemo(() => groupSuggestions(), []);
  const hasSuggestions = AI_SUGGESTIONS.length > 0;
  const isEditingPdi = pdiFormOpen && drawerPhase === 'edit';

  const report = (
    <ResultReport
      evaluator={evaluator}
      evaluated={evaluated}
      metrics={metrics}
      anonymized={anonymized}
      badgeLabel={readOnly ? 'Finalizada' : 'Plano Individual (PDI)'}
      badgeColor={readOnly ? 'success' : 'blue'}
      showActions={readOnly}
      compact={pdiFormOpen}
      onPrint={handlePrint}
      onGenerateAnalysis={handleGenerateAnalysis}
    />
  );

  /* Drawer docado à direita · mesma dinâmica do painel esquerdo (irmão de
     layout, altura cheia, só borda, redimensionável). */
  const drawerPanel =
    !readOnly && pdiFormOpen ? (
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

        {drawerPhase !== 'edit' && (
          <PdiDrawerHeader
            person={evaluated}
            pdiCount={pdiActions.length}
            onClose={closeDrawer}
            onCreateFromScratch={() => goToEdit(null)}
          />
        )}

        {drawerPhase === 'edit' ? (
          <div className={styles.editPane}>
            <div className={styles.editHead}>
              <button type="button" className={styles.backLink} onClick={() => setDrawerPhase('list')}>
                <Icon name="chevron-left" size={16} /> Voltar para sugestões
              </button>
            </div>
            <PdiActionForm
              key={formKey}
              title={editingSuggestionId ? 'Editar PDI' : 'Nova ação'}
              initialValues={appliedValues}
              onCancel={() => setDrawerPhase('list')}
              onSave={handleSaveAction}
            />
          </div>
        ) : (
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
                  <p className={styles.suggestionsTitle}>
                    <Icon name="stars-02" size={16} /> Sugestões da SIA para o PDI
                  </p>
                  <div className={styles.groups}>
                    {suggestionGroups.map((group) => (
                      <section key={group.id} className={styles.catGroup}>
                        <header className={styles.catHeader}>
                          <span className={styles.catDot} style={{ background: group.accent }} />
                          <span className={styles.catName}>{group.name}</span>
                          <span className={styles.catCount}>{group.items.length}</span>
                        </header>
                        <div className={styles.catCards}>
                          {group.items.map((s) => (
                            <AiSuggestionCard
                              key={s.id}
                              suggestion={s}
                              accent={group.accent}
                              icon={group.icon}
                              applied={appliedIds.includes(s.id)}
                              appliedToName={evaluated.name}
                              onApply={applySuggestion}
                              onView={viewSuggestion}
                            />
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                </>
              ) : (
                <div className={styles.emptyState}>
                  <span className={styles.emptyIcon}>
                    <Icon name="stars-02" size={24} />
                  </span>
                  <p className={styles.emptyTitle}>Sem sugestões por enquanto</p>
                  <p className={styles.emptySub}>
                    Ainda não há dados suficientes pra gerar sugestões automáticas. Você pode criar um PDI do zero.
                  </p>
                  <Button variant="primary" size="sm" iconLeading={<Icon name="plus" size={16} />} onClick={() => goToEdit(null)}>
                    Criar PDI do zero
                  </Button>
                </div>
              ))}
          </div>
        )}
      </aside>
    ) : undefined;

  return (
    <>
      <EvaluationLayout
        person={evaluated}
        steps={buildSteps(relation, readOnly ? 'finished' : 'report')}
        onClose={goToList}
        rightPanel={drawerPanel}
        footer={
          readOnly ? undefined : (
            <>
              {isEditingPdi ? (
                <span className={styles.footerEditing}>
                  <Icon name="edit-03" size={16} /> Adicionando e editando PDI...
                </span>
              ) : (
                pdiActions.length > 0 && (
                  <span className={styles.footerHint}>
                    <Icon name="check-circle" size={16} /> {pdiActions.length}{' '}
                    {pdiActions.length === 1 ? 'ação de PDI criada' : 'ações de PDI criadas'}
                  </span>
                )
              )}
              {!pdiFormOpen && (
                <Button
                  variant="secondary"
                  onClick={openDrawer}
                  iconLeading={<Icon name="plus" size={16} />}
                >
                  Criar ou aplicar PDI
                </Button>
              )}
              <Button
                variant="primary"
                disabled={isEditingPdi}
                onClick={() => (isLeader ? goToConsenso() : setFinishOpen(true))}
              >
                Próxima Etapa
              </Button>
            </>
          )
        }
      >
        <div className={styles.single}>{report}</div>
      </EvaluationLayout>

      {/* Ver PDI · preview visual dos campos que serão preenchidos antes de aplicar. */}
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
