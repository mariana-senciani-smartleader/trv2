import { useState, useMemo } from "react"
import { PublishModalView } from "./PublishModalView"
import type { PublishModalPhase } from "./PublishModalView.types"
import type { AcademyAudience, PageConfig } from "@/lib/studio/studio-types"
import { getPublishReview } from '@/lib/studio/publish-review'
import { UNIVERSITY_ID } from '@/lib/studio/studio-persistence'
import {
  buildChangelogText,
  describePublishChanges,
  type PublishChangeKind,
} from "@/lib/studio/publish-changelog"

interface PublishModalProps {
  open: boolean
  onClose: () => void
  onPublish: (changelog?: string) => boolean | void
  academyName: string
  pageId: string
  audience?: AcademyAudience
  onViewPublished: () => void
  componentCount: number
  changedSinceLastPublish?: number
  nextVersionNumber?: number
  isFirstPublish?: boolean
  /** Config atual + última publicada · gera resumo e chips. */
  currentConfig?: PageConfig
  lastPublishedConfig?: PageConfig | null
}

export function PublishModal(props: PublishModalProps) {
  return props.open ? <PublishSession {...props} /> : null
}

function PublishSession({
  open,
  onClose,
  onPublish,
  academyName,
  pageId,
  audience,
  onViewPublished,
  componentCount,
  changedSinceLastPublish,
  nextVersionNumber = 1,
  isFirstPublish = false,
  currentConfig,
  lastPublishedConfig = null,
}: PublishModalProps) {
  const [phase, setPhase] = useState<PublishModalPhase>("form")
  const [errorMessage, setErrorMessage] = useState<string>()
  const [versionNumber] = useState(nextVersionNumber)
  const review = currentConfig ? getPublishReview(currentConfig, pageId === UNIVERSITY_ID, audience) : null

  const summary = useMemo(() => {
    if (!currentConfig) return null
    return describePublishChanges(currentConfig, lastPublishedConfig, {
      versionNumber: nextVersionNumber,
      isFirstPublish,
    })
  }, [currentConfig, lastPublishedConfig, nextVersionNumber, isFirstPublish])

  const [changelog, setChangelog] = useState(summary?.defaultChangelog ?? "")
  const [selectedKinds, setSelectedKinds] = useState<PublishChangeKind[]>(summary?.chips.map((chip) => chip.id) ?? [])

  function handleChipToggle(id: string) {
    if (!summary) return
    const kind = id as PublishChangeKind
    const next = selectedKinds.includes(kind)
      ? selectedKinds.filter((k) => k !== kind)
      : [...selectedKinds, kind]
    setSelectedKinds(next)
    setChangelog(
      buildChangelogText(
        nextVersionNumber,
        summary.linesByKind,
        next,
        isFirstPublish,
      ),
    )
  }

  function handlePublish() {
    if (review?.blocked) return
    setPhase("publishing")
    setErrorMessage(undefined)
    const trimmed = changelog.trim()
    try {
      const saved = onPublish(trimmed || undefined)
      if (saved === false) {
        setErrorMessage("Não foi possível salvar a versão. Confira se o público foi configurado e se há espaço disponível no navegador.")
        setPhase("form")
        return
      }
      setPhase('success')
    } catch {
      setErrorMessage("Não foi possível salvar a versão. Suas alterações continuam no editor. Tente novamente.")
      setPhase("form")
    }
  }

  const changeChips = summary?.chips.map((chip) => ({
    id: chip.id,
    label: chip.label,
    selected: selectedKinds.includes(chip.id),
  }))

  const diffCount = changedSinceLastPublish ?? summary?.changeCount ?? 0

  return (
    <PublishModalView
      open={open}
      phase={phase}
      errorMessage={errorMessage}
      onClose={onClose}
      onPublish={handlePublish}
      academyName={academyName}
      componentCount={review?.sectionCount ?? componentCount}
      reviewNotices={review?.notices}
      audienceLabel={review?.audienceLabel}
      publishBlocked={review?.blocked}
      onViewPublished={onViewPublished}
      changedSinceLastPublish={diffCount > 0 ? diffCount : undefined}
      nextVersionNumber={versionNumber}
      isFirstPublish={isFirstPublish}
      changelog={changelog}
      onChangelogChange={setChangelog}
      changeChips={changeChips}
      onChangeChipToggle={handleChipToggle}
      heroIcon={
        <img src="/images/icon-logo.png" alt="" width={56} height={56} />
      }
    />
  )
}
