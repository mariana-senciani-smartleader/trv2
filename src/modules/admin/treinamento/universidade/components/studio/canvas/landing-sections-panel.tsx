import { useMemo } from "react"
import { useStudioDataVersion } from '@/lib/studio/studio-events'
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
import { LandingItemEditor } from "./LandingItemEditor"
import { InspectorSection } from './InspectorSection'
import { DEFAULT_HERO_STATS, getLandingItemFields } from "@/lib/studio/landing-item-fields"
import type { UniversityLandingState } from "@/lib/studio/studio-types"
import { resolveShowcaseSource } from "@/lib/studio/showcase-data"
import itemStyles from "./SectionCopyEditor.module.css"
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
  navigationOnly?: boolean
  heroSettings?: Pick<UniversityLandingState, 'heroStats' | 'heroBackgroundImage' | 'customLogoUrl'>
  onHeroSettingsChange?: (next: Partial<UniversityLandingState>) => void
  sectionVisibility?: Record<string, boolean>
  sectionOrder?: string[]
  onVisibilityChange: (next: Record<string, boolean>) => void
  onSectionOrderChange: (next: string[]) => void
  reorderOnly?: boolean
  categoryNames?: Record<string, string>
  categoryDescs?: Record<string, string>
  onCategoryNamesChange?: (next: Record<string, string>) => void
  onCategoryDescsChange?: (next: Record<string, string>) => void
  contentImageOverrides?: Record<string, string>
  onContentImageOverridesChange?: (next: Record<string, string>) => void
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
  navigationOnly,
  heroSettings,
  onHeroSettingsChange,
  categoryNames,
  categoryDescs,
  onCategoryNamesChange,
  onCategoryDescsChange,
  textOverrides,
  contentImageOverrides,
  onContentImageOverridesChange,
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
  selectedId: selection = null,
  onSelect,
  onClearSelection,
}: LandingSectionsPanelProps) {
  const [selectedId = null, itemId] = selection?.split("::") ?? []
  const heroStats = heroSettings?.heroStats ?? DEFAULT_HERO_STATS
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
  useStudioDataVersion()
  const resolvedOrderedMap = buildLandingOrderedMap(orderedMap)
  const linkedAcademies =
    copy?.categoryId ? (resolvedOrderedMap[copy.categoryId] ?? []) : []
  const showcaseAcademies = academiesFromShowcaseIds(showcaseAcademyIds)
  const featuredTrails = trailsFromIds(featuredTrailIds)
  const gridTrails = gridTrailsFromIds(gridTrailIds)
  const featuredContents = contentsFromIds(featuredContentIds)

  /**
   * Campo vazio apaga o override, não grava string vazia · sem isso o texto
   * padrão da seção fica inalcançável depois da primeira edição.
   */
  function persistOverride(key: string, value: string) {
    const next = { ...(textOverrides ?? {}) }
    if (value.trim()) next[key] = value
    else delete next[key]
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
          multiline: field.key.endsWith('.desc') || field.key === 'promo.h3',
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
          onReorder={(next) => { if (copy.categoryId) persistRow(copy.categoryId, next) }}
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
          onEdit={(academy) => onSelect?.(`${selectedId}::${academy.id}`)}
        />
      )
    }
    if (selectedId === "academy-showcase" && onShowcaseAcademyIdsChange) {
      return (
        <LinkedAcademiesEditor
          academiesInRow={showcaseAcademies}
          onReorder={(next) => onShowcaseAcademyIdsChange(showcaseIdsFromAcademies(next))}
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
          onEdit={(academy) => onSelect?.(`${selectedId}::${showcaseIdsFromAcademies([academy])[0]}`)}
          minItems={1}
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
          onEdit={(id) => onSelect?.(`${selectedId}::${id}`)}
          onReorder={onFeaturedTrailIdsChange}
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
          onEdit={(id) => onSelect?.(`${selectedId}::${id}`)}
          onReorder={onGridTrailIdsChange}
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
          onEdit={(id) => onSelect?.(`${selectedId}::${id}`)}
          onReorder={onFeaturedContentIdsChange}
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

  /**
   * O hero guarda o texto direto em `landing.heroTitle`; as linhas por categoria
   * em `categoryNames`/`categoryDescs`; o resto em `textOverrides`. Restaurar
   * significa voltar ao padrão em cada um desses lugares.
   */
  function copyResetters(field: "title" | "subtitle") {
    if (!copy) return undefined
    const isTitle = field === "title"
    const fallback = isTitle ? copy.defaultTitle : copy.defaultSubtitle
    if (isHero) {
      const current = isTitle ? heroTitle : heroSubtitle
      if (current === undefined || current === fallback) return undefined
      const apply = isTitle ? onHeroTitleChange : onHeroSubtitleChange
      return apply ? () => apply(fallback) : undefined
    }
    if (copy.categoryId) {
      const map = isTitle ? categoryNames : categoryDescs
      const apply = isTitle ? onCategoryNamesChange : onCategoryDescsChange
      const categoryId = copy.categoryId
      if (!apply || map?.[categoryId] === undefined) return undefined
      return () => {
        const next = { ...(map ?? {}) }
        delete next[categoryId]
        apply(next)
      }
    }
    const key = isTitle ? copy.titleKey : copy.subtitleKey
    if (textOverrides?.[key] === undefined) return undefined
    return () => persistOverride(key, "")
  }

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
            ? "Edite os textos da seção e a apresentação de cada academia."
            : "Edite os textos deste bloco e escolha quais aparecem na página."

  const selectableItems = selectedId === 'academy-showcase'
    ? showcaseAcademies.map((item) => ({id: showcaseIdsFromAcademies([item])[0], name: item.name}))
    : selectedId === 'featured-trail' ? featuredTrails.map((item) => ({id: item.id, name: item.title}))
    : selectedId === 'learning-trails' ? gridTrails.map((item) => ({id: item.id, name: item.title}))
    : selectedId === 'academy-destaques' ? featuredContents.map((item) => ({id: item.id, name: item.title}))
    : linkedAcademies.map((item) => ({id: item.id, name: item.name}))

  const selectionPanel =
    selected && itemId && selectableItems.some((item) => item.id === itemId) ? (
      <div className={itemStyles.root}>
        <div className={itemStyles.itemNavigation}>
          <button type="button" className={itemStyles.itemAction} onClick={() => onSelect?.(selected.id)}>← Voltar ao bloco</button>
        </div>
        <InspectorSection title="Item" hint="As alterações aparecem nesta página. Quantidade de conteúdos, duração, inscritos e progresso vêm do catálogo e da atividade dos alunos.">
          <div className={itemStyles.propertyRow}>
            <label className={itemStyles.fieldLabel} htmlFor="selected-landing-item">Em edição</label>
            <select className={itemStyles.control} id="selected-landing-item" name="selected-landing-item" value={itemId} onChange={(event) => onSelect?.(`${selected.id}::${event.target.value}`)}>{selectableItems.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          </div>
        </InspectorSection>
        <LandingItemEditor key={selection} fields={getLandingItemFields(selected.id, itemId, textOverrides)} overrides={textOverrides} images={contentImageOverrides} onChange={(next) => onTextOverridesChange?.(next)} onImagesChange={onContentImageOverridesChange} />
        {(() => {
          const academy = selected.id === "academy-showcase" ? showcaseAcademies.find((a) => a.slug === resolveShowcaseSource(itemId)?.slug) : linkedAcademies.find((a) => a.id === itemId)
          return academy && onEditAcademy ? <InspectorSection title="Página vinculada"><button type="button" className={itemStyles.itemAction} onClick={() => onEditAcademy(academy)}>Abrir página da academia</button></InspectorSection> : null
        })()}
      </div>
    ) : selected && copy ? (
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
        onTitleReset={copyResetters("title")}
        onSubtitleReset={copyResetters("subtitle")}
      >
        {isHero && <>
          <LandingItemEditor fields={[
            {key: 'hero.background', label: 'Fundo do hero', fallback: '/images/university-hero-person.png', kind: 'image'},
            {key: 'hero.logo', label: 'Logo do hero', fallback: '', kind: 'image'},
          ]} images={{
            ...(heroSettings?.heroBackgroundImage ? {'hero.background': heroSettings.heroBackgroundImage} : {}),
            ...(heroSettings?.customLogoUrl ? {'hero.logo': heroSettings.customLogoUrl} : {}),
          }} onChange={() => undefined} onImagesChange={(next) => onHeroSettingsChange?.({heroBackgroundImage: next['hero.background'], customLogoUrl: next['hero.logo'] ?? null})} />
          <p className={itemStyles.heading}>Indicadores do banner</p>
          <p className={itemStyles.hint}>Valores editoriais para esta apresentação. Os números padrão são demonstrativos e não consultam métricas reais de Treinamento.</p>
          {heroStats.map((stat, index) => <LandingItemEditor key={index} fields={[
            {key: 'label', label: `Indicador ${index + 1} · nome`, fallback: stat.label},
            {key: 'value', label: `Indicador ${index + 1} · valor`, fallback: stat.value},
            {key: 'icon', label: `Indicador ${index + 1} · ícone`, fallback: stat.icon ?? DEFAULT_HERO_STATS[index]?.icon ?? 'BookOpen', kind: 'icon'},
          ]} onChange={(next) => onHeroSettingsChange?.({heroStats: heroStats.map((item, i) => i === index ? {...item, ...next} : item)})} />)}
        </>}
        {selectedId === "uc-promo" && <LandingItemEditor fields={[
          { key: "ucpromo.tile.feature1.icon", label: "Ícone do benefício 1", fallback: "Layers", kind: "icon" },
          { key: "ucpromo.tile.feature2.icon", label: "Ícone do benefício 2", fallback: "Shield", kind: "icon" },
          { key: "promo.media", label: "Imagem do banner promocional", fallback: "", kind: "image" },
        ]} overrides={textOverrides} images={contentImageOverrides} onChange={(next) => onTextOverridesChange?.(next)} onImagesChange={onContentImageOverridesChange} />}
        {selectedId === "academy-showcase" && <LandingItemEditor fields={[
          { key: "showcase.sidebar.eyebrow", label: "Selo da navegação", fallback: "ACADEMIAS" },
          { key: "showcase.infoCard.title", label: "Título do painel de conteúdos", fallback: "Conteúdos que esta\nacademia oferece", kind: "multiline" },
          { key: "showcase.cta", label: "Texto do botão", fallback: "Explorar academia" },
        ]} overrides={textOverrides} onChange={(next) => onTextOverridesChange?.(next)} />}
        {(selectedId === "featured-trail" || selectedId === "academy-destaques") && <LandingItemEditor fields={[{key: selectedId === "featured-trail" ? "featured-trail.badge" : "destaques.badge", label: "Selo de destaque", fallback: "Destaque"}]} overrides={textOverrides} onChange={(next) => onTextOverridesChange?.(next)} />}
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
      navigationOnly={navigationOnly}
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
