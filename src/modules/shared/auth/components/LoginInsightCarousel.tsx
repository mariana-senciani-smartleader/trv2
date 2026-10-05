import { useEffect, useState } from 'react';
import { ChartNoAxesCombined, ListChecks, Pause, Play, RefreshCw, Target } from 'lucide-react';
import { useReducedMotion } from '../../onboarding/hooks/useReducedMotion';
import styles from './LoginInsightCarousel.module.css';

const INTERVAL_MS = 5000;
const PDCA_STEPS = [
  { id: 'plan', letter: 'P', english: 'Plan', title: 'Planejar', value: '95', unit: '%', description: 'Meta de engajamento para orientar as ações da equipe.', icon: Target },
  { id: 'do', letter: 'D', english: 'Do', title: 'Fazer', value: '3', unit: 'ações', description: 'Realizar pesquisa de clima, treinamento e feedback.', icon: ListChecks },
  { id: 'check', letter: 'C', english: 'Check', title: 'Acompanhar', value: '95', unit: '%', description: 'Comparar o engajamento da pesquisa com a meta.', icon: ChartNoAxesCombined },
  { id: 'act', letter: 'A', english: 'Act', title: 'Agir', value: 'Novo ciclo', unit: '', description: 'Padronizar o que funcionou e ajustar as ações.', icon: RefreshCw },
] as const;

function isCarouselVisible() {
  return typeof window !== 'undefined' && document.visibilityState === 'visible'
    && window.matchMedia('(min-width: 1024px)').matches;
}

export function LoginInsightCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(isCarouselVisible);
  const reducedMotion = useReducedMotion();
  const playing = !paused && !hovered && visible && !reducedMotion;

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const updateVisibility = () => setVisible(isCarouselVisible());
    media.addEventListener('change', updateVisibility);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      media.removeEventListener('change', updateVisibility);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % PDCA_STEPS.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [playing]);

  function selectStep(index: number) {
    setActiveIndex((index + PDCA_STEPS.length) % PDCA_STEPS.length);
    setPaused(true);
  }

  return (
    <section
      className={styles.carousel}
      aria-label="Exemplo do ciclo PDCA na Smartleader"
      aria-roledescription="carrossel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          selectStep(activeIndex + (event.key === 'ArrowRight' ? 1 : -1));
        }
      }}
    >
      <div className={styles.stack} aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        {PDCA_STEPS.map((step, index) => {
          const depth = (index - activeIndex + PDCA_STEPS.length) % PDCA_STEPS.length;
          const Icon = step.icon;
          return (
            <article
              key={step.id}
              className={styles.card}
              data-depth={depth}
              data-theme={step.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} de ${PDCA_STEPS.length}: ${step.title}`}
              aria-hidden={depth !== 0}
            >
              <div className={styles.cardContent}>
                <div className={styles.cardHeading}>
                  <span className={styles.icon}><Icon size={17} aria-hidden /></span>
                  <div>
                    <span className={styles.phase}>{step.english}</span>
                    <h3>{step.title}</h3>
                  </div>
                  <span className={styles.stepNumber} aria-hidden="true">0{index + 1} / 04</span>
                </div>
                <p className={styles.metric}>{step.value}{step.unit && <span>{step.unit}</span>}</p>
                <p className={styles.description}>{step.description}</p>
                <span className={styles.example}>Engajamento da equipe</span>
              </div>
            </article>
          );
        })}
      </div>
      <div className={styles.controls}>
        <span className={styles.note}>Exemplo PDCA</span>
        <div className={styles.steps} role="group" aria-label="Etapas do ciclo PDCA">
          {PDCA_STEPS.map((step, index) => (
            <button
              key={step.id}
              type="button"
              className={styles.stepButton}
              data-theme={step.id}
              aria-label={`Mostrar ${step.title}`}
              title={`${step.english} · ${step.title}`}
              aria-pressed={index === activeIndex}
              onFocus={() => setPaused(true)}
              onClick={() => selectStep(index)}
            >{step.letter}</button>
          ))}
        </div>
        {!reducedMotion && (
          <button
            type="button"
            className={styles.playback}
            aria-label={paused ? 'Retomar rotação do PDCA' : 'Pausar rotação do PDCA'}
            title={paused ? 'Retomar rotação' : 'Pausar rotação'}
            onClick={() => setPaused((value) => !value)}
          >{paused ? <Play size={12} aria-hidden /> : <Pause size={12} aria-hidden />}</button>
        )}
      </div>
    </section>
  );
}
