import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Button, Icon, ProgressBar } from '@smartleader/ui';
import { EvaluationLayout } from '../components/EvaluationLayout/EvaluationLayout';
import type { ProfilePanelStep } from '../components/ProfilePanel/ProfilePanel';
import { COMPETENCIES, EVALUATIONS, INDICATOR_OPTIONS, JULIA } from '../data/mock';
import type { SelfAssessmentAnswers } from '../data/types';
import { useFlow } from '../hooks/useFlow';
import { useToast } from '../hooks/useToast';
import styles from './SelfEvaluationFormView.module.css';

const STEPS: ProfilePanelStep[] = [
  { label: '1. Realizar Avaliação', state: 'active' },
  { label: '2. Plano Individual (PDI)', state: 'pending' },
  { label: '3. Relatório', state: 'pending' },
];

const EVALUATION = EVALUATIONS[0];

/** ~30s por questão · estimativa amigável de tempo restante. */
const SECONDS_PER_QUESTION = 30;

const SCROLL_DURATION_MS = 560;

/** Ease-out com leve overshoot · dá o "bounce" suave no fim do scroll. */
function easeOutBack(t: number): number {
  const c1 = 1.1;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

type RafRef = { current: number | null };

/** Scroll suave próprio (easing com leve bounce) · o `smooth` nativo é "duro". */
function animateScrollTo(scroller: HTMLElement, targetTop: number, rafRef: RafRef) {
  if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

  const startTop = scroller.scrollTop;
  const maxTop = scroller.scrollHeight - scroller.clientHeight;
  const dest = Math.max(0, Math.min(maxTop, targetTop));
  const delta = dest - startTop;
  if (Math.abs(delta) < 2) return;

  if (prefersReducedMotion()) {
    scroller.scrollTop = dest;
    return;
  }

  const startTime = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / SCROLL_DURATION_MS);
    scroller.scrollTop = startTop + delta * easeOutBack(t);
    if (t < 1) {
      rafRef.current = requestAnimationFrame(step);
    } else {
      scroller.scrollTop = dest;
      rafRef.current = null;
    }
  };
  rafRef.current = requestAnimationFrame(step);
}

function scrollElementIntoView(
  scroller: HTMLElement | null,
  el: HTMLElement | null,
  block: 'start' | 'center',
  rafRef: RafRef,
) {
  if (!scroller || !el) return;
  const elTop = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
  const target =
    block === 'center' ? elTop - Math.max(0, (scroller.clientHeight - el.offsetHeight) / 2) : elTop - 16;
  animateScrollTo(scroller, target, rafRef);
}

function isCompetencyComplete(competencyId: string, answers: SelfAssessmentAnswers): boolean {
  const competency = COMPETENCIES.find((c) => c.id === competencyId);
  if (!competency) return false;
  return competency.indicators.every((i) => Boolean(answers[i.id]));
}

function firstIncompleteId(answers: SelfAssessmentAnswers): string | null {
  const competency = COMPETENCIES.find((c) => !isCompetencyComplete(c.id, answers));
  return competency ? competency.id : null;
}

