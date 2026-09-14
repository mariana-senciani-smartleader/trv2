import { Icon } from '@smartleader/ui';
import styles from './StarRating.module.css';

export interface StarRatingProps {
  /** Nota de 0 a 5 · aceita fração. */
  value: number;
  size?: number;
}

const TOTAL = 5;
/** Vão entre estrelas · casa com o `gap` de `.row`. */
const GAP = 2;

/**
 * Quantas estrelas desenhar cheias, arredondando para a meia mais próxima.
 *
 * O corte precisa cair **em cima de uma estrela**, nunca no vão entre duas:
 * com a largura proporcional crua, 4,3 cortava a quinta estrela em 30% e 3,6
 * cortava a quarta no meio do vão · o resultado era um caco de estrela solto,
 * que lê como defeito de render, não como nota.
 */
function snapToHalf(value: number): number {
  const full = Math.floor(value);
  const rest = value - full;
  if (rest < 0.25) return full;
  if (rest < 0.75) return full + 0.5;
  return full + 1;
}

/**
 * Fileira de estrelas do card · nota geral do colaborador.
 *
 * Duas fileiras sobrepostas: a de baixo é o contorno completo, a de cima é a
 * versão preenchida cortada na largura da nota. O corte vai em **px**, não em
 * percentual do total, justamente pra poder respeitar o vão entre as estrelas.
 */
export function StarRating({ value, size = 16 }: StarRatingProps) {
  const clamped = Math.min(Math.max(value, 0), TOTAL);
  const snapped = snapToHalf(clamped);

  const whole = Math.floor(snapped);
  const half = snapped - whole >= 0.5;
  /* Estrelas inteiras levam o vão junto; a meia para no meio do desenho. */
  const width = whole * (size + GAP) + (half ? size / 2 : 0);

  const stars = Array.from({ length: TOTAL }, (_, i) => i);

  return (
    <span
      className={styles.rating}
      role="img"
      aria-label={`Nota ${clamped.toFixed(1).replace('.', ',')} de ${TOTAL}`}
    >
      <span className={styles.row} aria-hidden="true">
        {stars.map((i) => (
          <Icon key={i} name="star-01" variant="single" size={size} strokeWidth={1.5} />
        ))}
      </span>

      <span className={styles.fill} style={{ width: `${width}px` }} aria-hidden="true">
        <span className={styles.row}>
          {stars.map((i) => (
            <Icon
              key={i}
              name="star-01"
              variant="single"
              size={size}
              strokeWidth={1.5}
              fill="currentColor"
            />
          ))}
        </span>
      </span>
    </span>
  );
}

export default StarRating;
