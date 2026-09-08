import type { ReactNode } from "react"
import { cloneElement, useEffect, useId, useRef, useState } from "react"
import { ChevronLeft, PanelLeft, Settings2, MousePointer2, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button, Icon } from "@smartleader/ui"
import { AcademySegmentationModal } from "../academies/AcademySegmentationModal"
import { audienceSummary } from "@/lib/studio/academy-audience"
import { LandingSectionsPanel } from "../canvas/landing-sections-panel"
import { AcademySectionsPanel } from "../canvas/academy-sections-panel"
import { PagesPanel } from "../canvas/pages-panel"
import { InspectorSection } from '../canvas/InspectorSection'
import { ACADEMY_SECTIONS } from '@/lib/studio/academy-sections'
import { LANDING_SECTIONS } from '@/lib/studio/landing-sections'
import { AcademyPersonalizePanel } from "../academies/AcademyPersonalizePanel"
import { ContentsCatalogModal } from "../content/ContentsCatalogModal"
import { updateAcademyCollection, updateAcademyContentLinks, updateAcademyTrailLinks } from '@/lib/studio/academy-collections'
import { getConteudos } from "@/lib/studio/studio-conteudos-data"
import { UniversityIdentityPanel } from "./UniversityIdentityPanel"
import { StudioThemePicker } from "./StudioThemePicker"
import type { AcademyDraft, PageConfig } from "@/lib/studio/studio-types"
import styles from "./StudioSetupPanel.module.css"

type SetupScope = "university" | "academy"
type SetupTab = "components" | "pages"

function SetupSection({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className={styles.setupSection}><InspectorSection title={title} hint={hint}>{children}</InspectorSection></div>
  )
}

export interface StudioSetupPanelProps {
  children: ReactNode
  /** "university" = página inicial; "academy" = página de uma academia. */
  scope: SetupScope
  config: PageConfig
  onUpdate: (config: PageConfig) => void
  /** Rascunho da academia · habilita Dados / Conteúdos / Segmentação.
   *  Só usado no escopo "academy". */
  academy?: AcademyDraft
  /** Patch de campos do rascunho (nome/status/audience/conteúdos). Recebe o
   *  mesmo formato que os painéis de detalhe emitem. Só usado no escopo
   *  "academy", junto com `academy`. */
  onPatchDraft?: (patch: Partial<AcademyDraft>) => void
  /** ID da página em edição · alimenta a aba Páginas (universidade). */
  currentPageId?: string
  beforeNavigate?: () => boolean
  /** Clique numa seção da lista · rola a prévia até o componente. */
  onLocateSection?: (sectionId: string) => void
  /** Bloco em edição exclusiva (controlado pelo canvas ou pelo rail). */
  selectedSectionId?: string | null
  onSelectedSectionIdChange?: (sectionId: string | null) => void
}

/**
 * Editor pós-wizard: outline à esquerda, canvas estável no centro,
 * propriedades contextuais à direita. Seleção e histórico pertencem à página.
 */
