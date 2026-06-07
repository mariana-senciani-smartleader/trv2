
import { UniversityCard as DSUniversityCard } from "@smartleader/ui"
import type { AcademyDraft } from "@/lib/studio/studio-types"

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

export function UniversityCard({
  university,
  hasContent,
  metrics,
  onEdit,
  onPreview,
  onChangeTemplate,
  onViewHistory,
}: UniversityCardProps) {
  const coverUrl = university.config.landing?.heroBackgroundImage

  return (
    <DSUniversityCard
      name={university.name}
      updatedAtLabel={timeAgo(university.updatedAt)}
      isPublished={university.status === "published"}
      coverUrl={typeof coverUrl === "string" ? coverUrl : undefined}
      hasContent={hasContent}
      metrics={metrics}
      onEdit={onEdit}
      onPreview={onPreview}
      onChangeTemplate={onChangeTemplate}
      onViewHistory={onViewHistory}
    />
  )
}
