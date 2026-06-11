import { useState, useMemo } from 'react';
import { StepFrame } from '../player/StepFrame';
import {
  useLikertAssessment,
  reverseScore,
  LIKERT_LABELS,
  type LikertScale,
  type LikertQuestion,
} from '../hooks/useLikertAssessment';
import type { OnboardingStepProps } from '../types';
import styles from './_assessment.module.css';

type BigFiveDim = 'extraversao' | 'amabilidade' | 'conscienciosidade' | 'estabilidade' | 'abertura';

interface TipiQuestion extends LikertQuestion {
  dimension: BigFiveDim;
}

/* TIPI · Gosling, Rentfrow, Swann 2003 · domínio público.
   Adaptado pra PT-BR e escala 1-5 (em vez do 1-7 original) para alinhar
   com escala Likert padrão do produto. */
const QUESTIONS: TipiQuestion[] = [
  { id: 'q1', dimension: 'extraversao', prompt: 'Me vejo como uma pessoa extrovertida, entusiasmada.' },
  { id: 'q2', dimension: 'amabilidade', prompt: 'Me vejo como uma pessoa crítica, que confronta facilmente.', reverse: true },
  { id: 'q3', dimension: 'conscienciosidade', prompt: 'Me vejo como uma pessoa confiável, disciplinada.' },
  { id: 'q4', dimension: 'estabilidade', prompt: 'Me vejo como uma pessoa ansiosa, que se chateia facilmente.', reverse: true },
  { id: 'q5', dimension: 'abertura', prompt: 'Me vejo como uma pessoa aberta a novas experiências, complexa.' },
  { id: 'q6', dimension: 'extraversao', prompt: 'Me vejo como uma pessoa reservada, quieta.', reverse: true },
  { id: 'q7', dimension: 'amabilidade', prompt: 'Me vejo como uma pessoa compreensiva, calorosa.' },
  { id: 'q8', dimension: 'conscienciosidade', prompt: 'Me vejo como uma pessoa desorganizada, descuidada.', reverse: true },
  { id: 'q9', dimension: 'estabilidade', prompt: 'Me vejo como uma pessoa calma, emocionalmente estável.' },
  { id: 'q10', dimension: 'abertura', prompt: 'Me vejo como uma pessoa convencional, pouco criativa.', reverse: true },
];

const DIMENSION_NAMES: Record<BigFiveDim, string> = {
  extraversao: 'Extroversão',
  amabilidade: 'Amabilidade',
  conscienciosidade: 'Conscienciosidade',
  estabilidade: 'Estabilidade emocional',
  abertura: 'Abertura',
};

function scorePerDimension(answers: Record<string, LikertScale>): Record<BigFiveDim, number> {
  const dims: BigFiveDim[] = ['extraversao', 'amabilidade', 'conscienciosidade', 'estabilidade', 'abertura'];
  const result = {} as Record<BigFiveDim, number>;
  for (const dim of dims) {
    const items = QUESTIONS.filter((q) => q.dimension === dim);
    const sum = items.reduce((acc, q) => {
      const v = answers[q.id];
      if (v === undefined) return acc;
      return acc + (q.reverse ? reverseScore(v) : v);
    }, 0);
    result[dim] = items.length > 0 ? Math.round((sum / items.length) * 10) / 10 : 0;
  }
  return result;
}

const DIMENSION_DESCRIPTIONS: Record<BigFiveDim, string> = {
  extraversao: 'Energia que você traz pra interações com pessoas.',
  amabilidade: 'Como você se conecta, escuta e cuida dos outros.',
  conscienciosidade: 'Sua relação com organização, foco e prazos.',
  estabilidade: 'Como você lida com pressão, incerteza e frustração.',
  abertura: 'Curiosidade pra ideias e formas diferentes de fazer.',
};

