import { useEffect, useMemo, useState } from 'react';
import { Badge, Icon } from '@smartleader/ui';
import { COURSE_STEPS, courseStepStates, type CourseStepId } from '../../rules/course';
import type { Course } from '../../types';
import styles from './StepNav.module.css';

export interface StepNavProps {
  course: Course;
  current: CourseStepId;
  onSelect: (step: CourseStepId) => void;
  /**
   * Reencena a virada dos checks, uma etapa de cada vez, em vez de abrir com
   * tudo já marcado. É pra demonstração: no modo Preenchido o curso chega
   * pronto, então a microinteração da edição real nunca aconteceria na tela.
   */
  replay?: boolean;
}

/** Intervalo entre uma etapa e a próxima no replay · o estouro dura ~660ms. */
const REPLAY_INTERVAL_MS = 520;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

type MarkerState = 'complete' | 'current' | 'pending' | 'locked';

/** Brilhos do estouro · a direção de cada um está no CSS, por `data-spark`. */
const SPARKS = [0, 1, 2, 3, 4, 5];

/**
 * Marcador da etapa · bolinha nas que faltam, check nas concluídas.
 *
 * O check comemora **só na virada**: guardamos o estado anterior e comparamos
 * durante o render, então abrir a página com etapas já fechadas não dispara
 * nada. Um `useEffect` resolveria o mesmo, mas rodaria depois da pintura e o
 * brilho chegaria atrasado em relação ao check.
 */
function StepMarker({ marker }: { marker: MarkerState }) {
  const [previous, setPrevious] = useState(marker);
  const [celebrating, setCelebrating] = useState(false);

  if (previous !== marker) {
    setPrevious(marker);
    setCelebrating(marker === 'complete');
  }

  return (
    <span className={styles.marker} data-celebrating={celebrating} aria-hidden="true">
      {marker === 'complete' && <Icon name="check" size={14} strokeWidth={3} />}
      {marker === 'locked' && <Icon name="lock-01" size={12} />}
      {(marker === 'current' || marker === 'pending') && <span className={styles.dot} />}
      {celebrating && (
        <span className={styles.burst}>
          {/* O anel é a animação mais longa · quando ele acaba, o estouro sai do DOM. */}
          <span className={styles.ring} onAnimationEnd={() => setCelebrating(false)} />
          {SPARKS.map((spark) => (
            <span key={spark} className={styles.spark} data-spark={spark} />
          ))}
        </span>
      )}
    </span>
  );
}

/**
 * Trilha vertical das etapas do editor · as mesmas abas de antes, na mesma
 * ordem, agora à esquerda. A etapa ativa vem da URL (`?step=`), então cada
 * clique abre o mesmo painel que a aba abria.
 *
 * Marcação, nas cores de marca do DS: check quando a etapa está concluída,
 * bolinha acesa com halo na etapa atual, bolinha apagada nas que faltam e
 * cadeado nas que ainda não foram alcançadas (as essenciais anteriores
 * precisam estar completas). Fechar uma etapa dispara o estouro do check e
 * preenche o conector até a próxima · ver `StepMarker`.
 */
export function StepNav({ course, current, onSelect, replay = false }: StepNavProps) {
  const states = useMemo(() => courseStepStates(course), [course]);

  /* Quantas etapas já foram "viradas" no replay. Fora dele, todas desde o
     primeiro render · é o comportamento normal da trilha. */
  const [revealed, setRevealed] = useState(() =>
    replay && !prefersReducedMotion() ? 0 : COURSE_STEPS.length,
  );

  /* Relógio do replay, não estado derivado: cada etapa revelada agenda a
     próxima, e a virada é que dispara o motion em `StepMarker`. */
  useEffect(() => {
    if (revealed >= COURSE_STEPS.length) return;
    const timer = window.setTimeout(() => setRevealed((count) => count + 1), REPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [revealed]);

  return (
    <nav className={styles.nav} aria-label="Etapas do curso">
      <p className={styles.format}>
        <span className={styles.formatLabel}>Formato</span>
        Curso online
      </p>
      <ol className={styles.steps}>
        {COURSE_STEPS.map((step, index) => {
          const state = states[index];
          const active = step.id === current;
          /* Antes de a etapa ser revelada no replay, ela aparece como ainda não
             concluída · é o "antes" que a demonstração precisa mostrar. */
          const waiting = index >= revealed;
          const complete = state.complete && !waiting;
          const marker: MarkerState = waiting
            ? 'pending'
            : !state.unlocked
              ? 'locked'
              : complete
                ? 'complete'
                : active
                  ? 'current'
                  : 'pending';
          return (
            <li key={step.id} className={styles.item} data-complete={complete}>
              <button
                type="button"
                className={styles.step}
                data-active={active}
                data-state={marker}
                disabled={!state.unlocked}
                title={state.unlocked ? undefined : 'Conclua as etapas essenciais anteriores para liberar'}
                aria-current={active ? 'step' : undefined}
                onClick={() => onSelect(step.id)}
              >
                <StepMarker marker={marker} />
                <span className={styles.text}>
                  <span className={styles.label}>
                    {step.label}
                    {step.optional && (
                      <Badge size="sm" color="gray">
                        Opcional
                      </Badge>
                    )}
                  </span>
                  <span className={styles.description}>{step.description}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
