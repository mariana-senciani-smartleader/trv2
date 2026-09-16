import assert from 'node:assert/strict'
import { createServer } from 'vite'

const storage = new Map()
globalThis.window = new EventTarget()
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
}
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
try {
  const base = '/src/modules/admin/treinamento/universidade/lib/studio/'
  const { loadUniversityReports, reportScope, monthRange } = await server.ssrLoadModule(base + 'university-reporting.ts')
  const { teachingView } = await server.ssrLoadModule(base + 'university-teaching.ts')
  const { resolveUcStudioRoute, resolveUcSubNavFromPath } = await server.ssrLoadModule('/src/config/navigation/uc-studio-routes.ts')
  const data = loadUniversityReports('2026-09-15'), filter = monthRange(3, '2026-09-15')
  let checks = 0
  function check(name, run) { run(); checks++; console.log('PASS', name) }
  for (const mode of ['reacao', 'eficacia', 'facilitador']) {
    check(mode + ': populated, deterministic and read-only', () => {
      const view = teachingView(data, filter, mode)
      assert.ok(view.rows.length > 0)
      assert.deepEqual(view.rows, teachingView(data, filter, mode).rows)
      assert.equal(storage.size, 0)
    })
  }
  for (const f of [filter, { ...filter, academyId: data.learning.academies[0].id }, { start: '2026-09-01', end: '2026-09-15' }]) {
    check('assessments reconcile with overview and details: ' + JSON.stringify(f), () => {
      const view = teachingView(data, f, 'reacao'), scope = reportScope(data, f)
      assert.equal(view.responseCount, scope.assessments.length)
      assert.equal(view.reaction, scope.reaction)
      assert.equal(view.rows.reduce((n, row) => n + row.responses, 0), view.responseCount)
      assert.equal(view.rows.flatMap(row => view.details(row.id)).length, view.responseCount)
      assert.equal(new Set(view.rows.flatMap(row => view.details(row.id)).map(row => row.id)).size, view.responseCount)
      assert.equal(view.approved, 100 * scope.assessments.filter(a => a.score >= 70).length / scope.assessments.length)
    })
  }
  check('facilitator assignment uniquely partitions scoped catalog', () => {
    const view = teachingView(data, filter, 'facilitador')
    const details = view.rows.flatMap(row => view.details(row.id))
    assert.equal(details.length, reportScope(data, filter).catalog.length)
    assert.equal(new Set(details.map(row => row.id)).size, details.length)
    assert.equal(details.reduce((n, row) => n + row.present, 0), reportScope(data, filter).presences.filter(p => p.present).length)
  })
  check('empty periods have no fabricated percentage', () => {
    const view = teachingView(data, { start: '2020-01-01', end: '2020-01-31' }, 'eficacia')
    assert.equal(view.responseCount, 0)
    assert.equal(view.approved, null)
    assert.equal(view.score, null)
    assert.equal(view.reaction, null)
    assert.deepEqual(view.details('missing'), [])
  })
  for (const [id, tab, sub] of [['trilhas', 'trilhas', null], ['tr-reacao', 'avaliacoes', 'reacao'], ['tr-eficacia', 'avaliacoes', 'eficacia'], ['facilitador', 'facilitador', null]]) {
    check(id + ': menu and URL roundtrip stay in Studio', () => {
      const url = new URL(resolveUcStudioRoute(id), 'http://localhost')
      assert.equal(url.pathname, '/studio')
      assert.equal(url.searchParams.get('tab'), tab)
      if (sub) assert.equal(url.searchParams.get('sub'), sub)
      assert.equal(resolveUcSubNavFromPath(url.pathname, url.search), id)
    })
  }
  check('legacy trail route selects same admin navigation', () => assert.equal(resolveUcSubNavFromPath('/studio/trilhas'), 'trilhas'))
  console.log(`${checks} checks passed`)
} finally { await server.close() }