function BigFiveRadar({ scores }: { scores: Record<BigFiveDim, number> }) {
  const cx = 180;
  const cy = 180;
  const radius = 120;
  const dims: BigFiveDim[] = ['extraversao', 'amabilidade', 'conscienciosidade', 'estabilidade', 'abertura'];

  const points = dims.map((dim, i) => {
    const angle = (Math.PI * 2 * i) / dims.length - Math.PI / 2;
    const value = scores[dim] / 5;
    return {
      x: cx + Math.cos(angle) * radius * value,
      y: cy + Math.sin(angle) * radius * value,
      labelX: cx + Math.cos(angle) * (radius + 30),
      labelY: cy + Math.sin(angle) * (radius + 30),
      name: DIMENSION_NAMES[dim],
    };
  });

  const gridLevels = [0.25, 0.5, 0.75, 1];
  const polygonPoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <svg viewBox="0 0 360 360" className={styles.radar} aria-label="Radar Big Five">
      <defs>
        <linearGradient id="bigFiveFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#d946ef" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ec4899" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id="bigFiveStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <filter id="bigFiveGlow">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Grid · pentágonos concêntricos com dashes sutis */}
      {gridLevels.map((level) => (
        <polygon
          key={level}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 5"
          opacity="0.16"
          points={dims
            .map((_, i) => {
              const angle = (Math.PI * 2 * i) / dims.length - Math.PI / 2;
              return `${cx + Math.cos(angle) * radius * level},${cy + Math.sin(angle) * radius * level}`;
            })
            .join(' ')}
        />
      ))}

      {/* Eixos · linhas radiais sutis */}
      {dims.map((_, i) => {
        const angle = (Math.PI * 2 * i) / dims.length - Math.PI / 2;
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(angle) * radius}
            y2={cy + Math.sin(angle) * radius}
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.1"
          />
        );
      })}

      {/* Polygon dos scores · gradient fill + stroke com glow */}
      <polygon
        points={polygonPoints}
        fill="url(#bigFiveFill)"
        stroke="url(#bigFiveStroke)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        filter="url(#bigFiveGlow)"
      />

      {/* Vertices · double circle pra dar peso */}
      {points.map((p) => (
        <g key={p.name}>
          <circle cx={p.x} cy={p.y} r="8" fill="var(--sl-bg-primary)" />
          <circle
            cx={p.x}
            cy={p.y}
            r="8"
            fill="none"
            stroke="url(#bigFiveStroke)"
            strokeWidth="2"
          />
          <circle cx={p.x} cy={p.y} r="3.5" fill="#7c3aed" />
        </g>
      ))}

      {/* Labels · maiores e com peso semibold */}
      {points.map((p) => (
        <text
          key={`${p.name}-label`}
          x={p.labelX}
          y={p.labelY}
          fontSize="12"
          fontWeight="600"
          fill="currentColor"
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {p.name.split(' ')[0]}
        </text>
      ))}
    </svg>
  );
}

interface PersonalityValue {
  answers: Record<string, LikertScale>;
  scores: Record<BigFiveDim, number>;
  completedAt: string;
}

export default function PersonalitySnapshotStep(props: OnboardingStepProps<PersonalityValue>) {
  const { answers, setAnswer, allAnswered, answeredCount } = useLikertAssessment(
    QUESTIONS,
    props.value?.answers ?? {},
  );
  const [showOutput, setShowOutput] = useState(Boolean(props.value));

  const scores = useMemo(() => scorePerDimension(answers), [answers]);

  function handleSubmit() {
    if (!allAnswered) return;
    setShowOutput(true);
    props.onChange({
      answers,
      scores,
      completedAt: new Date().toISOString(),
    });
  }

  function handleContinue() {
    props.onComplete({
      answers,
      scores,
      completedAt: new Date().toISOString(),
    });
  }

  if (showOutput) {
    const dims = Object.keys(DIMENSION_NAMES) as BigFiveDim[];
    const dominant = dims.reduce((max, d) => (scores[d] > scores[max] ? d : max), dims[0]);

    return (
      <StepFrame
        stepNumber={9}
        totalSteps={13}
        title="Sua fotografia agora"
        body="Lembre · isto é só uma fotografia deste momento. Quem você é não cabe em 5 dimensões e pode mudar ao longo do tempo. O resultado fica visível pra você e pra sua liderança como ponto de partida pra conversas."
        onContinue={handleContinue}
      >
        <div className={styles.reportHero}>
          <span className={styles.reportEyebrow}>Mais marcante hoje</span>
          <h2 className={styles.reportHeroName}>{DIMENSION_NAMES[dominant]}</h2>
          <p className={styles.reportHeroDesc}>{DIMENSION_DESCRIPTIONS[dominant]}</p>
        </div>

        <div className={styles.reportRadarWrap}>
          <BigFiveRadar scores={scores} />
        </div>

        <ul className={styles.reportDimensions} role="list">
          {dims.map((d, i) => (
            <li
              key={d}
              className={`${styles.reportRow} ${d === dominant ? styles.reportRowDominant : ''}`}
              style={{ animationDelay: `${i * 80 + 200}ms` }}
            >
              <div className={styles.reportRowInfo}>
                <span className={styles.reportDimName}>{DIMENSION_NAMES[d]}</span>
                <span className={styles.reportDimScore}>{scores[d].toFixed(1)}</span>
              </div>
              <div className={styles.reportBarTrack}>
                <div
                  className={styles.reportBarFill}
                  style={{ width: `${Math.min(100, (scores[d] / 5) * 100)}%` }}
                />
              </div>
              <p className={styles.reportDimDesc}>{DIMENSION_DESCRIPTIONS[d]}</p>
            </li>
          ))}
        </ul>

        <p className={styles.reportCaveat}>
          Modelo Big Five (TIPI · Gosling, Rentfrow, Swann · 2003) · ponto de partida pra
          conversas, não diagnóstico clínico.
        </p>
      </StepFrame>
    );
  }

  return (
    <StepFrame
      stepNumber={9}
      totalSteps={13}
      title={props.content.title}
      body={props.content.body}
      onContinue={handleSubmit}
      onSkip={props.onSkip}
      canSkip={Boolean(props.onSkip)}
      continueDisabled={!allAnswered}
      continueLabel={allAnswered ? 'Ver minha fotografia' : `Faltam ${QUESTIONS.length - answeredCount}`}
    >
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
