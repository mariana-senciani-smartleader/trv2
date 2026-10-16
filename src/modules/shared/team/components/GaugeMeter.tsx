import type { ReactNode } from 'react';
import styles from './GaugeMeter.module.css';

export interface GaugeMeterProps {
  /** Percentual de 0 a 100. */
  value: number;
  label: string;
  /** Slot à direita do rótulo · usado pelo HelpIcon da Média. */
  labelSlot?: ReactNode;
}

/* 30, não 26: o número mora dentro do vão do arco, e com "86,40%" em
   `text-xs` o vão de um arco menor encostava nos dois lados do traço. */
const RADIUS = 30;
const STROKE = 5;
/** Meia circunferência · comprimento do arco que o traço percorre. */
const ARC = Math.PI * RADIUS;

const BOX_WIDTH = RADIUS * 2 + STROKE * 2;
const BOX_HEIGHT = RADIUS + STROKE * 2;
const CENTER_Y = RADIUS + STROKE;
const ARC_PATH = `M ${STROKE} ${CENTER_Y} A ${RADIUS} ${RADIUS} 0 0 1 ${BOX_WIDTH - STROKE} ${CENTER_Y}`;

/** Faixas do semáforo · mesma leitura do produto legado, onde 0% é vermelho. */
function toneFor(value: number): string {
  if (value >= 67) return styles.success;
  if (value >= 34) return styles.warning;
  return styles.error;
}

/** "86,4" → "86,40%". */
function formatPercent(value: number): string {
  return `${value.toFixed(2).replace('.', ',')}%`;
}

/**
 * Medidor semicircular · Metas, Competências e Média no card do colaborador.
 *
 * SVG local, não recharts: são três arcos estáticos por card e a tela mostra
 * dezenas de cards · montar um chart engine pra cada um custa caro e não
 * ganha nada, já que não tem eixo, tooltip nem interação.
 *
 * A cor vive no traço **e** no número. Com 0% não sobra arco pra pintar, e é
 * justamente o estado mais comum da tela · sem a cor no número o card perderia
 * o sinal exatamente quando ele mais importa.
 */
export function GaugeMeter({ value, label, labelSlot }: GaugeMeterProps) {
  const clamped = Math.min(Math.max(value, 0), 100);
  const tone = toneFor(clamped);

  return (
    <div className={styles.gauge}>
      <div className={styles.arcWrap}>
        <svg
          className={styles.arc}
          viewBox={`0 0 ${BOX_WIDTH} ${BOX_HEIGHT}`}
          role="img"
          aria-label={`${label}: ${formatPercent(clamped)}`}
        >
          <path
            className={styles.track}
            d={ARC_PATH}
            fill="none"
            strokeWidth={STROKE}
            strokeLinecap="round"
          />
          <path
            className={`${styles.value} ${tone}`}
            d={ARC_PATH}
            fill="none"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={ARC}
            strokeDashoffset={ARC * (1 - clamped / 100)}
          />
        </svg>

        <span className={`${styles.number} ${tone}`} aria-hidden="true">
          {formatPercent(clamped)}
        </span>
      </div>

      <span className={styles.label}>
        {label}
        {labelSlot}
      </span>
    </div>
  );
}

export default GaugeMeter;
