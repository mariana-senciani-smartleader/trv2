import { useState, useMemo } from 'react';
import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps } from '../types';
import styles from './_assessment.module.css';

type CommStyle = 'assertive' | 'passive' | 'aggressive' | 'passive-aggressive';

interface Scenario {
  id: string;
  prompt: string;
  options: { style: CommStyle; text: string }[];
}

const STYLE_NAMES: Record<CommStyle, string> = {
  assertive: 'Assertivo',
  passive: 'Passivo',
  aggressive: 'Agressivo',
  'passive-aggressive': 'Passivo-agressivo',
};

const STYLE_DESCRIPTIONS: Record<CommStyle, string> = {
  assertive:
    'Você diz o que pensa com clareza, respeita a posição dos outros e busca acordos. Predominância assertiva é uma base saudável · útil cuidar pra não virar dureza quando o outro está fragilizado.',
  passive:
    'Você tende a evitar conflito e a engolir desconfortos pra preservar o ambiente. Lealdade ao grupo é uma força · vale praticar dizer o que precisa antes do limite chegar.',
  aggressive:
    'Você vai direto, mesmo quando pesa. Energia e clareza são forças · vale calibrar o tom em momentos de tensão pra não fechar o canal com a outra pessoa.',
  'passive-aggressive':
    'Você prefere caminhos indiretos pra mostrar discordância. É um sinal de desconforto que vale ouvir · trazer a fala pra superfície costuma resolver melhor.',
};

const SCENARIOS: Scenario[] = [
  {
    id: 's1',
    prompt: 'Um colega entrega uma tarefa fora do combinado e atrasa a sua parte. Como você costuma reagir?',
    options: [
      { style: 'passive', text: 'Não comento e ajusto meu cronograma sozinho.' },
      { style: 'assertive', text: 'Aviso direto que o atraso me afetou e pergunto como resolver junto.' },
      { style: 'aggressive', text: 'Falo na hora, na frente do time, que isso não pode acontecer.' },
      { style: 'passive-aggressive', text: 'Mando recado por outra pessoa ou faço uma piada sobre o atraso.' },
    ],
  },
  {
    id: 's2',
    prompt: 'Sua liderança propõe um caminho que você acha equivocado. O que você faz?',
    options: [
      { style: 'assertive', text: 'Trago meus argumentos com respeito e proponho uma alternativa.' },
      { style: 'passive', text: 'Sigo o que foi pedido, mesmo discordando.' },
      { style: 'passive-aggressive', text: 'Executo, mas sem o cuidado de sempre · sinaliza desconforto sem falar.' },
      { style: 'aggressive', text: 'Discordo abertamente, em qualquer fórum, sem filtro.' },
    ],
  },
  {
    id: 's3',
    prompt: 'Em uma reunião, alguém te interrompe pela terceira vez. Você...',
    options: [
      { style: 'passive', text: 'Espero o turno acabar e tento falar depois, se sobrar espaço.' },
      { style: 'assertive', text: 'Sinalizo na hora · "deixa eu terminar a ideia, depois volto pra sua".' },
      { style: 'aggressive', text: 'Falo mais alto até forçar atenção.' },
      { style: 'passive-aggressive', text: 'Faço uma cara fechada e paro de contribuir o resto da reunião.' },
    ],
  },
  {
    id: 's4',
    prompt: 'Você recebe um feedback negativo que considera injusto. Sua reação imediata é...',
    options: [
      { style: 'aggressive', text: 'Rebater na hora, sem deixar passar.' },
      { style: 'assertive', text: 'Ouvir com cuidado, pedir exemplos e dar minha versão depois.' },
      { style: 'passive', text: 'Concordar, mesmo achando que não foi justo.' },
      { style: 'passive-aggressive', text: 'Concordar na frente da pessoa e desabafar com colegas depois.' },
    ],
  },
  {
    id: 's5',
    prompt: 'Você está sobrecarregado e a liderança pede mais uma entrega urgente.',
    options: [
      { style: 'passive', text: 'Aceito mais essa e dou meu jeito.' },
      { style: 'assertive', text: 'Mostro o que tenho na fila e proponho juntos o que pode esperar.' },
      { style: 'aggressive', text: 'Recuso direto · "não é possível, ponto".' },
      { style: 'passive-aggressive', text: 'Aceito reclamando ou começo sem o cuidado de sempre.' },
    ],
  },
  {
    id: 's6',
    prompt: 'Um colega faz uma piada que te incomoda. O que costuma fazer?',
    options: [
      { style: 'assertive', text: 'Falo em particular que aquilo me incomodou e por quê.' },
      { style: 'passive', text: 'Finjo que não foi nada pra não dar peso.' },
      { style: 'passive-aggressive', text: 'Devolvo a piada com algo mais ácido.' },
      { style: 'aggressive', text: 'Confronto na frente do grupo, em alto volume.' },
    ],
  },
];

