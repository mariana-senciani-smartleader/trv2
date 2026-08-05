import { useMemo } from "react"
import {
  Users,
  Megaphone,
  Layers,
  BookOpen,
  Star,
  Sparkles,
  Route,
  Bell,
  Search,
} from "lucide-react"
import {
  LANDING_SECTIONS,
  type LandingSectionIconName,
} from "@/lib/studio/landing-sections"
import { SectionsRailPanel } from "./SectionsRailPanel"

const ICON_MAP: Record<LandingSectionIconName, React.ElementType> = {
  Users,
  Megaphone,
  Layers,
  BookOpen,
  Star,
  Sparkles,
  Route,
  Bell,
  Search,
}

type LandingSectionsPanelProps = {
  sectionVisibility?: Record<string, boolean>
  sectionOrder?: string[]
  onVisibilityChange: (next: Record<string, boolean>) => void
  onSectionOrderChange: (next: string[]) => void
  reorderOnly?: boolean
  /** Sobrescreve o label de `category.<id>` com o título curado na landing. */
  categoryNames?: Record<string, string>
  onLocateSection?: (sectionId: string) => void
}

/**
 * Seções da universidade no rail do Studio.
 * Implementação local com tokens `--sl-*` (o DS usa `--studio-*` sem bridge no Nutshell).
 */
export function LandingSectionsPanel({
  categoryNames,
  sectionVisibility,
  sectionOrder,
  onVisibilityChange,
  onSectionOrderChange,
  reorderOnly = false,
  onLocateSection,
}: LandingSectionsPanelProps) {
  const sections = useMemo(() => {
    const base = LANDING_SECTIONS.map((section) => {
      let label = section.label
      if (categoryNames && section.id.startsWith("category.")) {
        const catId = section.id.slice("category.".length)
        const name = categoryNames[catId]
        if (name) label = name
      }
      return {
        id: section.id,
        label,
        description: section.description,
        icon: ICON_MAP[section.iconName],
        pinned: section.pinned,
      }
    })
    return base
  }, [categoryNames])

  return (
    <SectionsRailPanel
      sections={sections}
      sectionVisibility={sectionVisibility}
      sectionOrder={sectionOrder}
      onVisibilityChange={onVisibilityChange}
      onSectionOrderChange={onSectionOrderChange}
      reorderOnly={reorderOnly}
      onLocateSection={onLocateSection}
    />
  )
}
