import { useState } from 'react';
import { Badge, Button, Icon } from '@smartleader/ui';
import { EvaluationLayout } from '../components/EvaluationLayout/EvaluationLayout';
import { LerMaisModal } from '../components/modals/LerMaisModal';
import { competencyItems, COMPETENCIES, EVALUATIONS, INDICATOR_OPTIONS, LEADER_METRICS, TEAM_MEMBER } from '../data/mock';
import { buildSteps } from '../steps';
import { useFlow } from '../hooks/useFlow';
import { useToast } from '../../../../hooks/useToast';
import styles from './ConsensoView.module.css';

const EVALUATION = EVALUATIONS[0];

const numberBR = (v: number, digits = 2) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

export interface ConsensoViewProps {
  onConfirmFinish: () => void;
}

export function ConsensoView({ onConfirmFinish }: ConsensoViewProps) {
  const { relation, goToList, goToReport, answers, setAnswer } = useFlow();
  const { show } = useToast();
  const [lerMaisOpen, setLerMaisOpen] = useState(false);

  function handleSave() {
    show({ message: 'Consenso salvo com sucesso!', variant: 'success' });
    onConfirmFinish();
  }

  return (
    <EvaluationLayout
      person={TEAM_MEMBER}
      steps={buildSteps(relation, 'consenso')}
      onClose={goToList}
      footer={
        <>
          <Button variant="secondary" onClick={goToReport}>
            Voltar
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Salvar Consenso
          </Button>
        </>
      }
    >
      <div className={styles.content}>
        <div className={styles.intro}>
          <Badge className={styles.introBadge} type="pill-color" color="purple" icon="dot" size="sm">
            Consenso
          </Badge>
          <h1 className={styles.title}>{EVALUATION.title}</h1>
          <p className={styles.desc}>
            Alinhe com o colaborador a nota final de cada competência. O consenso combina a autoavaliação e a
            avaliação do gestor.{' '}
            <button type="button" className={styles.lerMais} onClick={() => setLerMaisOpen(true)}>
              Ler mais
            </button>
          </p>
        </div>

        <div className={styles.metrics}>
          <div className={styles.metric}>
            <span className={styles.metricLabel}>Nota Parcial</span>
            <span className={styles.metricValue}>{numberBR(LEADER_METRICS.finalScore)}</span>
          </div>
          <div className={styles.metric}>
            <span className={styles.metricLabel}>Percentual</span>
            <span className={styles.metricValue}>{numberBR(LEADER_METRICS.percent)}%</span>
          </div>
          <div className={styles.metric}>
            <span className={styles.metricLabel}>Escala</span>
            <span className={styles.metricScale}>{LEADER_METRICS.scaleLabel}</span>
          </div>
        </div>

        {COMPETENCIES.map((competency) => (
          <section key={competency.id} className={styles.competency}>
            <div className={styles.competencyHead}>
              <h2 className={styles.competencyName}>{competency.name}</h2>
              <p className={styles.competencyDesc}>{competency.description}</p>
            </div>

            {competencyItems(competency).map((indicator) => (
              <div key={indicator.id} className={styles.indicator} data-accent={indicator.accent}>
                <div className={styles.indicatorMain}>
                  {indicator.description && <p className={styles.indicatorDesc}>{indicator.description}</p>}
                  <div className={styles.options} role="radiogroup" aria-label={indicator.description || competency.name}>
                    {INDICATOR_OPTIONS.map((option) => {
                      const selected = answers[indicator.id] === option.value;
                      return (
                        <label
                          key={option.value}
                          className={`${styles.option} ${selected ? styles.optionSelected : ''}`}
                        >
                          <input
                            type="radio"
                            name={`consenso-${indicator.id}`}
                            value={option.value}
                            checked={selected}
                            onChange={() => setAnswer(indicator.id, option.value)}
                            className={styles.radioInput}
                          />
                          <span className={styles.radioDot} aria-hidden="true" />
                          <span className={styles.optionLabel}>{option.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <p className={styles.compareNote}>
                  <Icon name="info-circle" size={14} /> Nenhuma nota comparativa disponível para esta competência.
                </p>
              </div>
            ))}
          </section>
        ))}
      </div>

      <LerMaisModal open={lerMaisOpen} onClose={() => setLerMaisOpen(false)} />
    </EvaluationLayout>
  );
}
