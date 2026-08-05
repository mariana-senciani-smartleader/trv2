import { useState, useEffect, useCallback, useMemo } from "react"
import { PublishModalView } from "./PublishModalView"
import type { PublishModalPhase } from "./PublishModalView.types"
import type { PageConfig } from "@/lib/studio/studio-types"
import {
  buildChangelogText,
  describePublishChanges,
  type PublishChangeKind,
} from "@/lib/studio/publish-changelog"
import { getPublishAudiencePreview } from "@/lib/studio/studio-access"

interface PublishModalProps {
  open: boolean
  onClose: () => void
  onPublish: (changelog?: string) => void
  academyName: string
  componentCount: number
  changedSinceLastPublish?: number
  nextVersionNumber?: number
  isFirstPublish?: boolean
  /** Config atual + última publicada · gera resumo e chips. */
  currentConfig?: PageConfig
  lastPublishedConfig?: PageConfig | null
}

export function PublishModal({
  open,
  onClose,
  onPublish,
  academyName,
  componentCount,
  changedSinceLastPublish,
  nextVersionNumber = 1,
  isFirstPublish = false,
  currentConfig,
  lastPublishedConfig = null,
}: PublishModalProps) {
  const [phase, setPhase] = useState<PublishModalPhase>("form")
  const [changelog, setChangelog] = useState("")
  const [selectedKinds, setSelectedKinds] = useState<PublishChangeKind[]>([])
  const [audiencePreview, setAudiencePreview] = useState(() =>
    getPublishAudiencePreview(),
  )

  const summary = useMemo(() => {
    if (!currentConfig) return null
    return describePublishChanges(currentConfig, lastPublishedConfig, {
      versionNumber: nextVersionNumber,
      isFirstPublish,
    })
  }, [currentConfig, lastPublishedConfig, nextVersionNumber, isFirstPublish])

  const reset = useCallback(() => {
    setPhase("form")
    setChangelog("")
    setSelectedKinds([])
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reseta / pré-preenche ao abrir·fechar o modal
    if (!open) {
      reset()
      return
    }
    setAudiencePreview(getPublishAudiencePreview())
    if (!summary) return
    const kinds = summary.chips.map((c) => c.id)
    setSelectedKinds(kinds)
    setChangelog(summary.defaultChangelog)
  }, [open, reset, summary])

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
    setPhase("publishing")
    const trimmed = changelog.trim()
    setTimeout(() => {
      setPhase("success")
      setTimeout(() => {
        onPublish(trimmed || undefined)
        onClose()
      }, 1300)
    }, 600)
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
      onClose={onClose}
      onPublish={handlePublish}
      academyName={academyName}
      componentCount={componentCount}
      changedSinceLastPublish={diffCount > 0 ? diffCount : undefined}
      nextVersionNumber={nextVersionNumber}
      isFirstPublish={isFirstPublish}
      changelog={changelog}
      onChangelogChange={setChangelog}
      changeChips={changeChips}
      onChangeChipToggle={handleChipToggle}
      audiencePreview={audiencePreview}
      heroIcon={
        <img src="/images/icon-logo.png" alt="" width={56} height={56} />
      }
    />
  )
}
