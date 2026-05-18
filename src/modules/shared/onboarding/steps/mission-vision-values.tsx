import type { CSSProperties } from 'react';
import { Icon } from '@smartleader/ui';
import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps } from '../types';
import styles from './mission-vision-values.module.css';

const VALUES = [
  { name: 'Pessoas no centro', desc: 'Decisões partem do impacto humano · tecnologia é meio.' },
  { name: 'Clareza radical', desc: 'Comunicação direta, dados visíveis, sem ruído desnecessário.' },
  { name: 'Aprendizado contínuo', desc: 'Errar rápido, corrigir rápido, evoluir junto.' },
  { name: 'Confiança como base', desc: 'Confiança se constrói com consistência · todos os dias.' },
  { name: 'Resultado com propósito', desc: 'Performance sem perder de vista o porquê.' },
];

export default function MissionVisionValuesStep(props: OnboardingStepProps) {
  return (
    <StepFrame
      stepNumber={3}
      totalSteps={13}
      title={props.content.title}
      body={props.content.body}
      onContinue={() => props.onComplete()}
      continueLabel="Entendi · continuar"
    >
      <div className={styles.grid}>
        {/* Missão + Visão · cards equivalentes lado a lado */}
        <article className={styles.pillar}>
          <span className={styles.pillarIcon} aria-hidden="true">
            <Icon name="compass-02" variant="duo" size={20} />
          </span>
          <span className={styles.pillarLabel}>Missão</span>
          <p className={styles.pillarText}>
            Transformar a forma como empresas cuidam de gente · gestão mais humana, baseada em dados,
            ao alcance de qualquer empresa.
          </p>
        </article>

        <article className={styles.pillar}>
          <span className={styles.pillarIcon} aria-hidden="true">
            <Icon name="flag-04" variant="duo" size={20} />
          </span>
          <span className={styles.pillarLabel}>Visão</span>
          <p className={styles.pillarText}>
            Ser a plataforma de gestão de pessoas mais querida do Brasil · líderes que decidem
            melhor, times que prosperam.
          </p>
        </article>

        {/* Valores · ocupa toda a linha · chips alinhados */}
        <article className={`${styles.pillar} ${styles.pillarWide}`}>
          <span className={styles.pillarIcon} aria-hidden="true">
            <Icon name="heart" variant="duo" size={20} />
          </span>
          <span className={styles.pillarLabel}>Valores</span>
          <ul className={styles.valueChips} role="list">
            {VALUES.map((v, i) => (
              <li
                key={v.name}
                className={styles.chip}
                style={{ '--chip-index': i } as CSSProperties}
                title={v.desc}
              >
                {v.name}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </StepFrame>
  );
}
