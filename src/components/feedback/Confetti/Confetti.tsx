import type { CSSProperties } from 'react';
import styles from './Confetti.module.css';

/** Cores fixas: confete é celebração, não segue tema. */
const COLORS = ['#1570ef', '#17b26a', '#f79009', '#ef6820', '#7a5af8', '#ec4899'];

const RAIN_COUNT = 26;
const CANNON_COUNT = 16;

/**
 * PRNG determinístico por semente · `Math.random()` é impuro e o lint barra
 * chamada durante render (`react-hooks/purity`). O espalhamento é fixo, o que
 * também deixa a animação reproduzível entre sessões.
 */
function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

interface Piece {
  id: string;
  className: string;
  style: CSSProperties;
}

/** Chuva de cima · a base da comemoração. */
function rainPiece(i: number): Piece {
  return {
    id: `rain-${i}`,
    className: `${styles.piece} ${styles.fall} ${i % 3 === 0 ? styles.round : ''}`,
    style: {
      left: `${seeded(i + 1) * 100}%`,
      background: COLORS[i % COLORS.length],
      animationDelay: `${seeded(i + 41) * 0.6}s`,
      animationDuration: `${1.6 + seeded(i + 83) * 0.9}s`,
      '--drift': `${(seeded(i + 127) - 0.5) * 140}px`,
      '--spin': `${seeded(i + 173) * 720 - 360}deg`,
    } as CSSProperties,
  };
}

/**
 * Bomba lateral · sai da borda em diagonal pra cima, perde força e cai.
 * `side` -1 dispara da esquerda pra direita, 1 da direita pra esquerda.
 */
function cannonPiece(i: number, side: -1 | 1): Piece {
  const key = side < 0 ? 'l' : 'r';
  const power = 0.55 + seeded(i + 7) * 0.45;

  return {
    id: `cannon-${key}-${i}`,
    className: `${styles.piece} ${styles.cannon} ${i % 3 === 1 ? styles.round : ''}`,
    style: {
      [side < 0 ? 'left' : 'right']: '-3%',
      bottom: `${18 + seeded(i + 29) * 26}%`,
      background: COLORS[(i + (side < 0 ? 0 : 3)) % COLORS.length],
      animationDelay: `${seeded(i + 61) * 0.35}s`,
      animationDuration: `${1.5 + seeded(i + 97) * 0.8}s`,
      '--dx': `${-side * (32 + power * 42)}vw`,
      '--dy': `${-(14 + power * 26)}vh`,
      '--spin': `${seeded(i + 149) * 900 - 450}deg`,
    } as CSSProperties,
  };
}

/* Calculado uma vez na carga do módulo · nada acontece em render. */
const PIECES: Piece[] = [
  ...Array.from({ length: RAIN_COUNT }, (_, i) => rainPiece(i)),
  ...Array.from({ length: CANNON_COUNT }, (_, i) => cannonPiece(i, -1)),
  ...Array.from({ length: CANNON_COUNT }, (_, i) => cannonPiece(i, 1)),
];

/**
 * Confete sobre a tela inteira · dispara uma única vez, enquanto estiver
 * montado. Quem controla a duração é quem renderiza (desmonta depois de ~2s).
 *
 * Chuva de cima + duas bombas laterais saindo em diagonal. Puro CSS, sem canvas
 * nem dependência nova · o protótipo não justifica uma lib de partículas.
 *
 * Nasceu na comemoração de 100% do perfil (PR #87) e saiu de lá quando o marco
 * de conquista do curso pediu a mesma chuva · não tem nada de um módulo só.
 */
export function Confetti() {
  return (
    <div className={styles.layer} aria-hidden="true">
      {PIECES.map((p) => (
        <span key={p.id} className={p.className} style={p.style} />
      ))}
    </div>
  );
}

export default Confetti;
