import type { ReactNode } from "react"

export type PublishModalPhase = "form" | "publishing" | "success"

export interface PublishChangeChip {
  id: string
  label: string
  selected: boolean
}

export interface PublishAudiencePerson {
  id: string
  label: string
  initials: string
  avatarUrl?: string
}

export interface PublishAudiencePreview {
  total: number
  people: PublishAudiencePerson[]
}

export interface PublishModalViewProps {
  open: boolean
  phase?: PublishModalPhase
  errorMessage?: string
  onClose: () => void
  onPublish: () => void
  academyName: string
  reviewNotices?: string[]
  audienceLabel?: string
  publishBlocked?: boolean
  onViewPublished?: () => void
  componentCount: number
  changedSinceLastPublish?: number
  nextVersionNumber?: number
  isFirstPublish?: boolean
  changelog?: string
  onChangelogChange?: (value: string) => void
  changeChips?: PublishChangeChip[]
  onChangeChipToggle?: (id: string) => void
  audiencePreview?: PublishAudiencePreview
  heroIcon?: ReactNode
  className?: string
}
