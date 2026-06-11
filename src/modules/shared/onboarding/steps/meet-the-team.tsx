import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps } from '../types';
import styles from './meet-the-team.module.css';

interface TeamMember {
  name: string;
  role: string;
  photo: string;
}

const TEAM: TeamMember[] = [
  { name: 'Allan Mineiro', role: 'CTO', photo: '/assets/onboarding/team-1.jpg' },
  { name: 'Marina Costa', role: 'Diretora de Produto', photo: '/assets/onboarding/team-2.jpg' },
  { name: 'Rafael Souza', role: 'Head de Engenharia', photo: '/assets/onboarding/team-3.jpg' },
  { name: 'Carolina Lima', role: 'Pessoas e Cultura', photo: '/assets/onboarding/team-4.jpg' },
  { name: 'Bruno Alvarenga', role: 'Customer Success', photo: '/assets/onboarding/team-5.jpg' },
  { name: 'Sofia Tavares', role: 'Designer Lead', photo: '/assets/onboarding/team-6.jpg' },
  { name: 'Daniel Pereira', role: 'Marketing', photo: '/assets/onboarding/team-7.jpg' },
  { name: 'Helena Rocha', role: 'Vendas', photo: '/assets/onboarding/team-8.jpg' },
];

export default function MeetTheTeamStep(props: OnboardingStepProps) {
  return (
    <StepFrame
      stepNumber={5}
      totalSteps={13}
      title={props.content.title}
      body={props.content.body}
      onContinue={() => props.onComplete()}
      onSkip={props.onSkip}
      canSkip={Boolean(props.onSkip)}
      continueLabel="Continuar"
    >
      <div className={styles.grid}>
        {TEAM.map((m) => (
          <div key={m.name} className={styles.member}>
            <div className={styles.avatarWrap}>
              <img
                src={m.photo}
                alt={`${m.name}, ${m.role}`}
                className={styles.avatar}
                loading="lazy"
              />
            </div>
            <div className={styles.info}>
              <p className={styles.name}>{m.name}</p>
              <p className={styles.role}>{m.role}</p>
            </div>
          </div>
        ))}
      </div>
    </StepFrame>
  );
}
