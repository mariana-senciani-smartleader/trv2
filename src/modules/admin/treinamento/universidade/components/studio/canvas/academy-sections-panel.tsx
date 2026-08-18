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
  getAcademySectionCopy,
  type AcademySectionIconName,
} from "@/lib/studio/academy-sections"
import {
  isTextHidden,
  resolveCopy,
  setTextHidden,
} from "@/lib/studio/hidden-text"
import type { AcademyContentState } from "@/lib/studio/studio-types"
import { CategoryRowsRailNest } from "./CategoryRowsRailNest"
import { SectionCopyEditor } from "./SectionCopyEditor"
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
  attachedContentIds?: string[]
  categoryRowOrder?: string[]
  categoryRowVisibility?: Record<string, boolean>
  textOverrides?: Record<string, string>
  onCategoryRowOrderChange?: (next: string[]) => void
  onCategoryRowVisibilityChange?: (next: Record<string, boolean>) => void
  onTextOverridesChange?: (next: Record<string, string>) => void
  hiddenTextKeys?: string[]
  onHiddenTextKeysChange?: (next: string[]) => void
  tabs?: AcademyContentState["tabs"]
  onTabsChange?: (next: AcademyContentState["tabs"]) => void
  hero?: AcademyContentState["hero"]
  onHeroChange?: (next: AcademyContentState["hero"]) => void
  academyName?: string
  academyDescription?: string
  selectedId?: string | null
  onSelect?: (sectionId: string) => void
  onClearSelection?: () => void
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
  attachedContentIds = [],
  categoryRowOrder,
  categoryRowVisibility,
  textOverrides,
  onCategoryRowOrderChange,
  onCategoryRowVisibilityChange,
  onTextOverridesChange,
  hiddenTextKeys,
  onHiddenTextKeysChange,
  tabs,
  onTabsChange,
  hero,
  onHeroChange,
  academyName,
  academyDescription,
  selectedId = null,
  onSelect,
  onClearSelection,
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

  const selected = selectedId
    ? sections.find((s) => s.id === selectedId)
    : undefined
  const copy = selectedId ? getAcademySectionCopy(selectedId) : undefined

  const tabExtras =
    selectedId === "tabs"
      ? [
          {
            key: "tabs.conteudo",
            label: "Aba Todos",
            value: tabs?.conteudoLabel ?? "Todos",
            hidden: isTextHidden(hiddenTextKeys, "tabs.conteudo"),
            onChange: (value: string) =>
              onTabsChange?.({ ...tabs, conteudoLabel: value }),
            onHiddenChange: (hidden: boolean) =>
              onHiddenTextKeysChange?.(
                setTextHidden(hiddenTextKeys, "tabs.conteudo", hidden),
              ),
          },
          {
            key: "tabs.conteudos",
            label: "Aba Conteúdos",
            value: tabs?.conteudosLabel ?? "Conteúdos",
            hidden: isTextHidden(hiddenTextKeys, "tabs.conteudos"),
            onChange: (value: string) =>
              onTabsChange?.({ ...tabs, conteudosLabel: value }),
            onHiddenChange: (hidden: boolean) =>
              onHiddenTextKeysChange?.(
                setTextHidden(hiddenTextKeys, "tabs.conteudos", hidden),
              ),
          },
          {
            key: "tabs.trilhas",
            label: "Aba Trilhas",
            value: tabs?.trilhasLabel ?? "Trilhas",
            hidden: isTextHidden(hiddenTextKeys, "tabs.trilhas"),
            onChange: (value: string) =>
              onTabsChange?.({ ...tabs, trilhasLabel: value }),
            onHiddenChange: (hidden: boolean) =>
              onHiddenTextKeysChange?.(
                setTextHidden(hiddenTextKeys, "tabs.trilhas", hidden),
              ),
          },
          {
            key: "tabs.favoritos",
            label: "Aba Meus Favoritos",
            value: tabs?.favoritosLabel ?? "Meus Favoritos",
            hidden: isTextHidden(hiddenTextKeys, "tabs.favoritos"),
            onChange: (value: string) =>
              onTabsChange?.({ ...tabs, favoritosLabel: value }),
            onHiddenChange: (hidden: boolean) =>
              onHiddenTextKeysChange?.(
                setTextHidden(hiddenTextKeys, "tabs.favoritos", hidden),
              ),
          },
        ]
      : undefined

  const categoryRowsExtra =
    selectedId === "category-rows" && onCategoryRowOrderChange ? (
      <CategoryRowsRailNest
        attachedContentIds={attachedContentIds}
        categoryRowOrder={categoryRowOrder}
        categoryRowVisibility={categoryRowVisibility}
        textOverrides={textOverrides}
        onCategoryRowOrderChange={onCategoryRowOrderChange}
        onCategoryRowVisibilityChange={onCategoryRowVisibilityChange}
        onLocateSection={onLocateSection}
      />
    ) : null

  const isBanner = selectedId === "hero"
  const bannerTitle = hero?.title ?? academyName ?? ""
  const bannerSubtitle = hero?.description ?? academyDescription ?? ""
  const bannerExtras = isBanner
    ? [
        {
          key: "hero.primaryButtonText",
          label: "Botão principal",
          value: hero?.primaryButtonText ?? "Play Right now",
          hidden: hero?.showPrimaryButton === false,
          onChange: (value: string) =>
            onHeroChange?.({ ...hero, primaryButtonText: value }),
          onHiddenChange: (hidden: boolean) =>
            onHeroChange?.({ ...hero, showPrimaryButton: !hidden }),
        },
        {
          key: "hero.secondaryButtonText",
          label: "Botão secundário",
          value: hero?.secondaryButtonText ?? "More info",
          hidden: hero?.showSecondaryButton === false,
          onChange: (value: string) =>
            onHeroChange?.({ ...hero, secondaryButtonText: value }),
          onHiddenChange: (hidden: boolean) =>
            onHeroChange?.({ ...hero, showSecondaryButton: !hidden }),
        },
      ]
    : undefined

  const copyEditor =
    selected && copy && selectedId !== "tabs" ? (
      <SectionCopyEditor
        sectionLabel={selected.label}
        hint={
          isBanner
            ? "Título e descrição do banner desta academia. Ocultar tira o campo da prévia."
            : selectedId === "category-rows"
              ? "Título geral das linhas. As categorias geradas aparecem abaixo."
              : "Edite o título e o subtítulo mocados deste bloco. Ocultar remove o campo da prévia."
        }
        title={
          isBanner
            ? bannerTitle
            : resolveCopy(textOverrides, copy.titleKey, copy.defaultTitle)
        }
        subtitle={
          isBanner
            ? bannerSubtitle
            : resolveCopy(textOverrides, copy.subtitleKey, copy.defaultSubtitle)
        }
        titleLabel={isBanner ? "Título do banner" : "Título"}
        subtitleLabel={isBanner ? "Descrição" : "Subtítulo"}
        extras={bannerExtras}
        titleHidden={isTextHidden(hiddenTextKeys, copy.titleKey)}
        subtitleHidden={isTextHidden(hiddenTextKeys, copy.subtitleKey)}
        onTitleChange={(value) => {
          if (isBanner) {
            onHeroChange?.({ ...hero, title: value })
            return
          }
          const next = { ...(textOverrides ?? {}) }
          if (!value.trim()) delete next[copy.titleKey]
          else next[copy.titleKey] = value
          onTextOverridesChange?.(next)
        }}
        onSubtitleChange={(value) => {
          if (isBanner) {
            onHeroChange?.({ ...hero, description: value })
            return
          }
          const next = { ...(textOverrides ?? {}) }
          if (!value.trim()) delete next[copy.subtitleKey]
          else next[copy.subtitleKey] = value
          onTextOverridesChange?.(next)
        }}
        onTitleHiddenChange={(hidden) =>
          onHiddenTextKeysChange?.(
            setTextHidden(hiddenTextKeys, copy.titleKey, hidden),
          )
        }
        onSubtitleHiddenChange={(hidden) =>
          onHiddenTextKeysChange?.(
            setTextHidden(hiddenTextKeys, copy.subtitleKey, hidden),
          )
        }
      />
    ) : selected && selectedId === "tabs" ? (
      <SectionCopyEditor
        sectionLabel={selected.label}
        hint="Renomeie ou oculte cada aba. Ocultar esconde o rótulo na barra."
        title=""
        subtitle=""
        titleHidden={false}
        subtitleHidden={false}
        showTitleFields={false}
        extras={tabExtras}
        onTitleChange={() => undefined}
        onSubtitleChange={() => undefined}
        onTitleHiddenChange={() => undefined}
        onSubtitleHiddenChange={() => undefined}
      />
    ) : selected ? (
      <SectionCopyEditor
        sectionLabel={selected.label}
        hint="Este bloco não tem título/subtítulo editáveis aqui."
        title=""
        subtitle=""
        titleHidden={false}
        subtitleHidden={false}
        showTitleFields={false}
        onTitleChange={() => undefined}
        onSubtitleChange={() => undefined}
        onTitleHiddenChange={() => undefined}
        onSubtitleHiddenChange={() => undefined}
      />
    ) : null

  const selectionPanel =
    copyEditor || categoryRowsExtra ? (
      <>
        {copyEditor}
        {categoryRowsExtra}
      </>
    ) : null

  return (
    <SectionsRailPanel
      sections={sections}
      sectionVisibility={sectionVisibility}
      sectionOrder={sectionOrder}
      onVisibilityChange={onVisibilityChange}
      onSectionOrderChange={onSectionOrderChange}
      reorderOnly={reorderOnly}
      onLocateSection={onLocateSection}
      selectedId={selectedId}
      onSelect={onSelect}
      onClearSelection={onClearSelection}
      selectionPanel={selectionPanel}
      introDesc="Clique no nome para ir até o bloco. Editar abre o editor deste componente."
      renderItemExtra={(section) =>
        section.id === "category-rows" && onCategoryRowOrderChange ? (
          <CategoryRowsRailNest
            attachedContentIds={attachedContentIds}
            categoryRowOrder={categoryRowOrder}
            categoryRowVisibility={categoryRowVisibility}
            textOverrides={textOverrides}
            onCategoryRowOrderChange={onCategoryRowOrderChange}
            onCategoryRowVisibilityChange={onCategoryRowVisibilityChange}
            onLocateSection={onLocateSection}
          />
        ) : null
      }
    />
  )
}
