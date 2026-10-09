import styles from './SuccessCheck.module.css';

/** Faíscas do "pop" final · as posições moram no CSS (uma por `:nth-child`). */
const SPARKS = 8;

/**
 * Check de "pesquisa respondida" se formando, como recompensa por terminar: o disco
 * surge com um leve pop, o contorno do círculo se desenha, o check se traça e, quando
 * ele fecha, o conjunto pulsa e solta um halo e faíscas. Roda uma vez ao montar.
 * Com "reduzir movimento", aparece direto no estado final.
 *
 * Decorativo (`aria-hidden`) · o texto ao lado é quem anuncia o sucesso.
 */
export function SuccessCheck() {
  return (
    <span className={styles.root} aria-hidden="true">
      <span className={styles.halo} />
      <span className={styles.sparks}>
        {Array.from({ length: SPARKS }, (_, index) => (
          <span key={index} className={styles.spark} />
        ))}
      </span>
      <svg className={styles.badge} viewBox="0 0 88 88">
        <circle className={styles.disc} cx="44" cy="44" r="40" />
        <circle className={styles.ring} cx="44" cy="44" r="40" pathLength={1} />
        <path className={styles.check} d="M27 45.5 38.5 57 61 33.5" pathLength={1} />
      </svg>
    </span>
  );
}