interface CommValue {
  answers: Record<string, CommStyle>;
  dominantStyle: CommStyle;
  counts: Record<CommStyle, number>;
  completedAt: string;
}

function summarize(answers: Record<string, CommStyle>): {
  dominantStyle: CommStyle;
  counts: Record<CommStyle, number>;
} {
  const counts: Record<CommStyle, number> = {
    assertive: 0,
    passive: 0,
    aggressive: 0,
    'passive-aggressive': 0,
  };
  for (const v of Object.values(answers)) counts[v] += 1;
  let dominant: CommStyle = 'assertive';
  let max = -1;
  for (const k of Object.keys(counts) as CommStyle[]) {
    if (counts[k] > max) {
      max = counts[k];
      dominant = k;
    }
  }
  return { dominantStyle: dominant, counts };
}

export default function CommunicationStyleStep(props: OnboardingStepProps<CommValue>) {
  const [answers, setAnswers] = useState<Record<string, CommStyle>>(
    props.value?.answers ?? {},
  );
  const [showOutput, setShowOutput] = useState(Boolean(props.value));

  const summary = useMemo(() => summarize(answers), [answers]);
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === SCENARIOS.length;

  function pick(scenarioId: string, style: CommStyle) {
    setAnswers((prev) => ({ ...prev, [scenarioId]: style }));
  }

  function handleSubmit() {
    if (!allAnswered) return;
    setShowOutput(true);
    props.onChange({
      answers,
      dominantStyle: summary.dominantStyle,
      counts: summary.counts,
      completedAt: new Date().toISOString(),
    });
  }

  function handleContinue() {
    props.onComplete({
      answers,
      dominantStyle: summary.dominantStyle,
      counts: summary.counts,
      completedAt: new Date().toISOString(),
    });
  }

  if (showOutput) {
    return (
      <StepFrame
        stepNumber={10}
        totalSteps={13}
        title={`Estilo predominante · ${STYLE_NAMES[summary.dominantStyle]}`}
        body={STYLE_DESCRIPTIONS[summary.dominantStyle]}
        onContinue={handleContinue}
        onPrev={() => setShowOutput(false)}
        canGoBack
      >
        <div className={styles.outputCard}>
          <div className={styles.dimensions}>
            {(Object.keys(STYLE_NAMES) as CommStyle[]).map((s) => (
              <div key={s} className={styles.dimension}>
                <span className={styles.dimensionName}>{STYLE_NAMES[s]}</span>
                <span className={styles.dimensionScore}>
                  {summary.counts[s]} de {SCENARIOS.length}
                </span>
              </div>
            ))}
          </div>
          <p className={styles.outputCaveat}>
            Estilos de comunicação são contextuais · você pode atuar diferente em casa, no time,
            com a liderança. Este é o padrão que apareceu nos cenários propostos.
          </p>
        </div>
      </StepFrame>
    );
  }

  return (
    <StepFrame
      stepNumber={10}
      totalSteps={13}
      title={props.content.title}
      body={props.content.body}
      onContinue={handleSubmit}
      onSkip={props.onSkip}
      canSkip={Boolean(props.onSkip)}
      continueDisabled={!allAnswered}
      continueLabel={allAnswered ? 'Ver meu estilo' : `Faltam ${SCENARIOS.length - answeredCount}`}
    >
      <div className={styles.progress}>
        {answeredCount} de {SCENARIOS.length} cenários
      </div>
      <div className={styles.questionList}>
        {SCENARIOS.map((scn) => (
          <div key={scn.id} className={styles.question}>
            <p className={styles.prompt}>{scn.prompt}</p>
            <div className={styles.scenarioOptions} role="radiogroup" aria-label={scn.prompt}>
              {scn.options.map((opt) => {
                const isOn = answers[scn.id] === opt.style;
                return (
                  <button
                    key={opt.style}
                    type="button"
                    role="radio"
                    aria-checked={isOn}
                    className={`${styles.scenarioOption} ${isOn ? styles.scenarioOptionActive : ''}`}
                    onClick={() => pick(scn.id, opt.style)}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </StepFrame>
  );
}
