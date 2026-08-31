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
import type { Academy } from "@/lib/academy-data"
import {
  LANDING_SECTIONS,
  getLandingSectionCopy,
  type LandingSectionIconName,
} from "@/lib/studio/landing-sections"
import {
  academiesFromShowcaseIds,
  buildLandingOrderedMap,
  showcaseIdsFromAcademies,
  contentsFromIds,
  contentsNotIn,
  gridTrailsFromIds,
  trailsFromIds,
  trailsNotIn,
} from "@/lib/studio/landing-ordered-map"
import {
  isTextHidden,
  resolveCopy,
  setTextHidden,
} from "@/lib/studio/hidden-text"
import { LinkedAcademiesEditor } from "./LinkedAcademiesEditor"
import { LinkedItemsEditor } from "./LinkedItemsEditor"
import { SectionCopyEditor } from "./SectionCopyEditor"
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

const PROMO_EXTRA_DEFAULTS: { key: string; label: string; fallback: string }[] = [
  { key: "promo.eyebrow", label: "Selo", fallback: "Universidade Corporativa" },
  { key: "promo.h3", label: "Headline", fallback: "Aprenda onde e\nquando quiser" },
  {
    key: "promo.feature1.title",
    label: "Benefício 1 · título",
    fallback: "Trilhas e conteúdos integrados",
  },
  {
    key: "promo.feature1.desc",
    label: "Benefício 1 · descrição",
    fallback:
      "Combinamos cursos, vídeos e práticas em jornadas estruturadas do básico ao avançado para toda a organização.",
  },
  {
    key: "promo.feature2.title",
    label: "Benefício 2 · título",
    fallback: "Segurança e privacidade",
  },
  {
    key: "promo.feature2.desc",
    label: "Benefício 2 · descrição",
    fallback:
      "Dados protegidos com criptografia de ponta e controles de acesso por consentimento explícito dos colaboradores.",
  },
]

type LandingSectionsPanelProps = {
  sectionVisibility?: Record<string, boolean>
  sectionOrder?: string[]
  onVisibilityChange: (next: Record<string, boolean>) => void
  onSectionOrderChange: (next: string[]) => void
  reorderOnly?: boolean
  categoryNames?: Record<string, string>
  categoryDescs?: Record<string, string>
  onCategoryNamesChange?: (next: Record<string, string>) => void
  onCategoryDescsChange?: (next: Record<string, string>) => void
  textOverrides?: Record<string, string>
  onTextOverridesChange?: (next: Record<string, string>) => void
  hiddenTextKeys?: string[]
  onHiddenTextKeysChange?: (next: string[]) => void
  orderedMap?: Record<string, string[]>
  onOrderedMapChange?: (next: Record<string, string[]>) => void
  heroTitle?: string
  heroSubtitle?: string
  onHeroTitleChange?: (next: string) => void
  onHeroSubtitleChange?: (next: string) => void
  showcaseAcademyIds?: string[]
  onShowcaseAcademyIdsChange?: (next: string[]) => void
  featuredTrailIds?: string[]
  onFeaturedTrailIdsChange?: (next: string[]) => void
  gridTrailIds?: string[]
  onGridTrailIdsChange?: (next: string[]) => void
  featuredContentIds?: string[]
  onFeaturedContentIdsChange?: (next: string[]) => void
  onEditAcademy?: (academy: Academy) => void
  onLocateSection?: (sectionId: string) => void
  selectedId?: string | null
  onSelect?: (sectionId: string) => void
  onClearSelection?: () => void
}

/**
 * Seções da universidade no rail do Studio.
 * Implementação local com tokens `--sl-*` (o DS usa `--studio-*` sem bridge no Nutshell).
 */