export function StudioSetupPanel({
  children,
  scope,
  config,
  onUpdate,
  academy,
  onPatchDraft,
  currentPageId,
  beforeNavigate,
  onLocateSection,
  selectedSectionId: selectedSectionIdProp,
  onSelectedSectionIdChange,
}: StudioSetupPanelProps) {
  const router = useRouter()
  const isUniversity = scope === "university"
  const showAcademyConfig = !isUniversity && Boolean(academy) && Boolean(onPatchDraft)
  const [activeTab, setActiveTab] = useState<SetupTab>("pages")
  const [pageSettingsOpen, setPageSettingsOpen] = useState(false)
  const [contentsOpen, setContentsOpen] = useState(false)
  const [audienceOpen, setAudienceOpen] = useState(false)
  const [navigationOpen, setNavigationOpen] = useState(false)
  const navigationId = useId()
  const navigationRef = useRef<HTMLElement>(null)
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null)
  const selectedSectionId =
    selectedSectionIdProp !== undefined ? selectedSectionIdProp : internalSelectedId

  function setSelectedSectionId(id: string | null) {
    setPageSettingsOpen(false)
    setNavigationOpen(false)
    onSelectedSectionIdChange?.(id)
    if (selectedSectionIdProp === undefined) setInternalSelectedId(id)
  }

  const setLanding = (patch: Partial<NonNullable<PageConfig["landing"]>>) =>
    onUpdate({ ...config, landing: { ...(config.landing ?? {}), ...patch } })

  const setAcademy = (patch: Partial<NonNullable<PageConfig["academyContent"]>>) =>
    onUpdate({ ...config, academyContent: { ...(config.academyContent ?? {}), ...patch } })

  const recommendationsEnabled = false
  /* `undefined` = academia nunca curada · deriva do catálogo demo na 1ª abertura. */
  const contentLinks =
    config.academyContents ??
    (academy ? getConteudos(academy.id).map((content) => ({ contentId: content.id, visible: content.visible })) : [])
  const trailLinks = config.academyTrails ?? []
  const librarySummary = `${contentLinks.length} ${contentLinks.length === 1 ? "conteúdo" : "conteúdos"} · ${trailLinks.length} ${trailLinks.length === 1 ? "trilha" : "trilhas"}`
  const blockEditMode = selectedSectionId !== null
  const selectedLabel = (isUniversity ? LANDING_SECTIONS : ACADEMY_SECTIONS).find((section) => section.id === selectedSectionId?.split('::')[0])?.label
  const contentRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 })
  }, [selectedSectionId, pageSettingsOpen])

  const landingSectionsPanel = (
    <LandingSectionsPanel
      heroSettings={config.landing}
      onHeroSettingsChange={setLanding}
      sectionVisibility={config.landing?.sectionVisibility}
      sectionOrder={config.landing?.sectionOrder}
      categoryNames={config.landing?.categoryNames}
      categoryDescs={config.landing?.categoryDescs}
      onCategoryNamesChange={(next) => setLanding({ categoryNames: next })}
      onCategoryDescsChange={(next) => setLanding({ categoryDescs: next })}
      textOverrides={config.landing?.textOverrides}
      contentImageOverrides={config.landing?.contentImageOverrides}
      onContentImageOverridesChange={(next) => setLanding({ contentImageOverrides: next })}
      onTextOverridesChange={(next) => setLanding({ textOverrides: next })}
      hiddenTextKeys={config.landing?.hiddenTextKeys}
      onHiddenTextKeysChange={(next) => setLanding({ hiddenTextKeys: next })}
      orderedMap={config.landing?.orderedMap}
      onOrderedMapChange={(next) => setLanding({ orderedMap: next })}
      heroTitle={config.landing?.heroTitle}
      heroSubtitle={config.landing?.heroSubtitle}
      onHeroTitleChange={(next) => setLanding({ heroTitle: next })}
      onHeroSubtitleChange={(next) => setLanding({ heroSubtitle: next })}
      showcaseAcademyIds={config.landing?.showcaseAcademyIds}
      onShowcaseAcademyIdsChange={(next) =>
        setLanding({ showcaseAcademyIds: next })
      }
      featuredTrailIds={config.landing?.featuredTrailIds}
      onFeaturedTrailIdsChange={(next) =>
        setLanding({ featuredTrailIds: next })
      }
      gridTrailIds={config.landing?.gridTrailIds}
      onGridTrailIdsChange={(next) => setLanding({ gridTrailIds: next })}
      featuredContentIds={config.landing?.featuredContentIds}
      onFeaturedContentIdsChange={(next) =>
        setLanding({ featuredContentIds: next })
      }
      onEditAcademy={(academyItem) => {
        const routeId = academyItem.slug || academyItem.id
        if (!routeId) return
        if (beforeNavigate && !beforeNavigate()) return
        const from = currentPageId ? `?from=${currentPageId}` : ""
        router.push(`/studio/academy/${routeId}${from}`)
      }}
      onVisibilityChange={(next) => setLanding({ sectionVisibility: next })}
      onSectionOrderChange={(next) => setLanding({ sectionOrder: next })}
      onLocateSection={onLocateSection}
      selectedId={selectedSectionId}
      onSelect={(id) => setSelectedSectionId(id)}
      onClearSelection={() => setSelectedSectionId(null)}
    />
  )

  const academySectionsPanel = (
    <AcademySectionsPanel
      config={config}
      onCollectionChange={(key, ids) => onUpdate(updateAcademyCollection(config, key, ids))}
      heroEditor={academy && onPatchDraft ? <AcademyPersonalizePanel academy={academy} onPatch={onPatchDraft} /> : undefined}
      images={config.academyContent?.contentImageOverrides}
      onImagesChange={(next) => setAcademy({ contentImageOverrides: next })}
      sectionVisibility={config.academyContent?.sectionVisibility}
      sectionOrder={config.academyContent?.sectionOrder}
      onVisibilityChange={(next) => setAcademy({ sectionVisibility: next })}
      onSectionOrderChange={(next) => setAcademy({ sectionOrder: next })}
      onLocateSection={onLocateSection}
      attachedContentIds={(config.academyContents ?? []).filter((link) => link.visible).map(
        (link) => link.contentId,
      )}
      categoryRowOrder={config.academyContent?.categoryRowOrder}
      categoryRowVisibility={config.academyContent?.categoryRowVisibility}
      textOverrides={config.academyContent?.textOverrides}
      onCategoryRowOrderChange={(next) =>
        setAcademy({ categoryRowOrder: next })
      }
      onCategoryRowVisibilityChange={(next) =>
        setAcademy({ categoryRowVisibility: next })
      }
      onTextOverridesChange={(next) => setAcademy({ textOverrides: next })}
      hiddenTextKeys={config.academyContent?.hiddenTextKeys}
      onHiddenTextKeysChange={(next) =>
        setAcademy({ hiddenTextKeys: next })
      }
      tabs={config.academyContent?.tabs}
      onTabsChange={(next) => setAcademy({ tabs: next })}
      hero={config.academyContent?.hero}
      onHeroChange={(next) => setAcademy({ hero: next })}
      academyName={academy?.name}
      academyDescription={academy?.description}
      selectedId={selectedSectionId}
      onSelect={(id) => setSelectedSectionId(id)}
      onClearSelection={() => setSelectedSectionId(null)}
    />
  )

  const universityDesign = (
    <div className={styles.stack}>
      <SetupSection title="Identidade">
        <UniversityIdentityPanel config={config} onUpdate={onUpdate} appearanceOnly />
      </SetupSection>

      <SetupSection
        title="Funcionalidades"
        hint="Liga ou desliga recursos da one-page."
      >
        <label className={styles.toggleRow}>
          <span className={styles.toggleText}>
            <span className={styles.toggleLabel}>Recomendações do seu time</span>
            <span className={styles.toggleDesc}>
              Planejado para a fase 3. Indisponível nesta entrega.
            </span>
          </span>
          <span
            className={[
              styles.switch,
              recommendationsEnabled ? styles.switchOn : styles.switchOff,
            ].join(" ")}
            role="switch"
            aria-checked={recommendationsEnabled}
          >
            <input
              type="checkbox"
              disabled
              checked={recommendationsEnabled}
              onChange={(e) =>
                setLanding({
                  featureFlags: {
                    ...(config.landing?.featureFlags ?? {}),
                    recommendations: e.target.checked,
                  },
                })
              }
              className={styles.switchInput}
              aria-label="Recomendações do seu time"
            />
            <span
              className={[
                styles.switchThumb,
                recommendationsEnabled ? styles.switchThumbOn : styles.switchThumbOff,
              ].join(" ")}
            />
          </span>
        </label>
      </SetupSection>
    </div>
  )

  const academyDesign = (
    <div className={styles.stack}>
      {showAcademyConfig && academy && onPatchDraft ? (
        <>
          <button type="button" className={styles.settingsButton} onClick={() => { setSelectedSectionId('hero'); onLocateSection?.('hero') }}>Editar identidade e banner</button>

        </>
      ) : null}

      <SetupSection title="Identidade" hint="Tema da página desta academia.">
        <StudioThemePicker
          themeId={config.themeId}
          onThemeChange={(themeId) => onUpdate({ ...config, themeId })}
        />
      </SetupSection>
    </div>
  )

  const blockEditor = isUniversity ? landingSectionsPanel : academySectionsPanel
  const outline = isUniversity
    ? cloneElement(landingSectionsPanel, { navigationOnly: true })
    : cloneElement(academySectionsPanel, { navigationOnly: true })
  const inspectorOpen = blockEditMode || pageSettingsOpen

  function openPageSettings() {
    setSelectedSectionId(null)
    setPageSettingsOpen(true)
  }

  function closeInspector() {
    const navigation = navigationRef.current
    const target = navigation?.querySelector<HTMLButtonElement>('button[aria-current="true"]')
      ?? navigation?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
    if (target?.getClientRects().length) target.focus()
    else navigation?.querySelector<HTMLButtonElement>('button[aria-controls]')?.focus()
    setSelectedSectionId(null)
  }

  return (
    <div className={styles.workspace} data-theme="dark" data-navigation-open={navigationOpen} data-inspector-open={inspectorOpen}>
      <aside ref={navigationRef} className={styles.navigation} aria-label="Navegação do editor">
        <button type="button" className={styles.navigationToggle} aria-label={navigationOpen ? "Recolher navegação" : "Abrir navegação"} aria-expanded={navigationOpen} aria-controls={navigationId} onClick={() => setNavigationOpen(!navigationOpen)}>
          {navigationOpen ? <ChevronLeft size={18} /> : <PanelLeft size={18} />}
        </button>
        <div id={navigationId} className={styles.navigationBody}>
          <nav className={styles.tablist} aria-label="Explorar página">
            <button type="button" aria-pressed={activeTab === "pages"} className={`${styles.tab} ${activeTab === "pages" ? styles.tabActive : ""}`} onClick={() => setActiveTab("pages")}>Páginas</button>
            <button type="button" aria-pressed={activeTab === "components"} className={`${styles.tab} ${activeTab === "components" ? styles.tabActive : ""}`} onClick={() => setActiveTab("components")}>Componentes</button>
          </nav>
          <div className={styles.content}>
            {activeTab === "pages" ? <PagesPanel currentPageId={currentPageId} beforeNavigate={beforeNavigate} /> : outline}
          </div>
          <button type="button" className={styles.settingsButton} aria-pressed={pageSettingsOpen && !blockEditMode} onClick={openPageSettings}>
            <Settings2 size={16} /> Configurações da página
          </button>
        </div>
      </aside>

      <div className={styles.canvas}>
        {showAcademyConfig && academy && <div className={styles.pageActions} aria-label="Gestão da academia">
          <Button variant="secondary" size="sm" iconLeading={<Icon name="book-open-01" size={16} />} onClick={() => setContentsOpen(true)}>Biblioteca: {librarySummary}</Button>
          <Button variant="secondary" size="sm" iconLeading={<Icon name="users-02" size={16} />} onClick={() => setAudienceOpen(true)}>Público: {audienceSummary(academy.audience)}</Button>
        </div>}
        {children}
      </div>
      {academy && onPatchDraft && <>
        <ContentsCatalogModal open={contentsOpen} onClose={() => setContentsOpen(false)}
          featuredIds={config.academyContent?.featuredContentIds}
          featuredTrailIds={config.academyContent?.featuredTrailIds}
          selectedLinks={contentLinks}
          selectedTrailLinks={config.academyTrails ?? []}
          onLibraryChange={({ contents, trails }) =>
            onPatchDraft({
              config: updateAcademyContentLinks(updateAcademyTrailLinks(config, trails), contents),
            })
          } />
        <AcademySegmentationModal open={audienceOpen} academy={academy} onClose={() => setAudienceOpen(false)} onApply={(audience) => onPatchDraft({ audience })} />
      </>}

      <aside className={styles.inspector} aria-label="Propriedades do componente" onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.defaultPrevented && !(event.target instanceof Element && event.target.closest('[role="dialog"], [role="menu"]'))) {
          event.stopPropagation()
          closeInspector()
        }
      }}>
        <div className={styles.inspectorHeader}>
          <div>
            <h2>{blockEditMode ? "Propriedades" : pageSettingsOpen ? "Configurações da página" : "Propriedades"}</h2>
            <p>{selectedLabel ?? (isUniversity ? "Página inicial" : academy?.name ?? "Academia")}</p>
          </div>
          {inspectorOpen && <button type="button" className={styles.closeButton} aria-label="Fechar propriedades" onClick={closeInspector}><X size={18} /></button>}
        </div>
        <div ref={contentRef} className={styles.content}>
          {blockEditMode
            ? cloneElement(blockEditor, { onClearSelection: undefined })
            : pageSettingsOpen
              ? isUniversity ? universityDesign : academyDesign
              : <div className={styles.emptyInspector}>
                  <MousePointer2 size={24} aria-hidden />
                  <h3>Selecione um componente</h3>
                  <p>Clique na página ou na lista à esquerda. As propriedades aparecem aqui e as alterações são exibidas na hora.</p>
                  <button type="button" className={styles.settingsButton} onClick={openPageSettings}><Settings2 size={16} /> Configurações da página</button>
                </div>}
        </div>
      </aside>
    </div>
  )
}
