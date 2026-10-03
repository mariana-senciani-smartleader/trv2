import { useEffect, useMemo, useRef, useState } from "react"
import { UniversityCard as DSUniversityCard, Icon } from "@smartleader/ui"
import type { AcademyDraft } from "@/lib/studio/studio-types"
import { loadVersions } from "@/lib/studio/studio-persistence"
import { describePublishChanges } from "@/lib/studio/publish-changelog"
import { DEFAULT_UNIVERSITY_HERO_BACKGROUND } from "@/components/studio/studio-setup/UniversityIdentityPanel"
import styles from "./university-card.module.css"

interface UniversityCardProps {
  university: AcademyDraft
  hasContent: boolean
  metrics?: {
    academiesCount: number
    peopleCount: number
  }
  onEdit: () => void
  onPreview: () => void
  onChangeTemplate: () => void
  onViewHistory?: () => void
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "agora mesmo"
  if (mins < 60) return `há ${mins}min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `há ${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 30) return `há ${days}d`
  return `há ${Math.floor(days / 30)} meses`
}

/** Capa do card = hero da univ (custom ou padrão Smartleader). */
function universityCoverUrl(university: AcademyDraft): string {
  const custom = university.config.landing?.heroBackgroundImage
  if (typeof custom === "string" && custom.length > 0) return custom
  return DEFAULT_UNIVERSITY_HERO_BACKGROUND
}

/**
 * Card da universidade no hub.
 * "Editar página inicial" abre um popover leve (editor vs onboarding).
 * Capa = hero da universidade (sempre).
 */
export function UniversityCard({
  university,
  hasContent,
  metrics,
  onEdit,
  onPreview,
  onChangeTemplate,
  onViewHistory,
}: UniversityCardProps) {
  const coverUrl = universityCoverUrl(university)
  const [chooserOpen, setChooserOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  const unpublishedChanges = useMemo(() => {
    if (typeof window === "undefined") return undefined
    const versions = loadVersions(university.id)
    const baseline =
      versions.length > 0 ? versions[versions.length - 1].config : null
    const summary = describePublishChanges(university.config, baseline, {
      versionNumber: versions.length + 1,
      isFirstPublish: !baseline,
    })
    if (summary.changeCount <= 0) return undefined
    return {
      count: summary.changeCount,
      kindsLabel:
        summary.chips.length > 0
          ? summary.chips.map((chip) => chip.label).join(", ")
          : undefined,
    }
  }, [university])

  useEffect(() => {
    if (!chooserOpen) return
    function onDocClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setChooserOpen(false)
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setChooserOpen(false)
    }
    document.addEventListener("mousedown", onDocClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDocClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [chooserOpen])

  function chooseEditor() {
    setChooserOpen(false)
    onEdit()
  }

  function chooseOnboarding() {
    setChooserOpen(false)
    onChangeTemplate()
  }

  return (
    <div ref={wrapRef} className={styles.wrap}>
      <DSUniversityCard
        name={university.name}
        updatedAtLabel={timeAgo(university.updatedAt)}
        isPublished={university.status === "published"}
        coverUrl={coverUrl}
        hasContent={hasContent}
        metrics={metrics}
        onEdit={() => setChooserOpen((v) => !v)}
        onPreview={onPreview}
        onChangeTemplate={onChangeTemplate}
        onViewHistory={onViewHistory}
      />

      {unpublishedChanges && <p className={styles.changeSummary}>
        {unpublishedChanges.count} alterações não publicadas
        {unpublishedChanges.kindsLabel ? ` · ${unpublishedChanges.kindsLabel}` : ''}
      </p>}

      {chooserOpen ? (
        <div
          className={styles.popover}
          role="menu"
          aria-label="Como quer editar?"
        >
          <button
            type="button"
            role="menuitem"
            className={styles.popoverItem}
            onClick={chooseEditor}
          >
            <Icon name="edit-01" size={16} className={styles.popoverIcon} />
            <span className={styles.popoverLabel}>Pelo editor</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className={styles.popoverItem}
            onClick={chooseOnboarding}
          >
            <Icon name="stars-01" size={16} className={styles.popoverIcon} />
            <span className={styles.popoverLabel}>Pelo onboarding</span>
          </button>
        </div>
      ) : null}
    </div>
  )
}
