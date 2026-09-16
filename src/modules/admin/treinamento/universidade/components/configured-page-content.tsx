import type { Academy } from '@/lib/academy-data'
import type { AcademyDraft } from '@/lib/studio/studio-types'
import { loadPublishedAcademy, UNIVERSITY_ID } from '@/lib/studio/studio-persistence'
import { getAcademyLibrary, getAcademyPages } from '@/lib/studio/academy-library'
import { buildLandingOrderedMap, contentsFromIds, gridTrailsFromIds, trailsFromIds } from '@/lib/studio/landing-ordered-map'
import { getTrails } from '@/lib/studio/catalog-persistence'
import type { Colaborador } from '@/lib/studio/segmentation'
import { useStudioDataVersion } from '@/lib/studio/studio-events'
import { mergeCustomizerOntoThemeStyle } from '@/lib/landing-customizer'
import { themePresets } from '@/lib/theme-presets'
import { UniversityLanding } from './university-landing'
import { HeroSection } from './hero-section'
import { UniversityCatalogGroups } from './university-catalog-groups'

/** Same read-only renderer for the draft preview and the local published version. */
export function ConfiguredPageContent({ page, mode = 'draft', viewer, onSelectAcademy = () => undefined }: {
  page: AcademyDraft
  mode?: 'draft' | 'published'
  viewer?: Colaborador
  onSelectAcademy?: (academy: Academy) => void
}) {
  useStudioDataVersion()
  const library = getAcademyLibrary(mode, viewer)
  const { config } = page
  const landing = config.landing
  const preset = themePresets.find((theme) => theme.id === config.themeId)
  const style = mergeCustomizerOntoThemeStyle(preset?.vars, landing?.customizer)
  const academy = library.find((entry) => entry.id === page.id || entry.slug === page.id)
  const ac = config.academyContent
  const allowedPages = viewer ? getAcademyPages().map((entry) => mode === 'published' ? loadPublishedAcademy(entry.id) : entry).filter((entry): entry is AcademyDraft => Boolean(entry && library.some((item) => item.slug === entry.id || item.id === entry.id))) : []
  const allowedTrailIds = new Set(allowedPages.flatMap((entry) => (entry.config.academyTrails ?? []).filter((link) => link.visible).map((link) => link.trailId)))
  const allowedContentIds = new Set([
    ...allowedPages.flatMap((entry) => (entry.config.academyContents ?? []).filter((link) => link.visible).map((link) => link.contentId)),
    ...getTrails().filter((trail) => allowedTrailIds.has(trail.id)).flatMap((trail) => trail.contentIds),
  ])
  const featuredContentIds = viewer ? contentsFromIds(landing?.featuredContentIds).filter((item) => allowedContentIds.has(item.id)).map((item) => item.id) : landing?.featuredContentIds
  const featuredTrailIds = viewer ? trailsFromIds(landing?.featuredTrailIds).filter((item) => allowedTrailIds.has(item.id)).map((item) => item.id) : landing?.featuredTrailIds
  const gridTrailIds = viewer ? gridTrailsFromIds(landing?.gridTrailIds).filter((item) => allowedTrailIds.has(item.id)).map((item) => item.id) : landing?.gridTrailIds
  return <div className="universidade-root" style={style}>
    {page.id === UNIVERSITY_ID ? <UniversityLanding
      academyLibrary={library}
      onSelectAcademy={onSelectAcademy}
      hideCustomizer
      customLogoUrl={landing?.customLogoUrl ?? null}
      controlledOrderedMap={buildLandingOrderedMap(landing?.orderedMap, library)}
      controlledCategoryNames={landing?.categoryNames}
      controlledCategoryDescs={landing?.categoryDescs}
      controlledHeroTitle={landing?.heroTitle}
      controlledHeroSubtitle={landing?.heroSubtitle}
      controlledHeroStats={landing?.heroStats}
      controlledHeroBackgroundImage={landing?.heroBackgroundImage}
      controlledTextOverrides={landing?.textOverrides}
      controlledHiddenTextKeys={landing?.hiddenTextKeys}
      controlledShowcaseAcademyIds={landing?.showcaseAcademyIds}
      controlledFeaturedContentIds={featuredContentIds}
      controlledContentImageOverrides={landing?.contentImageOverrides}
      controlledSectionVisibility={viewer ? { ...landing?.sectionVisibility, ...(featuredTrailIds?.length === 0 ? { 'featured-trail': false } : {}), ...(gridTrailIds?.length === 0 ? { 'learning-trails': false } : {}), ...(featuredContentIds?.length === 0 ? { 'academy-destaques': false } : {}) } : landing?.sectionVisibility}
      controlledSectionOrder={landing?.sectionOrder}
      controlledFeatureFlags={{ recommendations: false }}
      controlledFeaturedTrailIds={featuredTrailIds}
      controlledGridTrailIds={gridTrailIds}
      controlledCustomizer={landing?.customizer}
    /> : academy ? <HeroSection
      academy={{ ...academy, name: page.name, description: page.description ?? academy.description, thumbnail: page.thumbnail ?? academy.thumbnail }}
      controlledHero={ac?.hero}
      controlledCollections={ac ?? {}}
      controlledTabs={ac?.tabs}
      controlledFavoritesEmpty={ac?.favoritesEmpty}
      controlledTextOverrides={ac?.textOverrides}
      controlledHiddenTextKeys={ac?.hiddenTextKeys}
      controlledContentImageOverrides={ac?.contentImageOverrides}
      controlledSectionVisibility={ac?.sectionVisibility}
      controlledSectionOrder={ac?.sectionOrder}
      controlledRowOrders={ac?.rowOrders}
      controlledCategoryRowOrder={ac?.categoryRowOrder}
      controlledCategoryRowVisibility={ac?.categoryRowVisibility}
      academyContentIds={(config.academyContents ?? []).filter((link) => link.visible).map((link) => link.contentId)}
      academyTrailIds={(config.academyTrails ?? []).filter((link) => link.visible).map((link) => link.trailId)}
    /> : <p>Esta academia não está disponível.</p>}
    {page.id === UNIVERSITY_ID && landing?.adminCategories && <UniversityCatalogGroups categories={landing.adminCategories} viewerId={viewer?.id} allowedContentIds={viewer ? allowedContentIds : undefined}/>}
  </div>
}
