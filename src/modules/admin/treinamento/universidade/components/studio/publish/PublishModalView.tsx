import { useEffect, useRef } from 'react'
import {
  X,
  Rocket,
  Check,
  AlertTriangle,
  FileText,
  Layers,
  History as HistoryIcon,
} from "lucide-react"
import styles from "./PublishModalView.module.css"
import type { PublishModalViewProps } from "./PublishModalView.types"

/**
 * UI do modal de publicar.
 * Cópia local alinhada ao sml-ui (logo, botão laranja, changelog maior) · o
 * `@smartleader/ui@0.20.0` publicado ainda entrega o modal antigo. Remover
 * quando o pacote sincronizar · ver `.sml-ui-pending/2026-08-05-publish-modal-smartleader-logo.md`.
 */
export function PublishModalView({
  open,
  phase = "form",
  errorMessage,
  onClose,
  onPublish,
  academyName,
  componentCount,
  changedSinceLastPublish,
  nextVersionNumber,
  isFirstPublish,
  changelog = "",
  onChangelogChange,
  changeChips,
  onChangeChipToggle,
  audienceLabel,
  reviewNotices = [],
  publishBlocked = false,
  onViewPublished,
  heroIcon,
  className,
}: PublishModalViewProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const isPublishing = phase === "publishing"
  const isSuccess = phase === "success"
  const hasCustomHero = Boolean(heroIcon)

  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement
    dialogRef.current?.focus()
    return () => { if (previousFocus instanceof HTMLElement) previousFocus.focus() }
  }, [open])

  if (!open) return null

  return (
    <div
      className={[styles.overlay, className].filter(Boolean).join(" ")}
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-modal-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !isPublishing) { event.stopPropagation(); onClose() }
        if (event.key !== 'Tab') return
        const controls = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), textarea:not(:disabled), a[href]') ?? [])
        const first = controls[0]
        const last = controls.at(-1)
        if (!first) { event.preventDefault(); return }
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
          event.preventDefault(); last?.focus()
        } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialogRef.current)) {
          event.preventDefault(); first.focus()
        }
      }}
    >
      <div
        className={styles.backdrop}
        onClick={isPublishing ? undefined : onClose}
        aria-hidden
      />

      <div className={styles.dialog} ref={dialogRef} tabIndex={-1}>
        {!isPublishing ? (
          <button
            type="button"
            onClick={onClose}
            className={styles.closeButton}
            aria-label="Fechar"
          >
            <X className={styles.icon} />
          </button>
        ) : null}

        <div className={styles.body}>
          {isSuccess ? (
            <>
              <div className={styles.successIcon}>
                <Check className={styles.iconLg} />
              </div>
              <h3 id="publish-modal-title" className={styles.title}>
                Versão v{nextVersionNumber ?? 1} publicada
              </h3>
              <p className={styles.subtitle}>
                {academyName} está pronta para conferir na experiência publicada deste protótipo.
              </p>
              <div className={styles.actions}>
                {onViewPublished ? <button type="button" className={styles.publishButton} onClick={onViewPublished}>Ver versão publicada</button> : null}
                <button type="button" className={styles.cancelButton} onClick={onClose}>Continuar editando</button>
              </div>
            </>
          ) : (
            <>
              <div
                className={
                  hasCustomHero
                    ? `${styles.heroIcon} ${styles.heroIconCustom}`
                    : styles.heroIcon
                }
              >
                {heroIcon ?? <Rocket className={styles.iconMd} />}
              </div>

              <h3 id="publish-modal-title" className={styles.title}>
                {isFirstPublish
                  ? "Publicar pela primeira vez"
                  : "Publicar nova versão"}
              </h3>
              <p className={styles.subtitle}>{academyName}</p>

              <div className={styles.stats}>
                <div className={styles.statCard}>
                  <div className={styles.statLabel}>
                    <Layers className={styles.icon} />
                    Seções configuradas
                  </div>
                  <div className={styles.statValue}>{componentCount}</div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statLabel}>
                    <HistoryIcon className={styles.icon} />
                    Versão
                  </div>
                  <div className={styles.statValue}>
                    v{nextVersionNumber ?? 1}
                  </div>
                </div>
              </div>

              {!isFirstPublish &&
              typeof changedSinceLastPublish === "number" &&
              changedSinceLastPublish > 0 ? (
                <div className={styles.changesBanner}>
                  <FileText
                    className={[styles.icon, styles.iconViolet].join(" ")}
                  />
                  <p className={styles.changesText}>
                    {changedSinceLastPublish}{" "}
                    {changedSinceLastPublish === 1
                      ? "alteração"
                      : "alterações"}{" "}
                    desde a última publicação
                  </p>
                </div>
              ) : null}

              <div className={styles.changelogBlock}>
                <label
                  htmlFor="publish-changelog"
                  className={styles.changelogLabel}
                >
                  O que mudou nesta versão?{" "}
                  <span className={styles.changelogOptional}>(opcional)</span>
                </label>
                {changeChips && changeChips.length > 0 ? (
                  <div
                    className={styles.chipRow}
                    role="group"
                    aria-label="Tipos de mudança"
                  >
                    {changeChips.map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        className={
                          chip.selected
                            ? `${styles.chip} ${styles.chipSelected}`
                            : styles.chip
                        }
                        aria-pressed={chip.selected}
                        disabled={isPublishing}
                        onClick={() => onChangeChipToggle?.(chip.id)}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                ) : null}
                <textarea
                  id="publish-changelog"
                  value={changelog}
                  onChange={(e) => onChangelogChange?.(e.target.value)}
                  placeholder="Ex: Atualizei o banner, adicionei nova seção de cursos..."
                  rows={4}
                  maxLength={280}
                  className={styles.textarea}
                  disabled={isPublishing}
                />
                <div className={styles.charCount}>{changelog.length}/280</div>
              </div>

              <div className={styles.review}>
                <p><strong>Público</strong><br />{audienceLabel ?? 'Conforme as configurações de acesso.'}</p>
                {reviewNotices.map((notice) => <p key={notice}>{notice}</p>)}
                {publishBlocked ? <p role="alert">Configure o público antes de publicar. Feche esta janela e abra Público no editor.</p> : null}
              </div>
              <div className={styles.warningBanner}>
                <AlertTriangle className={styles.iconAmber} />
                <p className={styles.warningText}>Publicação de demonstração, salva neste navegador. Você poderá conferir esta versão sem alterar o rascunho.</p>
              </div>

              {errorMessage ? <p role="alert" className={styles.warningText}>{errorMessage}</p> : null}
              <div className={styles.actions}>
                <button
                  type="button"
                  onClick={onPublish}
                  disabled={isPublishing || publishBlocked}
                  className={styles.publishButton}
                >
                  {isPublishing ? (
                    <>
                      <span className={styles.spinner} />
                      Publicando
                    </>
                  ) : (
                    <>
                      <Rocket className={styles.icon} />
                      Publicar agora
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isPublishing}
                  className={styles.cancelButton}
                >
                  Cancelar
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
