import { useMemo } from "react"
import { Checkbox, Select } from '@smartleader/ui'
import { getContents } from '@/lib/studio/catalog-persistence'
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
import type { AcademyContentState, PageConfig } from "@/lib/studio/studio-types"
import type { AcademyCollectionKey } from "@/lib/studio/academy-collections"
import { AcademyCollectionEditor } from './AcademyCollectionEditor'
import { InspectorHelp, InspectorSection } from './InspectorSection'
import collectionStyles from './AcademyCollectionEditor.module.css'
import { CategoryRowsRailNest } from "./CategoryRowsRailNest"
import { SectionCopyEditor } from "./SectionCopyEditor"
import { SectionsRailPanel } from "./SectionsRailPanel"
import { LandingItemEditor } from "./LandingItemEditor"
import { getAcademyItemFields } from "@/lib/studio/academy-item-fields"
import { useStudioDataVersion } from "@/lib/studio/studio-events"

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
  config?: PageConfig
  onCollectionChange?: (key: AcademyCollectionKey, ids: string[]) => void
  navigationOnly?: boolean
  heroEditor?: React.ReactNode
  images?: Record<string, string>
  onImagesChange?: (next: Record<string, string>) => void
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
  config,
  onCollectionChange,
  navigationOnly,
  heroEditor,
  images,
  onImagesChange,
  sectionVisibility,
  sectionOrder,
  onVisibilityChange,
  onSectionOrderChange,
  reorderOnly = false,
  onLocateSection,
  attachedContentIds,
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
  selectedId: selection = null,
  onSelect,
  onClearSelection,
}: AcademySectionsPanelProps) {
  useStudioDataVersion()
  const [selectedId = null, itemId] = selection?.split('::') ?? []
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

  /**
   * Abas só renomeiam · sem `onHiddenChange`, o `SectionCopyEditor` não mostra o
   * olho de ocultar. Ocultar uma aba individual exigiria prop nova no
   * `LibraryToolbar`; ocultar apenas o rótulo deixaria um botão vazio na página.
   */
  const tabExtras =
    selectedId === "tabs"
      ? [
          {
            key: "tabs.conteudo",
            label: "Aba Todos",
            value: tabs?.conteudoLabel ?? "Todos",
            hidden: false,
            onChange: (value: string) =>
              onTabsChange?.({ ...tabs, conteudoLabel: value }),
          },
          {
            key: "tabs.conteudos",
            label: "Aba Conteúdos",
            value: tabs?.conteudosLabel ?? "Conteúdos",
            hidden: false,
            onChange: (value: string) =>
              onTabsChange?.({ ...tabs, conteudosLabel: value }),
          },
          {
            key: "tabs.trilhas",
            label: "Aba Trilhas",
            value: tabs?.trilhasLabel ?? "Trilhas",
            hidden: false,
            onChange: (value: string) =>
              onTabsChange?.({ ...tabs, trilhasLabel: value }),
          },
          {
            key: "tabs.favoritos",
            label: "Aba Meus Favoritos",
            value: tabs?.favoritosLabel ?? "Meus Favoritos",
            hidden: false,
            onChange: (value: string) =>
              onTabsChange?.({ ...tabs, favoritosLabel: value }),
          },
        ]
      : undefined

  const categoryRowsExtra =
    selectedId === "category-rows" && onCategoryRowOrderChange ? (
      <CategoryRowsRailNest
        onEditCategory={(id) => onSelect?.(`category-rows::category/${id}`)}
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
          key: 'hero.seriesLabel', label: 'Selo do banner', value: hero?.seriesLabel ?? 'Academia',
          hidden: hero?.showSeriesBadge === false,
          onChange: (value: string) => onHeroChange?.({ ...hero, seriesLabel: value }),
          onHiddenChange: (hidden: boolean) => onHeroChange?.({ ...hero, showSeriesBadge: !hidden }),
        },
        {
          key: "hero.primaryButtonText",
          label: "Botão principal",
          value: hero?.primaryButtonText ?? "Começar agora",
          hidden: hero?.showPrimaryButton !== true,
          onChange: (value: string) =>
            onHeroChange?.({ ...hero, primaryButtonText: value }),
          onHiddenChange: (hidden: boolean) =>
            onHeroChange?.({ ...hero, showPrimaryButton: !hidden }),
        },
        {
          key: "hero.secondaryButtonText",
          label: "Botão secundário",
          value: hero?.secondaryButtonText ?? "Saiba mais",
          hidden: hero?.showSecondaryButton !== true,
          onChange: (value: string) =>
            onHeroChange?.({ ...hero, secondaryButtonText: value }),
          onHiddenChange: (hidden: boolean) =>
            onHeroChange?.({ ...hero, showSecondaryButton: !hidden }),
        },
      ]
    : undefined

  /**
   * O banner guarda o texto no próprio `hero`, com o nome/descrição do rascunho
   * como padrão; as outras seções guardam em `textOverrides`.
   */
  function copyResetters(field: "title" | "subtitle") {
    if (!copy) return undefined
    const isTitle = field === "title"
    if (isBanner) {
      const current = isTitle ? hero?.title : hero?.description
      if (current === undefined) return undefined
      return () =>
        onHeroChange?.({
          ...hero,
          ...(isTitle ? { title: undefined } : { description: undefined }),
        })
    }
    const key = isTitle ? copy.titleKey : copy.subtitleKey
    if (textOverrides?.[key] === undefined) return undefined
    return () => {
      const next = { ...(textOverrides ?? {}) }
      delete next[key]
      onTextOverridesChange?.(next)
    }
  }

  const copyEditor =
    selected && copy && selectedId !== "tabs" ? (
      <SectionCopyEditor
        sectionLabel={selected.label}
        groupTitle={isBanner && heroEditor ? 'Selo e botões' : 'Texto'}
        hint={
          isBanner
            ? "Título e descrição do banner desta academia. Ocultar tira o campo da prévia."
            : selectedId === "category-rows"
              ? "Título geral das linhas. As categorias geradas aparecem abaixo."
              : "Edite os textos desta seção. As alterações aparecem na prévia."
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
        showTitleFields={!isBanner || !heroEditor}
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
        onTitleReset={copyResetters("title")}
        onSubtitleReset={copyResetters("subtitle")}
      />
    ) : selected && selectedId === "tabs" ? (
      <SectionCopyEditor
        sectionLabel={selected.label}
        hint="Renomeie as abas de navegação do aluno. Os conteúdos são gerenciados na biblioteca e nas seções editoriais."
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

  const collectionKey: AcademyCollectionKey | null = selectedId === 'destaques' ? 'featuredContentIds'
    : selectedId === 'trilhas-featured' ? 'featuredTrailIds'
      : selectedId === 'trilhas-grid' ? 'gridTrailIds'
        : selectedId === 'category-rows' && itemId?.startsWith('category/') ? `category.${itemId.slice(9)}` : null
  const personalSection = selectedId === 'continue-watching' || selectedId === 'favoritos'
  const collectionEditor = config && onCollectionChange && collectionKey ? <AcademyCollectionEditor
    config={config} collectionKey={collectionKey} onChange={onCollectionChange}
    onEdit={collectionKey.startsWith('category.') ? undefined : (id) => onSelect?.(`${selectedId}::${collectionKey === 'featuredContentIds' ? 'content' : 'trail'}/${id}`)}
  /> : null
  const selectionPanel = itemId ? (
    <div>
      <LandingItemEditor fields={getAcademyItemFields(itemId)} overrides={textOverrides} images={images} onChange={(next) => onTextOverridesChange?.(next)} onImagesChange={onImagesChange} />
      {collectionEditor}
      <InspectorHelp>A apresentação é específica desta academia. Progresso e métricas vêm do catálogo ou da pessoa. Para editar o original, use Conteúdos.</InspectorHelp>
    </div>
  ) : copyEditor || categoryRowsExtra ? (
      <>
        {isBanner && heroEditor}
        {copyEditor}
        {collectionEditor}
        {personalSection && <InspectorSection title="Conteúdos" hint="A seleção é individual por aluno. Você pode editar os textos e ocultar a seção."><p className={collectionStyles.hint}>{selectedId === 'continue-watching' ? 'Conteúdos em andamento do aluno.' : 'Conteúdos favoritados pelo aluno.'}</p></InspectorSection>}
        {selectedId === 'tabs' && <Checkbox checked={tabs?.showScopeFilter === true} onChange={(checked) => onTabsChange?.({ ...tabs, showScopeFilter: checked })}>Exibir filtro adicional de conteúdos e trilhas</Checkbox>}
        {isBanner && config && <InspectorSection title="Links" hint="Os botões abrem conteúdos vinculados. Sem destino, o botão fica oculto para o aluno.">
          <Select id="academy-hero-primary-target" label="Destino do botão principal" value={hero?.primaryContentId ?? ''} options={[{ value: '', label: 'Selecionar conteúdo' }, ...getContents().filter((item) => config.academyContents?.some((link) => link.visible && link.contentId === item.id)).map((item) => ({ value: item.id, label: item.title }))]} onChange={(id) => onHeroChange?.({ ...hero, primaryContentId: id })} />
          <Select id="academy-hero-secondary-target" label="Destino do botão secundário" value={hero?.secondaryContentId ?? ''} options={[{ value: '', label: 'Selecionar conteúdo' }, ...getContents().filter((item) => config.academyContents?.some((link) => link.visible && link.contentId === item.id)).map((item) => ({ value: item.id, label: item.title }))]} onChange={(id) => onHeroChange?.({ ...hero, secondaryContentId: id })} />
        </InspectorSection>}
        {categoryRowsExtra}
      </>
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
      introDesc="Clique no nome para ir até o bloco. Editar abre o editor deste componente."
      renderItemExtra={(section) =>
        !navigationOnly && section.id === "category-rows" && onCategoryRowOrderChange ? (
          <CategoryRowsRailNest
            onEditCategory={(id) => onSelect?.(`category-rows::category/${id}`)}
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
