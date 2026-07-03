
import { useState, useEffect, useCallback } from "react"
import { PublishModal as DSPublishModal, type PublishModalPhase } from "@smartleader/ui"

interface PublishModalProps {
  open: boolean
  onClose: () => void
  onPublish: (changelog?: string) => void
  academyName: string
  componentCount: number
  changedSinceLastPublish?: number
  nextVersionNumber?: number
  isFirstPublish?: boolean
}

export function PublishModal({
  open,
  onClose,
  onPublish,
  academyName,
  componentCount,
  changedSinceLastPublish,
  nextVersionNumber,
  isFirstPublish,
}: PublishModalProps) {
  const [phase, setPhase] = useState<PublishModalPhase>("form")
  const [changelog, setChangelog] = useState("")

  const reset = useCallback(() => {
    setPhase("form")
    setChangelog("")
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reseta o form quando o modal fecha; sincroniza state interno com a prop `open`
    if (!open) reset()
  }, [open, reset])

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

  return (
    <DSPublishModal
      open={open}
      phase={phase}
      onClose={onClose}
      onPublish={handlePublish}
      academyName={academyName}
      componentCount={componentCount}
      changedSinceLastPublish={changedSinceLastPublish}
      nextVersionNumber={nextVersionNumber}
      isFirstPublish={isFirstPublish}
      changelog={changelog}
      onChangelogChange={setChangelog}
    />
  )
}
