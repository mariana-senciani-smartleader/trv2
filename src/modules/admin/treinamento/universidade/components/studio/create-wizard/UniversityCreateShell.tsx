import { useEffect, type ReactNode } from "react"
import styles from "./UniversityCreateShell.module.css"

export interface WizardShellStep {
  id: string
  eyebrow: string
  title: string
  description: string
  continueLabel: string
}

export interface UniversityCreateShellProps {
  stepId: string
  steps: WizardShellStep[]
  progress: number
  canContinue: boolean
  isFirst: boolean
  isLast: boolean
  continueLabel?: string
  /** Desabilita Voltar (ex.: construção em andamento). */
  hideBack?: boolean
  /** Estado de loading no botão primário. */
  loading?: boolean
  loadingLabel?: string
  /** Aviso no topo do rail (ex.: reconfigurando universidade existente). */
  notice?: string | null
  onContinue: () => void
  onBack: () => void
  onCancel: () => void
  /** Ação secundária sob o primário (ex.: pular convite). */
  secondaryAction?: { label: string; onClick: () => void }
  railAriaLabel?: string
  canvasAriaLabel?: string
  preview: ReactNode
  children: ReactNode
}

export function UniversityCreateShell({
  stepId,
  steps,
  progress,
  canContinue,
  isFirst,
  isLast,
  continueLabel,
  hideBack = false,
  loading = false,
  loadingLabel = "Construindo…",
  notice = null,
  onContinue,
  onBack,
  onCancel,
  secondaryAction,
  railAriaLabel = "Configuração",
  canvasAriaLabel = "Prévia",
  preview,
  children,
}: UniversityCreateShellProps) {
  const step = steps.find((s) => s.id === stepId) ?? steps[0]
  const position = steps.findIndex((s) => s.id === stepId) + 1
  const primaryLabel = continueLabel ?? step.continueLabel
  const showBack = !isFirst && !hideBack

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  return (
    <div className={styles.shell}>
      <aside className={styles.rail} aria-label={railAriaLabel}>
        <div className={styles.progressTrack} aria-hidden>
          <div className={styles.progressFill} style={{ width: `${progress * 100}%` }} />
        </div>

        <header className={styles.header}>
          <span className={styles.brand}>
            <img
              className={styles.brandLogo}
              src="/assets/logos/logo-lg-black.svg"
              alt="Smartleader"
              width={120}
              height={21}
            />
          </span>
          <span className={styles.progressCaption}>
            {position} / {steps.length}
          </span>
        </header>

        <main className={styles.main}>
          <div key={stepId} className={styles.content}>
            <div className={styles.scroll}>
              <div className={styles.scrollInner}>
                {notice ? (
                  <p className={styles.notice} role="status">
                    {notice}
                  </p>
                ) : null}
                <p className={styles.eyebrow}>{step.eyebrow}</p>
                <h1 className={styles.title}>{step.title}</h1>
                <p className={styles.description}>{step.description}</p>
                <div className={styles.body}>{children}</div>
              </div>
            </div>

            <div className={styles.footer}>
              <div className={styles.actions}>
                {showBack ? (
                  <button type="button" className={styles.btnGhost} onClick={onBack} aria-label="Voltar">
                    ←
                  </button>
                ) : null}
                <button
                  type="button"
                  className={styles.btnPrimary}
                  onClick={onContinue}
                  disabled={!canContinue || loading}
                  aria-busy={loading}
                >
                  {loading ? loadingLabel : primaryLabel}
                  {!isLast && !loading ? <span aria-hidden>→</span> : null}
                </button>
              </div>
              {secondaryAction ? (
                <button
                  type="button"
                  className={styles.cancelLink}
                  onClick={secondaryAction.onClick}
                >
                  {secondaryAction.label}
                </button>
              ) : null}
              {isFirst && !secondaryAction ? (
                <button type="button" className={styles.cancelLink} onClick={onCancel}>
                  Cancelar
                </button>
              ) : null}
            </div>
          </div>
        </main>
      </aside>

      <div className={styles.canvas} aria-label={canvasAriaLabel}>
        <div className={styles.canvasInner}>{preview}</div>
      </div>
    </div>
  )
}
