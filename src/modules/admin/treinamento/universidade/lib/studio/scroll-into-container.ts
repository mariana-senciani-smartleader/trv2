/**
 * Rola `target` para o centro de `container` sem usar `scrollIntoView`.
 * `scrollIntoView` sobe a cadeia de overflow e desloca o canvas/janela do wizard.
 */
export function scrollIntoContainer(
  container: HTMLElement,
  target: HTMLElement,
  behavior: ScrollBehavior = "smooth",
): void {
  const cRect = container.getBoundingClientRect()
  const tRect = target.getBoundingClientRect()
  const delta =
    tRect.top -
    cRect.top +
    container.scrollTop -
    (container.clientHeight / 2 - tRect.height / 2)
  container.scrollTo({
    top: Math.max(0, delta),
    behavior,
  })
}

/** Aba da academia que precisa estar ativa para a seção existir no DOM. */
export type AcademyPreviewTab = "conteudo" | "trilhas" | "favoritos"

/**
 * Com catálogo unificado (academia), trilhas também montam na aba "conteudo"
 * quando o escopo é Todos · por isso locate aponta pra "conteudo".
 */
export function tabForAcademySection(sectionId: string): AcademyPreviewTab | null {
  if (
    sectionId === "destaques" ||
    sectionId === "continue-watching" ||
    sectionId === "category-rows" ||
    sectionId === "tabs" ||
    sectionId === "trilhas-featured" ||
    sectionId === "trilhas-grid"
  ) {
    return "conteudo"
  }
  if (sectionId === "favoritos") return "favoritos"
  return null
}