export function SelfEvaluationFormView() {
  const { goToList, goToReport, answers, setAnswer, justifications, setJustification } = useFlow();
  const { show } = useToast();
  const [autoSaved, setAutoSaved] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(
    () => firstIncompleteId(answers) ?? COMPETENCIES[0].id,
  );

  const viewRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLElement | null>(null);
  const indicatorRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const categoryRefs = useRef<Record<string, HTMLElement | null>>({});
  const scrollRafRef = useRef<number | null>(null);

  const indicatorIds = useMemo(
    () => COMPETENCIES.flatMap((c) => c.indicators).map((i) => i.id),
    [],
  );
  const total = indicatorIds.length;
  const answeredCount = indicatorIds.filter((id) => answers[id]).length;
  const remaining = total - answeredCount;
  const etaMinutes = Math.max(1, Math.ceil((remaining * SECONDS_PER_QUESTION) / 60));

  /* Container de scroll é o `.content` do EvaluationLayout (ancestral). */
  useEffect(() => {
    const scroller = viewRef.current?.closest<HTMLElement>('[data-eval-scroll]') ?? null;
    scrollerRef.current = scroller;
    if (!scroller) return;

    const update = () => {
      const hasOverflow = scroller.scrollHeight > scroller.clientHeight + 8;
      const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 24;
      setShowScrollHint(hasOverflow && !atBottom);
    };
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      scroller.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  function toggleCategory(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  function handleSelect(competencyId: string, indicatorId: string, value: string) {
    const updated: SelfAssessmentAnswers = { ...answers, [indicatorId]: value };
    setAnswer(indicatorId, value);
    setAutoSaved(true);

    const competency = COMPETENCIES.find((c) => c.id === competencyId);
    if (!competency) return;

    const competencyComplete = competency.indicators.every((i) => Boolean(updated[i.id]));

    if (competencyComplete) {
      /* Categoria concluída · fecha e abre a próxima incompleta, rolando até ela.
         Espera dois frames pro corpo da próxima categoria já estar renderizado. */
      const nextId = firstIncompleteId(updated);
      setExpandedId(nextId);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (nextId) {
            scrollElementIntoView(scrollerRef.current, categoryRefs.current[nextId], 'start', scrollRafRef);
          } else {
            const scroller = scrollerRef.current;
            if (scroller) animateScrollTo(scroller, scroller.scrollHeight, scrollRafRef);
          }
        });
      });
    } else {
      /* Ainda dentro da categoria · avança pro próximo indicador não respondido. */
      const nextIndicator = competency.indicators.find((i) => !updated[i.id]);
      requestAnimationFrame(() => {
        if (nextIndicator) {
          scrollElementIntoView(scrollerRef.current, indicatorRefs.current[nextIndicator.id], 'center', scrollRafRef);
        }
      });
    }
  }

  function handleScrollDown() {
    const scroller = scrollerRef.current;
    if (scroller) animateScrollTo(scroller, scroller.scrollTop + Math.round(scroller.clientHeight * 0.82), scrollRafRef);
  }

  function handleAdvance() {
    show({ message: 'Avaliação salva com sucesso!', variant: 'success' });
    goToReport();
  }

  return (
    <EvaluationLayout
      person={JULIA}
      steps={STEPS}
      onClose={goToList}
      footer={
        <>
          <div className={styles.footerProgress}>
            <div className={styles.footerProgressHead}>
              <span className={styles.footerProgressCount}>
                {answeredCount}/{total} questões respondidas
                {autoSaved && (
                  <span className={styles.savedFlag}>
                    <Icon name="check-circle" size={12} /> salvo automaticamente
                  </span>
                )}
              </span>
              <span className={styles.footerProgressEta}>
                {remaining === 0 ? (
                  <>
                    <Icon name="check-circle" size={14} /> Tudo respondido
                  </>
                ) : (
                  `~${etaMinutes} min restantes`
                )}
              </span>
            </div>
            <ProgressBar value={answeredCount} max={total} size="sm" label="Progresso da autoavaliação" />
          </div>
          <Button variant="secondary" onClick={() => show({ message: 'Rascunho salvo', variant: 'success' })}>
            Salvar Rascunho
          </Button>
          <Button variant="primary" onClick={handleAdvance}>
            Próxima Etapa
          </Button>
        </>
      }
    >
      <div className={styles.content} ref={viewRef}>
        <div className={styles.intro}>
          <Badge className={styles.introBadge} type="pill-color" color="warning" icon="dot" size="sm">
            Realizar Avaliação
          </Badge>
          <h1 className={styles.title}>{EVALUATION.title}</h1>
          <p className={styles.desc}>
            Esta avaliação tem como objetivo promover uma reflexão estruturada sobre o desempenho profissional ao
            longo do período avaliado. Responda os indicadores de cada competência · ao concluir uma, ela recolhe e a
            próxima abre automaticamente.
          </p>
        </div>

        {COMPETENCIES.map((competency, index) => {
          const answeredInComp = competency.indicators.filter((i) => answers[i.id]).length;
          const complete = answeredInComp === competency.indicators.length;
          const open = expandedId === competency.id;
          return (
            <section
              key={competency.id}
              ref={(el) => {
                categoryRefs.current[competency.id] = el;
              }}
              className={styles.categoryBox}
              data-complete={complete ? 'true' : 'false'}
              data-open={open ? 'true' : 'false'}
            >
              <button
                type="button"
                className={styles.categoryHeader}
                aria-expanded={open}
                onClick={() => toggleCategory(competency.id)}
              >
                <span className={styles.categoryStatus} data-complete={complete ? 'true' : 'false'}>
                  {complete ? <Icon name="check" size={14} /> : index + 1}
                </span>
                <span className={styles.categoryTitles}>
                  <span className={styles.categoryName}>{competency.name}</span>
                  <span className={styles.categoryDesc}>{competency.description}</span>
                </span>
                <span className={styles.categoryMeta}>
                  <span className={styles.categoryCount} data-complete={complete ? 'true' : 'false'}>
                    {answeredInComp}/{competency.indicators.length}
                  </span>
                  <Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} />
                </span>
              </button>

              {open && (
                <div className={styles.categoryBody}>
                  {competency.indicators.map((indicator) => (
                    <div
                      key={indicator.id}
                      ref={(el) => {
                        indicatorRefs.current[indicator.id] = el;
                      }}
                      className={styles.indicator}
                      data-accent={indicator.accent}
                      data-answered={answers[indicator.id] ? 'true' : 'false'}
                    >
                      <p className={styles.indicatorDesc}>{indicator.description}</p>

                      <div className={styles.options} role="radiogroup" aria-label={indicator.description}>
                        {INDICATOR_OPTIONS.map((option) => {
                          const selected = answers[indicator.id] === option.value;
                          return (
                            <label
                              key={option.value}
                              className={`${styles.option} ${selected ? styles.optionSelected : ''}`}
                            >
                              <input
                                type="radio"
                                name={indicator.id}
                                value={option.value}
                                checked={selected}
                                onChange={() => handleSelect(competency.id, indicator.id, option.value)}
                                className={styles.radioInput}
                              />
                              <span className={styles.radioDot} aria-hidden="true" />
                              <span className={styles.optionLabel}>{option.label}</span>
                            </label>
                          );
                        })}
                      </div>

                      <textarea
                        className={styles.justify}
                        placeholder="Aqui vai a justificativa"
                        value={justifications[indicator.id] ?? ''}
                        onChange={(e) => {
                          setJustification(indicator.id, e.target.value);
                          setAutoSaved(true);
                        }}
                        rows={2}
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}

        <div className={styles.scrollHint} data-visible={showScrollHint}>
          <button
            type="button"
            className={styles.scrollHintBtn}
            onClick={handleScrollDown}
            aria-label="Rolar para ver mais questões"
            tabIndex={showScrollHint ? 0 : -1}
          >
            <Icon name="chevron-down" size={20} />
          </button>
        </div>
      </div>
    </EvaluationLayout>
  );
}
