import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps } from '../types';
import styles from './meet-the-ceo.module.css';

export default function MeetTheCeoStep(props: OnboardingStepProps) {
  return (
    <StepFrame
      stepNumber={4}
      totalSteps={13}
      title={props.content.title}
      body={props.content.body}
      onContinue={() => props.onComplete()}
      onSkip={props.onSkip}
      canSkip={Boolean(props.onSkip)}
      continueLabel="Saudar · continuar"
    >
      <figure className={styles.card}>
        <div className={styles.photoWrap}>
          <img
            src="/assets/onboarding/ceo.jpg"
            alt="Allan Mineiro, CTO da Smartleader"
            className={styles.photo}
            loading="eager"
          />
        </div>

        <div className={styles.quoteWrap}>
          <blockquote className={styles.quote}>
            A gente acredita que liderar é, antes de tudo, cuidar. Bem-vindo · estamos felizes
            com você no time. Aqui você vai encontrar pessoas que querem te ver crescer · e
            uma cultura que valoriza tanto o resultado quanto o caminho.
          </blockquote>

          <span className={styles.quoteMark} aria-hidden="true">&ldquo;</span>

          <figcaption className={styles.attribution}>
            <span className={styles.attributionName}>Allan Mineiro</span>
            <span className={styles.attributionRole}>CTO · Smartleader</span>
          </figcaption>
        </div>
      </figure>
    </StepFrame>
  );
}
