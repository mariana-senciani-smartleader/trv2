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
  audiencePreview,
  heroIcon,
  className,
}: PublishModalViewProps) {
  if (!open) return null

  const isPublishing = phase === "publishing"
  const isSuccess = phase === "success"
  const hasCustomHero = Boolean(heroIcon)

  return (
    <div
      className={[styles.overlay, className].filter(Boolean).join(" ")}
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-modal-title"
    >
      <div
        className={styles.backdrop}
        onClick={isPublishing || isSuccess ? undefined : onClose}
        aria-hidden
      />

      <div className={styles.dialog}>
        {!isPublishing && !isSuccess ? (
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
                {isFirstPublish
                  ? "Universidade publicada!"
                  : "Nova versão publicada!"}
              </h3>
              <p className={styles.subtitle}>
                {isFirstPublish
                  ? "Agora você pode convidar pessoas para acessar."
                  : "As alterações já estão visíveis para todos os usuários."}
              </p>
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
                    Componentes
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
                  rows={8}
                  maxLength={280}
                  className={styles.textarea}
                  disabled={isPublishing}
                />
                <div className={styles.charCount}>{changelog.length}/280</div>
              </div>

              {isFirstPublish || audiencePreview ? (
                <div className={styles.warningBanner}>
                  {audiencePreview && audiencePreview.people.length > 0 ? (
                    <div className={styles.audienceAvatars} aria-hidden>
                      {audiencePreview.people.map((person, index) => (
                        <span
                          key={person.id}
                          className={styles.audienceAvatar}
                          style={{
                            zIndex: audiencePreview.people.length - index,
                          }}
                          title={person.label}
                        >
                          {person.avatarUrl ? (
                            <img
                              src={person.avatarUrl}
                              alt=""
                              className={styles.audienceAvatarImg}
                            />
                          ) : (
                            <span className={styles.audienceAvatarInitials}>
                              {person.initials}
                            </span>
                          )}
                        </span>
                      ))}
                      {audiencePreview.total >
                      audiencePreview.people.length ? (
                        <span
                          className={`${styles.audienceAvatar} ${styles.audienceAvatarMore}`}
                          style={{ zIndex: 0 }}
                        >
                          +
                          {audiencePreview.total -
                            audiencePreview.people.length}
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    <AlertTriangle className={styles.iconAmber} />
                  )}
                  <p className={styles.warningText}>
                    {audiencePreview
                      ? audiencePreview.total === 0
                        ? "Após publicar, a universidade ficará acessível para quem você convidar."
                        : audiencePreview.total === 1
                          ? "Após publicar, 1 pessoa terá acesso."
                          : `Após publicar, ${audiencePreview.total} pessoas terão acesso.`
                      : "Após publicar, a universidade ficará acessível para usuários convidados."}
                  </p>
                </div>
              ) : null}

              <div className={styles.actions}>
                <button
                  type="button"
                  onClick={onPublish}
                  disabled={isPublishing}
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
