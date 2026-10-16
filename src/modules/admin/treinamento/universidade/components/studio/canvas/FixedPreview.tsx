import { useEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { viewportPx } from "@/lib/studio/viewport"
import type { LocateSectionRequest } from "@/components/studio/create-wizard/CreateWizardPreview"
import styles from "./FixedPreview.module.css"

export interface FixedPreviewProps {
  viewport: string
  children: ReactNode
  locateRequest?: LocateSectionRequest | null
  controlsTarget?: HTMLElement | null
}

/** A real viewport: media queries, vw and scrolling match the selected device. */
export function FixedPreview({ viewport, children, locateRequest = null, controlsTarget }: FixedPreviewProps) {
  const [frameDocument, setFrameDocument] = useState<Document | null>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(true)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const deviceWidth = viewportPx(viewport)
  const scale = fit && size.width > 0 ? Math.min(1, size.width / deviceWidth) : 1
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const host = frameRef.current
    const doc = host?.contentDocument
    if (!doc) return
    const syncStyles = () => {
      doc.head.querySelectorAll('[data-preview-style]').forEach((node) => node.remove())
      document.head.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
        const clone = node.cloneNode(true)
        if (clone instanceof Element) clone.setAttribute('data-preview-style', '')
        doc.head.appendChild(clone)
      })
      doc.documentElement.className = document.documentElement.className
      doc.documentElement.dataset.theme = 'dark'
      if (host) {
        const computed = getComputedStyle(host)
        for (let i = 0; i < computed.length; i++) {
          const name = computed.item(i)
          if (name.startsWith('--')) doc.documentElement.style.setProperty(name, computed.getPropertyValue(name))
        }
      }
      doc.documentElement.style.height = '100%'
      doc.documentElement.style.overflowY = 'auto'
      doc.body.style.margin = '0'
      doc.body.style.minHeight = '100%'
      doc.body.style.overflow = 'visible'
      doc.body.style.containerType = 'inline-size'
    }
    syncStyles()
    const observer = new MutationObserver(syncStyles)
    observer.observe(document.head, { childList: true, subtree: true, characterData: true })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] })
    function forwardShortcut(event: KeyboardEvent) {
      const target = event.target
      if (target && 'tagName' in target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(String(target.tagName))) return
      if ((event.ctrlKey || event.metaKey) && ['z', 's'].includes(event.key.toLowerCase())) {
        event.preventDefault()
        window.dispatchEvent(new KeyboardEvent('keydown', { key: event.key, ctrlKey: event.ctrlKey, metaKey: event.metaKey, shiftKey: event.shiftKey, cancelable: true }))
      }
    }
    doc.addEventListener('keydown', forwardShortcut)
    return () => { observer.disconnect(); doc.removeEventListener('keydown', forwardShortcut) }
  }, [frameDocument])

  useEffect(() => {
    if (!frameDocument || !locateRequest) return
    const section = Array.from(frameDocument.querySelectorAll<HTMLElement>('[data-section-id]')).find((node) => node.dataset.sectionId === locateRequest.sectionId.split('::')[0])
    if (!section) return
    section.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    section.classList.add(styles.sectionLocatePulse)
    const timer = window.setTimeout(() => section.classList.remove(styles.sectionLocatePulse), 1400)
    return () => { window.clearTimeout(timer); section.classList.remove(styles.sectionLocatePulse) }
  }, [frameDocument, locateRequest])

  const controls = (
    <div className={styles.zoomBar} role="group" aria-label="Zoom do canvas" data-theme="dark">
      <span className={styles.zoomInfo}>Prévia local · {deviceWidth} px ·</span>
      <output aria-label="Zoom atual">{Math.round(scale * 100)}%</output>
      <button type="button" aria-pressed={fit} onClick={() => setFit(true)}>Ajustar à área</button>
      <button type="button" aria-pressed={!fit} onClick={() => setFit(false)}>100%</button>
    </div>
  )

  return <div className={styles.viewport} data-theme="dark">
    {controlsTarget ? createPortal(controls, controlsTarget) : controlsTarget === undefined ? controls : null}
    <div ref={stageRef} className={styles.stage}>
      <div className={styles.surface} style={{ width: deviceWidth * scale, height: size.height || '100%' }}>
        <iframe ref={frameRef} title="Canvas da página" srcDoc="<!doctype html><html><head><title>Canvas da página</title></head><body></body></html>" className={styles.frame} style={{ width: deviceWidth, height: size.height > 0 ? size.height / scale : '100%', transform: `scale(${scale})` }} onLoad={() => setFrameDocument(frameRef.current?.contentDocument ?? null)} />
      </div>
    </div>
    {frameDocument && createPortal(children, frameDocument.body)}
  </div>
}
