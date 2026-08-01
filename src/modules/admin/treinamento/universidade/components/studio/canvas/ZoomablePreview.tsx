import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { Icon } from "@smartleader/ui"
import { viewportPx } from "@/lib/studio/viewport"
import styles from "./ZoomablePreview.module.css"

/** "fit" = escala calculada pra caber tudo; "manual" = zoom explícito (%). */
type ZoomMode = "fit" | "manual"

/** Respiro (px) ao redor do conteúdo no modo fit. */
const PAD = 24
/** Limites e passo do zoom manual. */
const MIN_PCT = 20
const MAX_PCT = 200
const STEP = 10

export interface ZoomablePreviewProps {
  /** Viewport ativo (desktop/tablet/mobile) · define a largura base do preview. */
  viewport: string
  children: ReactNode
}

/**
 * Container de scroll do preview do studio com zoom. O preview renderiza sempre
 * na largura do device (`viewportPx`) e o zoom aplica um `transform: scale()`
 * (modelo estilo Figma · base única pros dois modos):
 * - **Ajustar** (fit) mede a área visível + a altura do conteúdo e escala pra
 *   caber o template inteiro na tela (bird's-eye).
 * - **Zoom manual** (`- / +`) escala de 10% em 10% (com atalho pra 100%).
 *
 * Os controles ficam fora da área de scroll (ancorados no container), então
 * seguem **sempre visíveis** no viewport, independente do scroll do conteúdo.
 * Só DS + tokens, sob `data-theme="dark"` pra casar com o shell dark do Studio.
 */
export function ZoomablePreview({ viewport, children }: ZoomablePreviewProps) {
  const [mode, setMode] = useState<ZoomMode>("fit")
  const [manualPct, setManualPct] = useState(100)
  const [measure, setMeasure] = useState({ availW: 0, availH: 0, contentH: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const vpW = viewportPx(viewport)

  const recompute = useCallback(() => {
    const container = containerRef.current
    const content = contentRef.current
    if (!container || !content) return
    // scrollHeight/clientWidth ignoram o transform · medem o layout natural.
    setMeasure({
      availW: container.clientWidth,
      availH: container.clientHeight,
      contentH: content.scrollHeight,
    })
  }, [])

  useEffect(() => {
    recompute() // medição do DOM (não derivável em render)
    const ro = new ResizeObserver(recompute)
    if (containerRef.current) ro.observe(containerRef.current)
    if (contentRef.current) ro.observe(contentRef.current)
    return () => ro.disconnect()
  }, [recompute])

  /** % que faz o template caber inteiro na área visível (nunca amplia além de 100%). */
  const fitPct = useMemo(() => {
    const { availW, availH, contentH } = measure
    if (contentH <= 0 || availW <= 0) return 100
    const scale = Math.min((availW - PAD * 2) / vpW, (availH - PAD * 2) / contentH, 1)
    return Math.max(MIN_PCT, Math.round(scale * 100))
  }, [measure, vpW])

  const pct = mode === "fit" ? fitPct : manualPct
  const scale = pct / 100
  const { contentH } = measure

  /* Zoom out manual (< 100%) deixaria o conteúdo curto como uma caixinha no topo
     de uma área cinza. Damos ao conteúdo um `min-height` = área visível / scale,
     pra que ao escalar ele preencha a vertical do frame. Só quando realmente
     há zoom out · em 100% (ou zoom in) o min-height da viewport criava um
     bloco vazio embaixo da página. No fit o cálculo já parte da altura natural. */
  const availHInner = Math.max(0, measure.availH - PAD * 2)
  const fillMinH =
    mode === "manual" && scale > 0 && scale < 1 && availHInner > 0
      ? availHInner / scale
      : undefined

  const enterManual = useCallback((next: number) => {
    setManualPct(Math.min(MAX_PCT, Math.max(MIN_PCT, next)))
    setMode("manual")
  }, [])

  /** Passo de 10% · parte do zoom atual arredondado pra dezena. */
  const step = useCallback(
    (direction: 1 | -1) => {
      const base = Math.round(pct / STEP) * STEP
      enterManual(base + direction * STEP)
    },
    [pct, enterManual],
  )

  return (
    <div ref={containerRef} data-theme="dark" className={styles.viewport}>
      <div className={styles.scrollArea}>
        <div
          className={styles.footprint}
          style={{ width: vpW * scale, height: contentH ? contentH * scale : undefined }}
        >
          <div
            ref={contentRef}
            className={styles.content}
            style={{ width: vpW, minHeight: fillMinH, transform: `scale(${scale})` }}
          >
            {children}
          </div>
        </div>
      </div>

      <div className={styles.control}>
        <button
          type="button"
          className={styles.modeBtn}
          data-active={mode === "fit"}
          onClick={() => setMode("fit")}
        >
          Ajustar
        </button>
        <span className={styles.sep} aria-hidden="true" />
        <button
          type="button"
          className={styles.iconBtn}
          aria-label="Diminuir zoom"
          onClick={() => step(-1)}
          disabled={pct <= MIN_PCT}
        >
          <Icon name="minus" size={16} />
        </button>
        <button
          type="button"
          className={styles.pctBtn}
          aria-label={`Zoom em ${pct}%. Clique para 100%.`}
          onClick={() => enterManual(100)}
        >
          {pct}%
        </button>
        <button
          type="button"
          className={styles.iconBtn}
          aria-label="Aumentar zoom"
          onClick={() => step(1)}
          disabled={pct >= MAX_PCT}
        >
          <Icon name="plus" size={16} />
        </button>
      </div>
    </div>
  )
}