export function LandingSectionsPanel({
  categoryNames,
  categoryDescs,
  onCategoryNamesChange,
  onCategoryDescsChange,
  textOverrides,
  onTextOverridesChange,
  hiddenTextKeys,
  onHiddenTextKeysChange,
  orderedMap,
  onOrderedMapChange,
  heroTitle,
  heroSubtitle,
  onHeroTitleChange,
  onHeroSubtitleChange,
  showcaseAcademyIds,
  onShowcaseAcademyIdsChange,
  featuredTrailIds,
  onFeaturedTrailIdsChange,
  gridTrailIds,
  onGridTrailIdsChange,
  featuredContentIds,
  onFeaturedContentIdsChange,
  onEditAcademy,
  sectionVisibility,
  sectionOrder,
  onVisibilityChange,
  onSectionOrderChange,
  reorderOnly = false,
  onLocateSection,
  selectedId = null,
  onSelect,
  onClearSelection,
}: LandingSectionsPanelProps) {
  const sections = useMemo(() => {
    const base = LANDING_SECTIONS.map((section) => {
      let label = section.label
      if (section.id.startsWith("category.")) {
        const catId = section.id.slice("category.".length)
        const name = categoryNames?.[catId]
        if (name) label = name
        else {
          const fields = getLandingSectionCopy(section.id)
          if (fields) label = fields.defaultTitle
        }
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

  const selected = selectedId
    ? sections.find((s) => s.id === selectedId)
    : undefined
  const copy = selectedId ? getLandingSectionCopy(selectedId) : undefined
  const resolvedOrderedMap = useMemo(
    () => buildLandingOrderedMap(orderedMap),
    [orderedMap],
  )
  const linkedAcademies =
    copy?.categoryId ? (resolvedOrderedMap[copy.categoryId] ?? []) : []
  const showcaseAcademies = useMemo(
    () => academiesFromShowcaseIds(showcaseAcademyIds),
    [showcaseAcademyIds],
  )
  const featuredTrails = useMemo(
    () => trailsFromIds(featuredTrailIds),
    [featuredTrailIds],
  )
  const gridTrails = useMemo(() => gridTrailsFromIds(gridTrailIds), [gridTrailIds])
  const featuredContents = useMemo(
    () => contentsFromIds(featuredContentIds),
    [featuredContentIds],
  )

  function persistOverride(key: string, value: string) {
    const next = { ...(textOverrides ?? {}) }
    if (!value.trim()) delete next[key]
    else next[key] = value
    onTextOverridesChange?.(next)
  }

  function persistRow(categoryId: string, nextRow: Academy[]) {
    onOrderedMapChange?.({
      ...(orderedMap ?? {}),
      [categoryId]: nextRow.map((academy) => academy.id),
    })
  }

  const promoExtras =
    selectedId === "uc-promo"
      ? PROMO_EXTRA_DEFAULTS.map((field) => ({
          key: field.key,
          label: field.label,
          value: resolveCopy(textOverrides, field.key, field.fallback),
          hidden: isTextHidden(hiddenTextKeys, field.key),
          onChange: (value: string) => persistOverride(field.key, value),
          onHiddenChange: (hidden: boolean) =>
            onHiddenTextKeysChange?.(
              setTextHidden(hiddenTextKeys, field.key, hidden),
            ),
        }))
      : undefined

  const linkedChildren = (() => {
    if (copy?.categoryId && onOrderedMapChange) {
      return (
        <LinkedAcademiesEditor
          academiesInRow={linkedAcademies}
          onRemove={(academy) => {
            const categoryId = copy.categoryId
            if (!categoryId) return
            persistRow(
              categoryId,
              linkedAcademies.filter((item) => item.id !== academy.id),
            )
          }}
          onAdd={(academy) => {
            const categoryId = copy.categoryId
            if (!categoryId) return
            persistRow(categoryId, [...linkedAcademies, academy])
          }}
          onEdit={(academy) => onEditAcademy?.(academy)}
        />
      )
    }
    if (selectedId === "academy-showcase" && onShowcaseAcademyIdsChange) {
      return (
        <LinkedAcademiesEditor
          academiesInRow={showcaseAcademies}
          onRemove={(academy) =>
            onShowcaseAcademyIdsChange(
              showcaseIdsFromAcademies(
                showcaseAcademies.filter((item) => item.id !== academy.id),
              ),
            )
          }
          onAdd={(academy) =>
            onShowcaseAcademyIdsChange(
              showcaseIdsFromAcademies([...showcaseAcademies, academy]),
            )
          }
          onEdit={(academy) => onEditAcademy?.(academy)}
        />
      )
    }
    /* Carrossel e grid são blocos distintos com chaves distintas
       (`featuredTrailIds` / `gridTrailIds`). Compartilhar a chave fazia editar
       um alterar o outro. */
    if (selectedId === "featured-trail" && onFeaturedTrailIdsChange) {
      const currentIds = featuredTrails.map((trail) => trail.id)
      const available = trailsNotIn(currentIds)
      return (
        <LinkedItemsEditor
          label="Trilhas no carrossel"
          emptyLabel="Nenhuma trilha neste bloco."
          addLabel="Adicionar trilha"
          searchPlaceholder="Buscar trilha..."
          items={featuredTrails.map((trail) => ({
            id: trail.id,
            name: trail.title,
            thumbnail: trail.thumbnail,
          }))}
          available={available.map((trail) => ({
            id: trail.id,
            name: trail.title,
            thumbnail: trail.thumbnail,
          }))}
          minItems={1}
          onAdd={(id) => onFeaturedTrailIdsChange([...currentIds, id])}
          onRemove={(id) =>
            onFeaturedTrailIdsChange(currentIds.filter((item) => item !== id))
          }
        />
      )
    }
    if (selectedId === "learning-trails" && onGridTrailIdsChange) {
      const currentIds = gridTrails.map((trail) => trail.id)
      const available = trailsNotIn(currentIds)
      return (
        <LinkedItemsEditor
          label="Trilhas no grid"
          emptyLabel="Nenhuma trilha neste bloco."
          addLabel="Adicionar trilha"
          searchPlaceholder="Buscar trilha..."
          items={gridTrails.map((trail) => ({
            id: trail.id,
            name: trail.title,
            thumbnail: trail.thumbnail,
          }))}
          available={available.map((trail) => ({
            id: trail.id,
            name: trail.title,
            thumbnail: trail.thumbnail,
          }))}
          minItems={1}
          onAdd={(id) => onGridTrailIdsChange([...currentIds, id])}
          onRemove={(id) =>
            onGridTrailIdsChange(currentIds.filter((item) => item !== id))
          }
        />
      )
    }
    if (selectedId === "academy-destaques" && onFeaturedContentIdsChange) {
      const currentIds = featuredContents.map((item) => item.id)
      const available = contentsNotIn(currentIds)
      return (
        <LinkedItemsEditor
          label="Conteúdos vinculados"
          emptyLabel="Nenhum conteúdo neste bloco."
          addLabel="Adicionar conteúdo"
          searchPlaceholder="Buscar conteúdo..."
          items={featuredContents.map((item) => ({
            id: item.id,
            name: item.title,
            thumbnail: item.thumbnail,
          }))}
          available={available.map((item) => ({
            id: item.id,
            name: item.title,
            thumbnail: item.thumbnail,
          }))}
          onAdd={(id) => onFeaturedContentIdsChange([...currentIds, id])}
          onRemove={(id) =>
            onFeaturedContentIdsChange(currentIds.filter((item) => item !== id))
          }
        />
      )
    }
    return null
  })()

  const isHero = selectedId === "hero"
  const resolvedTitle = isHero
    ? (heroTitle ?? copy?.defaultTitle ?? "")
    : copy?.categoryId
      ? (categoryNames?.[copy.categoryId] ?? copy.defaultTitle)
      : copy
        ? resolveCopy(textOverrides, copy.titleKey, copy.defaultTitle)
        : ""
  const resolvedSubtitle = isHero
    ? (heroSubtitle ?? copy?.defaultSubtitle ?? "")
    : copy?.categoryId
      ? (categoryDescs?.[copy.categoryId] ?? copy.defaultSubtitle)
      : copy
        ? resolveCopy(textOverrides, copy.subtitleKey, copy.defaultSubtitle)
        : ""

  const hint = isHero
    ? "Título e subtítulo do banner da universidade. Ocultar tira o campo da prévia."
    : selectedId === "uc-promo"
      ? "Título, descrição e os dois benefícios do banner promocional."
      : selectedId === "academy-showcase"
        ? "Duas linhas do título e as academias do carrossel."
        : selectedId === "featured-trail" || selectedId === "learning-trails"
          ? "Textos do bloco e as trilhas que aparecem na prévia."
          : selectedId === "academy-destaques"
            ? "Título, subtítulo e os conteúdos da fileira."
          : copy?.categoryId
            ? "Os textos mocados da prévia saem daqui. Ocultar tira o campo da página, sem apagar o bloco."
            : "Edite o título e o subtítulo mocados deste bloco. Ocultar remove o campo da prévia."

  const selectionPanel =
    selected && copy ? (
      <SectionCopyEditor
        sectionLabel={
          copy.categoryId
            ? (categoryNames?.[copy.categoryId] ?? copy.defaultTitle)
            : selected.label
        }
        hint={hint}
        title={resolvedTitle}
        subtitle={resolvedSubtitle}
        titleHidden={isTextHidden(hiddenTextKeys, copy.titleKey)}
        subtitleHidden={isTextHidden(hiddenTextKeys, copy.subtitleKey)}
        extras={promoExtras}
        titleLabel={
          copy.titleLabel ?? (isHero ? "Título do banner" : "Título")
        }
        subtitleLabel={
          copy.subtitleLabel ?? (isHero ? "Subtítulo do banner" : "Subtítulo")
        }
        onTitleChange={(value) => {
          if (isHero) {
            onHeroTitleChange?.(value)
            return
          }
          if (copy.categoryId && onCategoryNamesChange) {
            onCategoryNamesChange({
              ...(categoryNames ?? {}),
              [copy.categoryId]: value,
            })
            return
          }
          persistOverride(copy.titleKey, value)
        }}
        onSubtitleChange={(value) => {
          if (isHero) {
            onHeroSubtitleChange?.(value)
            return
          }
          if (copy.categoryId && onCategoryDescsChange) {
            onCategoryDescsChange({
              ...(categoryDescs ?? {}),
              [copy.categoryId]: value,
            })
            return
          }
          persistOverride(copy.subtitleKey, value)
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
      >
        {linkedChildren}
      </SectionCopyEditor>
    ) : selected ? (
      <SectionCopyEditor
        sectionLabel={selected.label}
        hint="Este bloco não tem título/subtítulo editáveis neste painel."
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
    ) : selectedId ? (
      <SectionCopyEditor
        sectionLabel={selectedId}
        hint="Editor deste bloco."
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
    />
  )
}
