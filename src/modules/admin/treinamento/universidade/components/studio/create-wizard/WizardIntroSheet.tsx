import { useCallback, useEffect, useRef, useState, type ComponentType } from "react"
import { Clock } from "lucide-react"
import styles from "./WizardIntroSheet.module.css"

export interface WizardIntroItem {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  title: string
  description: string
}

export interface WizardIntro {
  title: string
  subtitle: string
  /** Tempo estimado, ex.: "3 min". */
  duration: string
  items: WizardIntroItem[]
  continueLabel?: string
}

interface WizardIntroSheetProps {
  intro: WizardIntro
  open: boolean
  onClose: () => void
}

const EXIT_MS = 220

/**
 * Sheet estilo "What's New" do macOS · explica o que é o momento e quanto
 * tempo leva, antes (ou durante) o wizard.
 */
export function WizardIntroSheet({ intro, open, onClose }: WizardIntroSheetProps) {
  const [closing, setClosing] = useState(false)
  const primaryRef = useRef<HTMLButtonElement>(null)

  const requestClose = useCallback(() => {
    setClosing(true)
    window.setTimeout(() => {
      setClosing(false)
      onClose()
    }, EXIT_MS)
  }, [onClose])

  useEffect(() => {
    if (!open) return
    primaryRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") requestClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, requestClose])

  if (!open) return null

  return (
    <div
      className={`${styles.overlay} ${closing ? styles.overlayClosing : ""}`}
      onClick={requestClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wizard-intro-title"
        className={`${styles.sheet} ${closing ? styles.sheetClosing : ""}`}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="wizard-intro-title" className={styles.title}>
          {intro.title}
        </h2>
        <p className={styles.subtitle}>{intro.subtitle}</p>

        <ul className={styles.list}>
          {intro.items.map((item, index) => {
            const Icon = item.icon
            return (
              <li
                key={item.title}
                className={styles.item}
                style={{ animationDelay: `${0.12 + index * 0.07}s` }}
              >
                <span className={styles.iconWrap}>
                  <Icon className={styles.icon} aria-hidden />
                </span>
                <span className={styles.itemText}>
                  <span className={styles.itemTitle}>{item.title}</span>
                  <span className={styles.itemDescription}>{item.description}</span>
                </span>
              </li>
            )
          })}
        </ul>

        <p className={styles.duration}>
          <Clock className={styles.durationIcon} aria-hidden />
          Leva cerca de {intro.duration} · dá pra ajustar tudo depois
        </p>

        <button
          ref={primaryRef}
          type="button"
          className={styles.primary}
          onClick={requestClose}
        >
          {intro.continueLabel ?? "Começar"}
        </button>
      </div>
    </div>
  )
}
