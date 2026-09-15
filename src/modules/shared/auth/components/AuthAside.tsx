import { LoginInsightCarousel } from './LoginInsightCarousel';
import styles from './AuthAside.module.css';

export function AuthAside() {
  return (
    <aside className={styles.aside} aria-label="Conheça a Smartleader">
      <img
        src="/images/login/hero-woman-orange-cup.jpg"
        alt="Uma jovem profissional de camiseta preta Smartleader trabalha no notebook enquanto segura uma xícara laranja, em um lounge acolhedor."
        className={styles.art}
        fetchPriority="high"
      />
      <div className={styles.scrim} />

      <section className={styles.heroCopy}>
        <h2 className={styles.heading}>
          <span>Pessoas no centro.</span>
          <span>Resultados que evoluem.</span>
        </h2>
        <p className={styles.description}>
          Uma plataforma completa para engajar e desenvolver pessoas e transformar a gestão da
          sua organização.
        </p>
      </section>

      <div className={styles.insights}>
        <LoginInsightCarousel />
      </div>
    </aside>
  );
}
