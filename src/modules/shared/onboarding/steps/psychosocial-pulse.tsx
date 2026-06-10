import { ShieldCheck } from 'lucide-react';
import { StepFrame } from '../player/StepFrame';
import {
  useLikertAssessment,
  LIKERT_LABELS,
  type LikertScale,
  type LikertQuestion,
} from '../hooks/useLikertAssessment';
import type { OnboardingStepProps } from '../types';
import styles from './_assessment.module.css';

/* Cinco itens alinhados aos fatores psicossociais reconhecidos pela NR-1
   (vigência punitiva 2026-05-26): demanda, controle, suporte, reconhecimento,
   segurança psicológica. Não é diagnóstico · é sinal inicial pra acompanhamento
   pelo RH/SESMT. */
const QUESTIONS: LikertQuestion[] = [
  { id: 'q1', prompt: 'No meu trabalho atual ou anterior, minha carga de trabalho costuma ser equilibrada.' },
  { id: 'q2', prompt: 'Tenho autonomia pra decidir como executar minhas tarefas.' },
  { id: 'q3', prompt: 'Conto com apoio da minha liderança quando preciso.' },
  { id: 'q4', prompt: 'Recebo reconhecimento pelo trabalho que entrego.' },
  { id: 'q5', prompt: 'Sinto que o ambiente é seguro pra expressar dúvidas, discordâncias e ideias.' },
];

interface PsychosocialValue {
  answers: Record<string, LikertScale>;
  completedAt: string;
  dataVisibility: 'rh-only';
}

export default function PsychosocialPulseStep(props: OnboardingStepProps<PsychosocialValue>) {
  const { answers, setAnswer, allAnswered, answeredCount } = useLikertAssessment(
    QUESTIONS,
    props.value?.answers ?? {},
  );

  function handleContinue() {
    props.onComplete({
      answers,
      completedAt: new Date().toISOString(),
      dataVisibility: 'rh-only',
    });
  }

  return (
    <StepFrame
      stepNumber={11}
      totalSteps={13}
      title={props.content.title}
      body={props.content.body}
      onContinue={handleContinue}
      onSkip={props.onSkip}
      canSkip={Boolean(props.onSkip)}
      continueDisabled={!allAnswered}
      continueLabel={allAnswered ? 'Enviar e seguir' : `Faltam ${QUESTIONS.length - answeredCount}`}
      hint="Confidencial · só a equipe de pessoas vê sua resposta"
    >
      <div
        className={styles.outputCard}
        style={{ marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}
      >
        <ShieldCheck size={28} strokeWidth={2} aria-hidden="true" />
        <div style={{ fontSize: 13, lineHeight: 1.5 }}>
          Este pulso atende à NR-1 · saúde mental no trabalho. Suas respostas ficam
          reservadas ao time de pessoas e SESMT · nunca ficam visíveis pra liderança
          direta ou colegas, e nunca podem ser usadas pra retaliação.
        </div>
      </div>

      <div className={styles.progress}>
        {answeredCount} de {QUESTIONS.length} respondidas
      </div>

      <div className={styles.questionList}>
        {QUESTIONS.map((q) => (
          <div key={q.id} className={styles.question}>
            <p className={styles.prompt}>{q.prompt}</p>
            <div className={styles.scale} role="radiogroup" aria-label={q.prompt}>
              {([1, 2, 3, 4, 5] as LikertScale[]).map((scale) => (
                <button
                  key={scale}
                  type="button"
                  role="radio"
                  aria-checked={answers[q.id] === scale}
                  className={`${styles.option} ${answers[q.id] === scale ? styles.optionActive : ''}`}
                  onClick={() => setAnswer(q.id, scale)}
                >
                  <span className={styles.optionNumber}>{scale}</span>
                  <span className={styles.optionLabel}>{LIKERT_LABELS[scale]}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </StepFrame>
  );
}
