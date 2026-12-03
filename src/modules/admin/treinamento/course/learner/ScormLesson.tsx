import { useState } from 'react';
import { Button, Icon } from '@smartleader/ui';
import type { ScormSection } from '../types';
import styles from './ScormLesson.module.css';

interface ScormLessonProps {
  title: string;
  sections: ScormSection[];
  completed: boolean;
  onComplete: () => void;
}

/**
 * Lição SCORM em etapas · uma tela por seção, com abertura em destaque,
 * progresso no topo e uma revisão final em cartões que viram. Substitui o
 * acordeão: a lição passa a ter começo, meio e fim.
 */
export function ScormLesson({ title, sections, completed, onComplete }: ScormLessonProps) {
  /* Etapas: uma por seção + a revisão final. */
  const last = sections.length;
  const [step, setStep] = useState(0);
  const [flipped, setFlipped] = useState<number[]>([]);
  const section = sections[step];
  const percent = Math.round(((step + 1) / (last + 1)) * 100);

  const flip = (index: number) =>
    setFlipped((current) => (current.includes(index) ? current.filter((item) => item !== index) : [...current, index]));

  return (
    <div className={styles.lesson}>
      <div className={styles.top}>
        <span className={styles.count}>
          Etapa {step + 1} de {last + 1}
        </span>
        <div className={styles.track} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Progresso da lição">
          {/* Largura = percentual percorrido · número calculado, não token. */}
          <span className={styles.fill} style={{ width: `${percent}%` }} />
        </div>
      </div>

      {/* `key` reinicia a animação de entrada a cada etapa. */}
      <div key={step} className={styles.slide}>
        {step === 0 && section && (
          <div className={styles.hero}>
            <span className={styles.kicker}>Lição interativa</span>
            <h3 className={styles.heroTitle}>{title}</h3>
            <p className={styles.heroLead}>{section.title}</p>
          </div>
        )}

        {section && (
          <div className={styles.body}>
            {step > 0 && (
              <div className={styles.heading}>
                <span className={styles.number}>{String(step).padStart(2, '0')}</span>
                <h3 className={styles.title}>{section.title}</h3>
              </div>
            )}
            <p className={styles.text}>{section.body}</p>
          </div>
        )}

        {step === last && (
          <div className={styles.body}>
            <div className={styles.heading}>
              <span className={styles.number}>
                <Icon name="check" size={18} />
              </span>
              <h3 className={styles.title}>Revise antes de concluir</h3>
            </div>
            <p className={styles.text}>Toque em cada cartão para relembrar o ponto principal da etapa.</p>
            <div className={styles.cards}>
              {sections.map((item, index) => {
                const open = flipped.includes(index);
                return (
                  <button key={item.title} type="button" className={styles.card} data-open={open} aria-expanded={open} onClick={() => flip(index)}>
                    <span className={styles.cardLabel}>Etapa {index + 1}</span>
                    <span className={styles.cardTitle}>{item.title}</span>
                    {open ? (
                      <span className={styles.cardBody}>{item.body}</span>
                    ) : (
                      <span className={styles.cardHint}>
                        <Icon name="refresh-cw-01" size={14} /> Virar cartão
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className={styles.nav}>
        <Button variant="secondary" size="sm" iconLeading={<Icon name="arrow-left" size={16} />} disabled={step === 0} onClick={() => setStep((value) => value - 1)}>
          Anterior
        </Button>
        <div className={styles.dots}>
          {Array.from({ length: last + 1 }, (_, index) => (
            <button
              key={index}
              type="button"
              className={styles.dot}
              data-current={index === step}
              data-seen={index < step}
              aria-label={`Ir para a etapa ${index + 1}`}
              aria-current={index === step ? 'step' : undefined}
              onClick={() => setStep(index)}
            />
          ))}
        </div>
        {step < last ? (
          <Button variant="primary" size="sm" iconTrailing={<Icon name="arrow-right" size={16} />} onClick={() => setStep((value) => value + 1)}>
            Próxima
          </Button>
        ) : completed ? (
          <span className={styles.done}>
            <Icon name="check-circle" size={16} />
            Lição concluída
          </span>
        ) : (
          <Button variant="primary" size="sm" iconLeading={<Icon name="check" size={16} />} onClick={onComplete}>
            Concluir lição
          </Button>
        )}
      </div>
    </div>
  );
}
