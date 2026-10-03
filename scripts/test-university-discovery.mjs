import assert from 'node:assert/strict'
import { createServer } from 'vite'
const storage = new Map()
globalThis.window = new EventTarget()
globalThis.localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) }
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
try {
  const base = '/src/modules/admin/treinamento/universidade/lib/studio/'
  const discovery = await server.ssrLoadModule(base + 'university-discovery.ts')
  const persistence = await server.ssrLoadModule(base + 'studio-persistence.ts')
  let checks = 0
  const check = (name, run) => { run(); checks++; console.log('PASS', name) }
  check('first admin visit offers discovery without writing data', () => {
    assert.equal(discovery.universityDiscoveryVisible(), true)
    assert.equal(storage.size, 0)
  })
  check('opening onboarding without a university creates only an in-memory draft', () => {
    const draft = discovery.universityWizardDraft()
    assert.equal(draft.id, persistence.UNIVERSITY_ID)
    assert.equal(draft.status, 'draft')
    assert.equal(persistence.loadUniversity(), null)
    assert.equal(storage.size, 0)
  })
  const saved = { ...discovery.universityWizardDraft(), name: 'Universidade preservada', config: { components: [], landing: { heroTitle: 'Conteúdo salvo' } } }
  persistence.saveAcademy(saved)
  check('trial uses an independent copy and does not overwrite saved university', () => {
    const before = new Map(storage)
    const trial = discovery.universityWizardDraft()
    trial.name = 'Nome no teste'
    trial.config.landing.heroTitle = 'Outro template'
    assert.deepEqual(persistence.loadUniversity(), saved)
    assert.deepEqual(storage, before)
  })
  check('discovery dismissal persists separately from editor data', () => {
    discovery.dismissUniversityDiscovery()
    assert.equal(discovery.universityDiscoveryVisible(), false)
    assert.deepEqual(persistence.loadUniversity(), saved)
  })
  check('restricted storage does not break first visit', () => {
    globalThis.localStorage = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
    assert.equal(discovery.universityDiscoveryVisible(), true)
    assert.doesNotThrow(discovery.dismissUniversityDiscovery)
  })
  console.log(`${checks} checks passed`)
} finally { await server.close() }
