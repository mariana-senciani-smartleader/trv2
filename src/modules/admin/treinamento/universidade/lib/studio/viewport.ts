/* Larguras dos viewports do studio · fonte única (antes duplicado em
   university-canvas-editor, academy-canvas-editor e canvas-area). O valor
   numérico (px) alimenta o cálculo de zoom-fit; a classe max-w constrange a
   coluna no modo 100%. */

export const VIEWPORT_PX = { desktop: 1440, tablet: 768, mobile: 375 } as const

export type StudioViewport = keyof typeof VIEWPORT_PX

export const VIEWPORT_MAXW: Record<StudioViewport, string> = {
  desktop: "max-w-[1440px]",
  tablet: "max-w-[768px]",
  mobile: "max-w-[375px]",
}

/** Largura em px do viewport, com fallback pra desktop. */
export function viewportPx(viewport: string): number {
  return VIEWPORT_PX[viewport as StudioViewport] ?? VIEWPORT_PX.desktop
}

/** Classe max-w do viewport, com fallback pra desktop. */
export function viewportMaxW(viewport: string): string {
  return VIEWPORT_MAXW[viewport as StudioViewport] ?? VIEWPORT_MAXW.desktop
}
