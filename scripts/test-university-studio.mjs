import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

// Isolated in-memory storage. Never reads or modifies the browser's drafts.
const records = new Map()
let failWrites = false
globalThis.window = new EventTarget()
globalThis.localStorage = {
  getItem: (key) => records.get(key) ?? null,
  setItem: (key, value) => {
    if (failWrites) throw new Error('Storage quota exceeded')
    records.set(key, value)
  },
  removeItem: (key) => records.delete(key),
}
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
let checks = 0
const check = (name, test) => { records.clear(); failWrites = false; test(); checks++; console.log('PASS', name) }
try {
  const base = '/src/modules/admin/treinamento/universidade/lib/studio/'
  const persistence = await server.ssrLoadModule(base + 'studio-persistence.ts')
  const library = await server.ssrLoadModule(base + 'academy-library.ts')
  const catalog = await server.ssrLoadModule(base + 'catalog-persistence.ts')
  const filters = await server.ssrLoadModule(base + 'content-filters.ts')
  const ordered = await server.ssrLoadModule(base + 'landing-ordered-map.ts')
  const audience = await server.ssrLoadModule(base + 'academy-audience.ts')
  const showcase = await server.ssrLoadModule(base + 'showcase-data.ts')
  const history = await server.ssrLoadModule(base + 'studio-undo.ts')
  const categories = await server.ssrLoadModule(base + 'academy-category-rows.ts')
  const collections = await server.ssrLoadModule(base + 'academy-collections.ts')
  const sectionOrder = await server.ssrLoadModule(base + 'section-order.ts')
  const publishing = await server.ssrLoadModule(base + 'publish-review.ts')
  const viewer = await server.ssrLoadModule(base + 'preview-viewer.ts')
  const people = await server.ssrLoadModule(base + 'segmentation.ts')
  const savedAudiences = await server.ssrLoadModule(base + 'saved-audiences.ts')
  const hiddenText = await server.ssrLoadModule(base + 'hidden-text.ts')
  const studioAgent = await server.ssrLoadModule(base + 'studio-agent-simulation.ts')

  check('studio agent asks contextual questions and blocks after two simulated uses', () => {
    assert.equal(studioAgent.isStudioAgentBlocked(0), false)
    assert.equal(studioAgent.isStudioAgentBlocked(1), false)
    assert.equal(studioAgent.isStudioAgentBlocked(2), true)
    const banner = studioAgent.createStudioAgentSimulation('Melhore o banner principal', 'Banner', 'academy')
    assert.match(banner.response, /Banner/)
    assert.match(banner.question.title, /banner/i)
    const content = studioAgent.createStudioAgentSimulation('Organize os conteúdos', 'Destaques', 'academy')
    assert.match(content.question.title, /objetivo/i)
    const followUp = studioAgent.createStudioAgentSimulation('Priorize: Facilitar a descoberta', 'Destaques', 'academy', true)
    assert.equal(followUp.question, undefined)
    assert.match(followUp.response, /Facilitar a descoberta/)
  })

  check('saved audiences preserve rules and individual inclusions without sharing mutable references', () => {
    const rules = { mode: 'segmented', filters: { hierarquia: ['Liderança'] }, includedPersonIds: ['colab-002'] }
    const saved = savedAudiences.saveReusableAudience('  Liderança   nacional  ', rules)
    assert.equal(saved.name, 'Liderança nacional')
    rules.filters.hierarquia.push('Analista')
    saved.audience.includedPersonIds.push('colab-003')
    const loaded = savedAudiences.getSavedAudiences()[0]
    assert.deepEqual(loaded.audience.filters.hierarquia, ['Liderança'])
    assert.deepEqual(loaded.audience.includedPersonIds, ['colab-002'])
    assert.equal(persistence.loadAllAcademies().length, 0)
  })
  check('saved audience names are unique across case and accents and validate before writing', () => {
    savedAudiences.saveReusableAudience('Liderança', { mode: 'all', filters: {} })
    assert.throws(() => savedAudiences.saveReusableAudience('lideranca', { mode: 'all', filters: {} }), /Já existe/)
    assert.throws(() => savedAudiences.saveReusableAudience(' a ', { mode: 'all', filters: {} }), /3 e 60/)
    assert.throws(() => savedAudiences.saveReusableAudience('Pendente', { mode: 'all', filters: {}, configured: false }), /Defina/)
    assert.equal(savedAudiences.getSavedAudiences().length, 1)
  })
  check('updating or removing saved rules never changes academies or published audiences', () => {
    const saved = savedAudiences.saveReusableAudience('Liderança', { mode: 'segmented', filters: { hierarquia: ['Liderança'] } })
    const page = persistence.createAcademy('Snapshot público', { components: [] })
    persistence.publishAcademy({ ...page, audience: saved.audience })
    const original = persistence.loadAcademy(page.id)
    savedAudiences.saveReusableAudience('Toda a organização', { mode: 'all', filters: {} }, saved.id)
    assert.deepEqual(persistence.loadAcademy(page.id), original)
    assert.equal(persistence.loadPublishedAcademy(page.id).audience.mode, 'segmented')
    savedAudiences.archiveReusableAudience(saved.id)
    assert.equal(savedAudiences.getSavedAudiences().length, 0)
    assert.deepEqual(persistence.loadAcademy(page.id), original)
    assert.throws(() => savedAudiences.saveReusableAudience('Não ressuscitar', { mode: 'all', filters: {} }, saved.id), /não está mais disponível/)
  })
  check('saved audience equality ignores rule order and inactive filters', () => {
    assert.equal(savedAudiences.audienceRulesEqual({ mode: 'segmented', filters: { hierarquia: ['Analista', 'Liderança'] }, includedPersonIds: ['b', 'a'] }, { mode: 'segmented', filters: { hierarquia: ['Liderança', 'Analista'] }, includedPersonIds: ['a', 'b'] }), true)
    assert.equal(savedAudiences.audienceRulesEqual({ mode: 'all', filters: { hierarquia: ['Analista'] } }, { mode: 'all', filters: {} }), true)
    assert.equal(savedAudiences.audienceRulesEqual({ mode: 'all', filters: {} }, { mode: 'segmented', filters: {} }), false)
  })
  check('saved audience storage failures and malformed data do not report success or erase the library', () => {
    const saved = savedAudiences.saveReusableAudience('Original', { mode: 'all', filters: {} })
    const before = [...records.entries()]
    failWrites = true
    assert.throws(() => savedAudiences.archiveReusableAudience(saved.id), /quota/)
    assert.throws(() => savedAudiences.saveReusableAudience('Alterada', { mode: 'all', filters: {} }, saved.id), /quota/)
    assert.deepEqual([...records.entries()], before)
    failWrites = false
    localStorage.setItem('studio-saved-audiences-v1', '{invalid')
    assert.throws(() => savedAudiences.saveReusableAudience('Nova', { mode: 'all', filters: {} }))
    assert.equal(localStorage.getItem('studio-saved-audiences-v1'), '{invalid')
  })

  check('viewer links preserve person, activity and publication mode without exposing invalid people', () => {
    assert.equal(viewer.resolvePreviewViewer(null).kind, 'editor')
    assert.equal(viewer.resolvePreviewViewer('colab-001').person.id, 'colab-001')
    assert.equal(viewer.resolvePreviewViewer('not-a-person').kind, 'invalid')
    assert.equal(viewer.previewUrl('joias', true, 'colab-001', 'active'), '/studio/preview/joias?view=published&viewer=colab-001&activity=active')
    assert.equal(viewer.previewUrl('joias', false, 'editor', 'new'), '/studio/preview/joias')
  })
  check('audience shortcuts never invent an excluded person when everyone has access', () => {
    assert.ok(viewer.previewAudienceExamples().included)
    assert.equal(viewer.previewAudienceExamples().excluded, undefined)
    const rules = { mode: 'segmented', filters: { hierarquia: ['Liderança'] } }
    const examples = viewer.previewAudienceExamples(rules)
    assert.equal(viewer.previewAccess(examples.included, rules).allowed, true)
    assert.equal(viewer.previewAccess(examples.excluded, rules).allowed, false)
    assert.match(viewer.previewAccess(examples.excluded, rules).reason, /hierarquia/)
  })
  check('pending audience and individual inclusion explain the same result as audience management', () => {
    const person = people.MOCK_COLABORADORES[1]
    const pending = { mode: 'all', filters: {}, configured: false }
    assert.equal(viewer.previewAudienceExamples(pending).included, undefined)
    assert.equal(viewer.previewAccess(person, pending).allowed, false)
    const rules = { mode: 'segmented', filters: { hierarquia: ['Liderança'] }, includedPersonIds: [person.id] }
    assert.equal(viewer.previewAccess(person, rules).allowed, true)
    assert.match(viewer.previewAccess(person, rules).reason, /individualmente/)
  })
  check('draft library hides excluded academies while the editor retains them', () => {
    const page = persistence.createAcademy('Segmented preview', { components: [] })
    persistence.saveAcademy({ ...page, audience: { mode: 'segmented', filters: { hierarquia: ['Liderança'] } } })
    const [included, excluded] = people.MOCK_COLABORADORES
    assert.ok(library.getAcademyLibrary('draft', included).some((entry) => entry.id === page.id))
    assert.equal(library.getAcademyLibrary('draft', excluded).some((entry) => entry.id === page.id), false)
    assert.ok(library.getAcademyLibrary().some((entry) => entry.id === page.id))
  })
  check('published simulation uses published audience even after the draft audience changes', () => {
    const page = persistence.createAcademy('Audience snapshot', { components: [] })
    persistence.publishAcademy({ ...page, audience: { mode: 'all', filters: {} } })
    persistence.saveAcademy({ ...persistence.loadAcademy(page.id), audience: { mode: 'segmented', filters: { hierarquia: ['Liderança'] } } })
    const excluded = people.MOCK_COLABORADORES[1]
    assert.equal(library.getAcademyLibrary('draft', excluded).some((entry) => entry.id === page.id), false)
    assert.ok(library.getAcademyLibrary('published', excluded).some((entry) => entry.id === page.id))
    persistence.saveAcademy({ ...persistence.loadAcademy(page.id), status: 'archived' })
    assert.equal(library.getAcademyLibrary('published', excluded).some((entry) => entry.id === page.id), false)
  })
  check('demo progress starts empty, stays deterministic and never writes real progress', () => {
    const ids = catalog.getContents().map((entry) => entry.id)
    assert.ok(ids.every((id) => viewer.demoProgress('colab-001', id, 'new') === 0))
    const progress = ids.map((id) => viewer.demoProgress('colab-001', id, 'active'))
    assert.ok(progress.some((value) => value > 0 && value < 100))
    assert.ok(progress.some((value) => value === 0))
    assert.deepEqual(progress, ids.map((id) => viewer.demoProgress('colab-001', id, 'active')))
    assert.notDeepEqual(progress, ids.map((id) => viewer.demoProgress('colab-002', id, 'active')))
    assert.equal(records.size, 0)
  })
  check('preview favorites are isolated by person and journey without touching saved favorites', () => {
    localStorage.setItem('smartleader-favorites', JSON.stringify(['original']))
    const key = 'test-person:new'
    assert.deepEqual(viewer.togglePreviewFavorite(key, 'one'), ['one'])
    const copy = viewer.getPreviewFavorites(key)
    copy.push('external-mutation')
    assert.deepEqual(viewer.getPreviewFavorites(key), ['one'])
    assert.deepEqual(viewer.getPreviewFavorites('test-person:active'), [])
    assert.deepEqual(viewer.getPreviewFavorites('another-person:new'), [])
    assert.deepEqual(viewer.togglePreviewFavorite(key, 'one'), [])
    assert.equal(localStorage.getItem('smartleader-favorites'), '["original"]')
  })

  check('publication counts configured sections instead of the empty legacy block array', () => {
    const review = publishing.getPublishReview({ components: [], academyContent: { sectionVisibility: { destaques: false } } }, false)
    const full = publishing.getPublishReview({ components: [] }, false)
    assert.ok(review.sectionCount > 0)
    assert.equal(review.sectionCount, full.sectionCount - 1)
    assert.equal(review.notices.length, 1)
  })
  check('publication uses the academy audience and blocks undefined audience decisions', () => {
    const config = { components: [], academyContents: [{ contentId: 'a', visible: true }] }
    const review = publishing.getPublishReview(config, false, { mode: 'all', filters: {}, configured: false })
    assert.equal(review.blocked, true)
    assert.match(review.audienceLabel, /Público pendente/)
    assert.equal(review.notices.length, 0)
    assert.equal(publishing.getPublishReview(config, false).blocked, false)
  })
  check('university publication explains independent page versions', () => {
    const review = publishing.getPublishReview({ components: [] }, true)
    assert.ok(review.sectionCount > 0)
    assert.match(review.notices[0], /independentes/)
    assert.match(review.audienceLabel, /Acesso à universidade/)
  })
  check('unpublished status detects both appearance and identity changes without altering the published version', () => {
    const source = persistence.createAcademy('Original', { components: [] })
    const version = persistence.publishAcademy(source)
    assert.equal(publishing.hasUnpublishedChanges(source, version), false)
    assert.equal(publishing.hasUnpublishedChanges({ ...source, name: 'New title' }, version), true)
    assert.equal(publishing.hasUnpublishedChanges(source, version, { components: [], themeId: 'new-theme' }), true)
    assert.equal(persistence.loadPublishedAcademy(source.id).name, 'Original')
  })

  check('section order keeps fixed sections first and removes stale or duplicate IDs', () => {
    const sections = [{ id: 'banner', pinned: true }, { id: 'tabs', pinned: true }, { id: 'a' }, { id: 'b' }]
    assert.deepEqual(sectionOrder.normalizeSectionOrder(sections, ['b', 'tabs', 'b', 'missing', 'banner']), ['banner', 'tabs', 'b', 'a'])
    assert.deepEqual(sectionOrder.normalizeSectionOrder(sections), ['banner', 'tabs', 'a', 'b'])
  })
  check('dragging inserts at the target position and preserves hidden slots without mutation', () => {
    const order = ['banner', 'tabs', 'a', 'hidden', 'b', 'c']
    assert.deepEqual(sectionOrder.moveVisibleSection(order, ['a', 'b', 'c'], 'a', 'c'), ['banner', 'tabs', 'b', 'hidden', 'c', 'a'])
    assert.deepEqual(sectionOrder.moveVisibleSection(order, ['a', 'b', 'c'], 'c', 'a'), ['banner', 'tabs', 'c', 'hidden', 'a', 'b'])
    assert.deepEqual(order, ['banner', 'tabs', 'a', 'hidden', 'b', 'c'])
  })
  check('fixed, hidden, missing and unchanged drag targets never commit an order', () => {
    const order = ['banner', 'a', 'hidden', 'b']
    for (const [from, to] of [['banner', 'b'], ['a', 'banner'], ['a', 'hidden'], ['missing', 'b'], ['a', 'missing'], ['a', 'a']]) {
      assert.equal(sectionOrder.moveVisibleSection(order, ['a', 'b'], from, to), order)
    }
  })
  check('section reordering can be undone and redone and survives saving the draft', () => {
    const initial = { components: [], academyContent: { sectionOrder: ['banner', 'a', 'b'] } }
    const changed = { ...initial, academyContent: { sectionOrder: sectionOrder.moveVisibleSection(initial.academyContent.sectionOrder, ['a', 'b'], 'a', 'b') } }
    const state = history.pushState(history.createUndoState(initial), changed)
    assert.deepEqual(history.undo(state).present, initial)
    assert.deepEqual(history.redo(history.undo(state)).present, changed)
    const page = persistence.createAcademy('Order test', changed)
    assert.deepEqual(persistence.loadAcademy(page.id).config.academyContent.sectionOrder, ['banner', 'b', 'a'])
  })

  check('academy does not feature global or linked contents automatically', () => {
    const ids = catalog.getContents().map((item) => item.id)
    assert.deepEqual(collections.getAcademyCollections().featuredContentIds, [])
    assert.deepEqual(collections.getAcademyCollections({}, ids).featuredContentIds, [])
    assert.deepEqual(Object.values(collections.getAcademyCollections().categoryContentIds).flat(), [])
  })
  check('adding an editorial highlight links it atomically without changing other links', () => {
    const [a, b] = catalog.getContents()
    const config = { components: [], academyContents: [{ contentId: a.id, visible: false }] }
    const next = collections.updateAcademyCollection(config, 'featuredContentIds', [b.id, b.id, 'missing'])
    assert.deepEqual(next.academyContent.featuredContentIds, [b.id])
    assert.deepEqual(next.academyContents, [{ contentId: a.id, visible: false }, { contentId: b.id, visible: true }])
    assert.equal(config.academyContents.length, 1)
  })
  check('removing all highlights preserves library membership and stays empty', () => {
    const [a] = catalog.getContents()
    const initial = collections.updateAcademyCollection({ components: [] }, 'featuredContentIds', [a.id])
    const next = collections.updateAcademyCollection(initial, 'featuredContentIds', [])
    assert.equal(next.academyContents.length, 1)
    assert.deepEqual(collections.getAcademyCollections(next.academyContent, [a.id]).featuredContentIds, [])
  })
  check('highlight ordering persists and hidden or missing records cannot appear', () => {
    const [a, b] = catalog.getContents()
    const next = collections.updateAcademyCollection({ components: [] }, 'featuredContentIds', [b.id, a.id])
    assert.deepEqual(collections.getAcademyCollections(next.academyContent, [a.id, b.id]).featuredContentIds, [b.id, a.id])
    assert.deepEqual(collections.getAcademyCollections(next.academyContent, [a.id]).featuredContentIds, [a.id])
    catalog.saveContent({ ...a, visible: false })
    assert.deepEqual(collections.getAcademyCollections(next.academyContent, [a.id, b.id]).featuredContentIds, [b.id])
  })
  check('detaching clears editorial references but hiding preserves them', () => {
    const [a] = catalog.getContents()
    const initial = collections.updateAcademyCollection({ components: [] }, 'featuredContentIds', [a.id])
    const hidden = collections.updateAcademyContentLinks(initial, [{ contentId: a.id, visible: false }])
    assert.deepEqual(hidden.academyContent.featuredContentIds, [a.id])
    const detached = collections.updateAcademyContentLinks(hidden, [])
    assert.deepEqual(detached.academyContent.featuredContentIds, [])
    assert.deepEqual(collections.getAcademyCollections(detached.academyContent, [a.id]).featuredContentIds, [])
  })
  check('detaching a trail clears editorial references but hiding preserves them', () => {
    const [a, b] = catalog.getTrails()
    const initial = collections.updateAcademyCollection({ components: [] }, 'featuredTrailIds', [a.id])
    const withGrid = collections.updateAcademyCollection(initial, 'gridTrailIds', [b.id])
    const hidden = collections.updateAcademyTrailLinks(withGrid, [{ trailId: a.id, visible: false }, { trailId: b.id, visible: true }])
    assert.deepEqual(hidden.academyContent.featuredTrailIds, [a.id])
    assert.deepEqual(hidden.academyContent.gridTrailIds, [b.id])
    const detached = collections.updateAcademyTrailLinks(hidden, [{ trailId: b.id, visible: true }])
    assert.deepEqual(detached.academyContent.featuredTrailIds, [])
    assert.deepEqual(detached.academyContent.gridTrailIds, [b.id])
    assert.deepEqual(detached.academyTrails, [{ trailId: b.id, visible: true }])
  })
  check('the library modal confirms contents and trails in a single config write', () => {
    const [content] = catalog.getContents()
    const [trail] = catalog.getTrails()
    // Mirrors the Salvar handler: trails first, then contents, over the same base.
    const saved = collections.updateAcademyContentLinks(
      collections.updateAcademyTrailLinks({ components: [] }, [{ trailId: trail.id, visible: true }]),
      [{ contentId: content.id, visible: true }],
    )
    assert.deepEqual(saved.academyContents, [{ contentId: content.id, visible: true }])
    assert.deepEqual(saved.academyTrails, [{ trailId: trail.id, visible: true }])
    const cleared = collections.updateAcademyContentLinks(collections.updateAcademyTrailLinks(saved, []), [])
    assert.deepEqual(cleared.academyContents, [])
    assert.deepEqual(cleared.academyTrails, [])
  })
  check('clearing a section title falls back to the default copy instead of an empty string', () => {
    const key = 'destaques.title'
    const edited = { [key]: 'Em alta agora' }
    assert.equal(hiddenText.resolveCopy(edited, key, 'Conteúdos em Destaque'), 'Em alta agora')
    // Restaurar padrão apaga a chave · gravar '' deixaria o título vazio para sempre.
    const restored = { ...edited }
    delete restored[key]
    assert.equal(hiddenText.resolveCopy(restored, key, 'Conteúdos em Destaque'), 'Conteúdos em Destaque')
    assert.equal(hiddenText.resolveCopy({ [key]: '' }, key, 'Conteúdos em Destaque'), '')
  })
  check('the academy showcase keeps the design system sidebar instead of a local copy', () => {
    const landing = readFileSync(new URL('../src/modules/admin/treinamento/universidade/components/university-landing.tsx', import.meta.url), 'utf8')
    const inspectorCss = readFileSync(new URL('../src/modules/admin/treinamento/universidade/components/studio/canvas/SectionCopyEditor.module.css', import.meta.url), 'utf8')
    assert.ok(landing.includes('sidebarEyebrow={sidebarEyebrow}'), 'AcademyShowcase must render its own sidebar')
    assert.ok(!landing.includes('sidebarEyebrow={null}'), 'disabling the sidebar misaligns the section by the width of a local nav column')
    assert.ok(!landing.includes('showcaseShell'), 'no local grid wrapper around AcademyShowcase')
    assert.ok(!/\.showcase(Shell|Nav|List|Option)/.test(inspectorCss), 'no local CSS reimplementing the package sidebar')
  })
  check('trails are explicitly featured, linked and ordered independently', () => {
    const [a, b] = catalog.getTrails()
    const initial = collections.updateAcademyCollection({ components: [] }, 'featuredTrailIds', [b.id, a.id])
    const resolved = collections.getAcademyCollections(initial.academyContent, [], [a.id, b.id])
    assert.deepEqual(resolved.featuredTrailIds, [b.id, a.id])
    assert.deepEqual(resolved.gridTrailIds, [])
    const grid = collections.updateAcademyCollection(initial, 'gridTrailIds', [a.id])
    assert.deepEqual(collections.getAcademyCollections(grid.academyContent, [], [a.id, b.id]).gridTrailIds, [a.id])
  })
  check('editorial choices survive saving and do not change published snapshots', () => {
    const [a, b] = catalog.getContents()
    const config = collections.updateAcademyCollection({ components: [] }, 'featuredContentIds', [b.id, a.id])
    const page = persistence.createAcademy('Curadoria', config)
    assert.deepEqual(persistence.loadAcademy(page.id).config.academyContent.featuredContentIds, [b.id, a.id])
    persistence.publishAcademy(page)
    const changed = collections.updateAcademyCollection(config, 'featuredContentIds', [])
    persistence.saveAcademy({ ...persistence.loadAcademy(page.id), config: changed })
    assert.deepEqual(persistence.loadAcademy(page.id).config.academyContent.featuredContentIds, [])
    assert.deepEqual(persistence.loadPublishedAcademy(page.id).config.academyContent.featuredContentIds, [b.id, a.id])
  })

  check('duration formats and accent-insensitive search', () => {
    for (const [value, expected] of [['1.6h', 96], ['1,5h', 90], ['1h 30min', 90], ['45 MIN', 45], ['—', null], ['invalid', null]]) assert.equal(filters.durationMinutes(value), expected)
    assert.equal(filters.normalizeSearch(' Liderança '), 'lideranca')
  })
  check('selection outside filtered results is preserved', () => {
    assert.deepEqual(filters.mergeFilteredSelection(['a', 'b'], ['b', 'c'], ['c']), ['a', 'c'])
    assert.deepEqual(filters.mergeFilteredSelection(['a', 'b'], ['b'], []), ['a'])
  })
  check('navigation does not materialize seeds', () => {
    const pages = library.getAcademyPages()
    assert.ok(pages.length > 1)
    assert.equal(persistence.loadAllAcademies().length, 0)
    assert.equal(new Set(pages.map((page) => page.id)).size, pages.length)
  })
  check('legacy id and slug resolve a single page', () => {
    const seed = library.getAcademyLibrary()[0]
    persistence.saveAcademy({ id: seed.id, name: 'Legacy edit', status: 'draft', createdAt: '', updatedAt: '', config: { components: [] } })
    assert.equal(library.getAcademyPages().filter((page) => [seed.slug, seed.id].includes(page.id)).length, 1)
    assert.equal(persistence.loadAcademy(seed.slug).name, 'Legacy edit')
  })
  check('removing seed does not recreate it in menus or showcase', () => {
    persistence.deleteAcademy('lideranca')
    assert.equal(library.getAcademyLibrary().some((academy) => academy.slug === 'lideranca'), false)
    assert.equal(persistence.ensureAcademyFromCatalog('lideranca'), null)
    assert.equal(showcase.resolveShowcaseSource('lideranca'), null)
  })
  check('explicit empty collections stay empty', () => {
    assert.deepEqual(ordered.trailsFromIds([]), [])
    assert.deepEqual(ordered.gridTrailsFromIds([]), [])
    assert.deepEqual(ordered.contentsFromIds([]), [])
    assert.deepEqual(ordered.academiesFromShowcaseIds([]), [])
    assert.deepEqual(ordered.buildLandingOrderedMap({ comercial: [] }).comercial, [])
    assert.deepEqual(ordered.trailsFromIds(['missing']), [])
  })
  check('duplicate does not implicitly grant access or copy publication', () => {
    const source = persistence.createAcademy('Original', { components: [] })
    persistence.publishAcademy(source)
    const copy = persistence.duplicateAcademy(source.id)
    assert.equal(copy.status, 'draft')
    assert.equal(copy.audience.configured, false)
    assert.equal(audience.countEligible(copy.audience), 0)
    assert.equal(persistence.loadVersions(copy.id).length, 0)
    assert.throws(() => persistence.publishAcademy(copy), /público/)
    const withAudience = persistence.duplicateAcademy(source.id, { copyAudience: true })
    assert.equal(withAudience.audience.mode, 'all')
  })
  check('published snapshot is independent of draft and includes identity', () => {
    const source = persistence.createAcademy('Published name', { components: [], landing: { heroTitle: 'Published title' } })
    persistence.publishAcademy(source)
    const draft = persistence.loadAcademy(source.id)
    persistence.saveAcademy({ ...draft, name: 'Draft name', config: { components: [], landing: { heroTitle: 'Draft title' } } })
    const published = persistence.loadPublishedAcademy(source.id)
    assert.equal(published.name, 'Published name')
    assert.equal(published.config.landing.heroTitle, 'Published title')
  })
  check('publication failure preserves previous draft and version count', () => {
    const source = persistence.createAcademy('Original', { components: [] })
    const before = localStorage.getItem('studio-academies')
    failWrites = true
    assert.throws(() => persistence.publishAcademy(source), /quota/)
    failWrites = false
    assert.equal(localStorage.getItem('studio-academies'), before)
    assert.equal(persistence.loadVersions(source.id).length, 0)
    assert.equal(persistence.loadAcademy(source.id).status, 'draft')
  })
  check('catalog propagates save failure and preserves content', () => {
    const source = catalog.getContents()[0]
    failWrites = true
    assert.throws(() => catalog.saveContent({ ...source, title: 'Unsaved' }), /quota/)
    failWrites = false
    assert.equal(catalog.getContents()[0].title, source.title)
  })
  check('undo and redo restore identity and configuration together', () => {
    const initial = { identity: { name: 'Original' }, config: { title: 'Original title' } }
    const changed = { identity: { name: 'Changed', thumbnail: 'image.png' }, config: { title: 'Changed title' } }
    const state = history.pushState(history.createUndoState(initial), changed)
    assert.deepEqual(history.undo(state).present, initial)
    assert.deepEqual(history.redo(history.undo(state)).present, changed)
    assert.equal(history.canRedo(history.pushState(history.undo(state), initial)), false)
  })
  check('audience combines dimensions and explicit individual inclusions', () => {
    const person = { id: 'person-a', cargo: 'Líder', area: 'Vendas' }
    const rules = { mode: 'segmented', filters: { cargo: ['Líder', 'Analista'], area: ['Vendas'] } }
    assert.equal(audience.isEligible(person, rules), true)
    assert.equal(audience.isEligible({ ...person, area: 'Produto' }, rules), false)
    assert.equal(audience.isEligible({ ...person, area: 'Produto' }, { ...rules, includedPersonIds: [person.id] }), true)
    assert.equal(audience.isEligible(person, { ...rules, configured: false, includedPersonIds: [person.id] }), false)
  })
  check('empty academy links do not expose demo categories', () => {
    assert.deepEqual(categories.getEditableAcademyCategories([]), [])
    assert.ok(categories.getEditableAcademyCategories().length > 0)
  })
  check('published library excludes draft-only academies', () => {
    const source = persistence.createAcademy('Published academy', { components: [] })
    persistence.createAcademy('Draft only', { components: [] })
    persistence.publishAcademy(source)
    const visible = library.getAcademyLibrary('published')
    assert.equal(visible.length, 1)
    assert.equal(visible[0].name, 'Published academy')
  })
  check('restoring a version restores identity as a draft', () => {
    const source = persistence.createAcademy('Original', { components: [] })
    persistence.publishAcademy(source)
    persistence.saveAcademy({ ...persistence.loadAcademy(source.id), name: 'Changed' })
    const version = persistence.loadVersions(source.id)[0]
    const restored = persistence.restoreVersion(source.id, version.id)
    assert.equal(restored.name, 'Original')
    assert.equal(restored.status, 'draft')
    assert.equal(persistence.loadVersions(source.id).length, 1)
  })
  console.log(`${checks} regression checks passed.`)
} finally {
  await server.close()
}
