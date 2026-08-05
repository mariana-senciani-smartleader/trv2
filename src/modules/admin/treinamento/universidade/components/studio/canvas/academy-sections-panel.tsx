import { useMemo } from "react"
import {
  Sparkles,
  LayoutPanelLeft,
  Star,
  Play,
  BookOpen,
  Route,
  LayoutGrid,
  Heart,
} from "lucide-react"
import {
  ACADEMY_SECTIONS,
  type AcademySectionIconName,
} from "@/lib/studio/academy-sections"
import { SectionsRailPanel } from "./SectionsRailPanel"

const ICON_MAP: Record<AcademySectionIconName, React.ElementType> = {
  Sparkles,
  LayoutPanelLeft,
  Star,
  Play,
  BookOpen,
  Route,
  LayoutGrid,
  Heart,
}

interface AcademySectionsPanelProps {
  sectionVisibility?: Record<string, boolean>
  sectionOrder?: string[]
  onVisibilityChange: (next: Record<string, boolean>) => void
  onSectionOrderChange: (next: string[]) => void
  reorderOnly?: boolean
  onLocateSection?: (sectionId: string) => void
}

/**
 * Seções da página de academia no rail do Studio.
 * CSS Modules + tokens `--sl-*` (sem Tailwind).
 */
export function AcademySectionsPanel({
  sectionVisibility,
  sectionOrder,
  onVisibilityChange,
  onSectionOrderChange,
  reorderOnly = false,
  onLocateSection,
}: AcademySectionsPanelProps) {
  const sections = useMemo(
    () =>
      ACADEMY_SECTIONS.map((s) => ({
        id: s.id,
        label: s.label,
        description: s.description,
        icon: ICON_MAP[s.iconName],
        pinned: s.pinned,
      })),
    [],
  )

  return (
    <SectionsRailPanel
      sections={sections}
      sectionVisibility={sectionVisibility}
      sectionOrder={sectionOrder}
      onVisibilityChange={onVisibilityChange}
      onSectionOrderChange={onSectionOrderChange}
      reorderOnly={reorderOnly}
      onLocateSection={onLocateSection}
      introDesc="Reordene, oculte ou remova seções da academia. As ocultas ficam na galeria."
    />
  )
}
