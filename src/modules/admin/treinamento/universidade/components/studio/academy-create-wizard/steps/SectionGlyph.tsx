import styles from "../../create-wizard/steps/steps.module.css"

/**
 * Miniatura visual do tipo de seção (wireframe), não só um ícone abstrato.
 * Ex.: destaques = carrossel; trilhas-grid = grade 2×2.
 */
export function SectionGlyph({ sectionId }: { sectionId: string }) {
  return (
    <span
      className={styles.sectionGlyph}
      data-section={sectionId}
      aria-hidden
    >
      {glyphFor(sectionId)}
    </span>
  )
}

function glyphFor(sectionId: string) {
  switch (sectionId) {
    case "tabs":
      return (
        <span className={styles.glyphTabs}>
          <span className={styles.glyphTabActive} />
          <span className={styles.glyphTab} />
          <span className={styles.glyphTab} />
        </span>
      )
    case "destaques":
      return (
        <span className={styles.glyphCarousel}>
          <span className={styles.glyphCarouselSide} />
          <span className={styles.glyphCarouselMain} />
          <span className={styles.glyphCarouselSide} />
        </span>
      )
    case "continue-watching":
      return (
        <span className={styles.glyphRow}>
          <span className={styles.glyphCardPlay} />
          <span className={styles.glyphCard} />
          <span className={styles.glyphCard} />
        </span>
      )
    case "category-rows":
      return (
        <span className={styles.glyphCategory}>
          <span className={styles.glyphCategoryTitle} />
          <span className={styles.glyphRow}>
            <span className={styles.glyphCard} />
            <span className={styles.glyphCard} />
            <span className={styles.glyphCard} />
          </span>
        </span>
      )
    case "trilhas-featured":
      return (
        <span className={styles.glyphFeatured}>
          <span className={styles.glyphFeaturedMedia} />
          <span className={styles.glyphFeaturedLines}>
            <span />
            <span />
          </span>
        </span>
      )
    case "trilhas-grid":
      return (
        <span className={styles.glyphGrid}>
          <span />
          <span />
          <span />
          <span />
        </span>
      )
    case "favoritos":
      return (
        <span className={styles.glyphFavorites}>
          <span className={styles.glyphCard} />
          <span className={styles.glyphCard} />
          <svg
            className={styles.glyphHeart}
            viewBox="0 0 24 24"
            width="10"
            height="10"
            aria-hidden
          >
            <path
              fill="currentColor"
              d="M12 21s-6.7-4.35-9.33-8.1C.7 9.7 2.1 5.8 5.6 5.1c1.9-.4 3.7.5 4.7 2 1-1.5 2.8-2.4 4.7-2 3.5.7 4.9 4.6 2.93 7.8C18.7 16.65 12 21 12 21z"
            />
          </svg>
        </span>
      )
    case "hero":
      return <span className={styles.glyphHero} />
    default:
      return <span className={styles.glyphCard} />
  }
}
