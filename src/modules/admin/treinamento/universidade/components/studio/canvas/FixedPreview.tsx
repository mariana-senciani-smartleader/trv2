import { useEffect, useRef, type ReactNode } from "react"
import { viewportPx } from "@/lib/studio/viewport"
import { scrollIntoContainer } from "@/lib/studio/scroll-into-container"
import type { LocateSectionRequest } from "@/components/studio/create-wizard/CreateWizardPreview"
import styles from "./FixedPreview.module.css"

export interface FixedPreviewProps {
  viewport: string
  children: ReactNode
  /** Clique no painel Design · rola até `[data-section-id]` e pulsa. */
  locateRequest?: LocateSectionRequest | null
}

/**
 * Preview em escala real · scroll nativo, sem zoom / "Ajustar".
 * A largura segue o device selecionado na toolbar (desktop/tablet/mobile).
 */
export function FixedPreview({
  viewport,
  children,
  locateRequest = null,
}: FixedPreviewProps) {
  const width = viewportPx(viewport)
  const viewportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!locateRequest) return
    const root = viewportRef.current
    if (!root) return

    let cancelled = false
    let pulseEl: HTMLElement | null = null
    const timers: number[] = []

    const tryLocate = (attempt: number) => {
      if (cancelled) return
      const el = Array.from(root.querySelectorAll<HTMLElement>("[data-section-id]")).find(
        (node) => node.getAttribute("data-section-id") === locateRequest.sectionId,
      )
      if (!el) {
        if (attempt < 10) {
          timers.push(window.setTimeout(() => tryLocate(attempt + 1), 50))
        }
        return
      }
      pulseEl = el
      scrollIntoContainer(root, el, "smooth")
      timers.push(
        window.setTimeout(() => {
          if (cancelled || !pulseEl) return
          pulseEl.classList.remove(styles.sectionLocatePulse)
          void pulseEl.offsetWidth
          pulseEl.classList.add(styles.sectionLocatePulse)
        }, 180),
      )
      timers.push(
        window.setTimeout(() => {
          pulseEl?.classList.remove(styles.sectionLocatePulse)
        }, 1400),
      )
    }

    timers.push(window.setTimeout(() => tryLocate(0), 40))

    return () => {
      cancelled = true
      for (const id of timers) window.clearTimeout(id)
      pulseEl?.classList.remove(styles.sectionLocatePulse)
    }
  }, [locateRequest])

  return (
    <div ref={viewportRef} className={styles.viewport} data-theme="dark">
      <div className={styles.frame} style={{ maxWidth: width, width: "100%" }}>
        {children}
      </div>
    </div>
  )
}
