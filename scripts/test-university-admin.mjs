import assert from 'node:assert/strict'
import { createServer } from 'vite'
const storage = new Map()
globalThis.window = new EventTarget()
globalThis.localStorage = {
  getItem: (k) => storage.get(k) ?? null,
  setItem: (k, v) => storage.set(k, v),
  removeItem: (k) => storage.delete(k),
}
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
})
let checks = 0
const check = (name, fn) => {
  fn()
  checks++
  console.log('PASS', name)
}
try {
  const base = '/src/modules/admin/treinamento/universidade/lib/studio/'
  const r = await server.ssrLoadModule(base + 'university-reporting.ts')
  const o = await server.ssrLoadModule(base + 'university-operations.ts')
  const c = await server.ssrLoadModule(base + 'university-categories.ts')
  const p = await server.ssrLoadModule(base + 'studio-persistence.ts')
  const catalog = await server.ssrLoadModule(base + 'catalog-persistence.ts')
  const today = '2026-09-15',
    data = r.loadUniversityReports(today),
    f = r.monthRange(3, today),
    s = r.reportScope(data, f)
  check('first opening is populated without writing drafts', () => {
    assert.ok(s.metrics.participants > 0)
    assert.ok(s.metrics.hours > 0)
    assert.ok(s.cost > 0)
    assert.ok(s.presences.length > 0)
    assert.equal(storage.size, 0)
  })
  check('fixtures are deterministic', () =>
    assert.deepEqual(r.loadUniversityReports(today), data)
  )
  check('default range includes the current month and previous two', () =>
    assert.deepEqual(f, { start: '2026-07-01', end: today })
  )
  check('monthly hours reconcile with overview', () =>
    assert.ok(
      Math.abs(
        r
          .reportingMonths(data, f)
          .reduce((n, m) => n + m.scope.metrics.hours, 0) - s.metrics.hours
      ) < 1e-8
    )
  )
  check('monthly costs and presences reconcile', () => {
    const months = r.reportingMonths(data, f)
    assert.equal(
      months.reduce((n, m) => n + m.scope.cost, 0),
      s.cost
    )
    assert.equal(
      months.reduce((n, m) => n + m.scope.presences.length, 0),
      s.presences.length
    )
  })
  check('failure uses assessment denominator', () =>
    assert.equal(s.failureRate, (s.failed / s.assessments.length) * 100)
  )
  check('mandatory completion uses only mandatory enrollments', () =>
    assert.equal(
      s.mandatoryRate,
      (s.mandatoryCompleted / s.mandatoryTotal) * 100
    )
  )
  check(
    'available hours are catalogue duration, distinct from realized hours',
    () => {
      assert.equal(
        s.availableHours,
        s.catalog.reduce((n, c) => n + c.minutes, 0) / 60
      )
      assert.notEqual(s.availableHours, s.metrics.hours)
    }
  )
  check('all enrollments reference existing people/content/academies', () => {
    for (const a of data.learning.assignments) {
      assert.ok(data.learning.people.some((p) => p.id === a.personId))
      assert.ok(data.catalog.some((c) => c.id === a.contentId))
      assert.ok(
        a.academyIds.every((id) =>
          data.learning.academies.some((c) => c.id === id)
        )
      )
    }
  })
  check('enrollments never precede publication', () => {
    for (const a of data.learning.assignments)
      assert.ok(
        a.assignedAt >=
          data.catalog.find((c) => c.id === a.contentId).publishedAt
      )
  })
  check('event deduplication covers grades costs and attendance', () => {
    const duplicate = {
      ...data,
      assessments: [...data.assessments, ...data.assessments],
      costs: [...data.costs, ...data.costs],
      presences: [...data.presences, ...data.presences],
    }
    const b = r.reportScope(duplicate, f)
    assert.equal(b.cost, s.cost)
    assert.equal(b.failureRate, s.failureRate)
    assert.deepEqual(b.presences, s.presences)
  })
  check('content report hours reconcile with overview', () =>
    assert.ok(
      Math.abs(
        r
          .reportTable(data, f, 'conteudos')
          .rows.reduce((n, row) => n + row.hours, 0) - s.metrics.hours
      ) < 1e-8
    )
  )
  check('complete report costs reconcile with overview', () =>
    assert.equal(
      r
        .reportTable(data, f, 'completo')
        .rows.reduce((n, row) => n + row.cost, 0),
      s.cost
    )
  )
  check('attendance report equals attendance ledger', () =>
    assert.equal(
      r
        .reportTable(data, f, 'presenciais')
        .rows.filter((x) => x.status === 'Presente').length,
      s.presences.filter((p) => p.present).length
    )
  )
  check('each report has a distinct schema', () => {
    assert.equal(
      new Set(
        r.REPORTS.map(([id]) =>
          r
            .reportTable(data, f, id)
            .fields.map((f) => f.key)
            .join(',')
        )
      ).size,
      8
    )
  })
  check('academy table rows agree with academy scopes', () => {
    for (const row of r.reportTable(data, f, 'academias').rows) {
      const scope = r.reportScope(data, { ...f, academyId: row.id })
      assert.equal(row.hours, scope.metrics.hours)
      assert.equal(row.completion, scope.metrics.completion)
    }
  })
  check('unknown academy never falls back to aggregate', () => {
    const z = r.reportScope(data, { ...f, academyId: 'missing' })
    assert.equal(z.metrics.hours, 0)
    assert.equal(z.failureRate, null)
    assert.equal(z.cost, 0)
  })
  check('period with no records has no fabricated percentages', () => {
    const z = r.reportScope(data, { start: '2020-01-01', end: '2020-01-31' })
    assert.equal(z.metrics.assigned, 0)
    assert.equal(z.failureRate, null)
    assert.equal(z.mandatoryRate, null)
    assert.equal(z.cost, 0)
  })
  check('CSV uses selected fields, rows and interval', () => {
    const table = r.reportTable(data, f, 'conteudos')
    const fields = table.fields.slice(0, 2),
      rows = table.rows.slice(0, 1)
    const csv = r.reportCsv('Teste', fields, rows, f, 'Academia A')
    assert.ok(csv.includes('Academia A'))
    assert.ok(csv.includes(f.start))
    assert.ok(csv.includes(rows[0].name))
    assert.ok(!csv.includes('Horas realizadas'))
    assert.equal(csv.split('\r\n').length, 4)
  })
  check('CSV neutralizes formulas and escapes quotes', () => {
    const csv = r.reportCsv(
      'Teste',
      [{ key: 'name', label: 'Nome' }],
      [{ id: 'x', name: '=A1;"teste"' }],
      f,
      'Todas'
    )
    assert.ok(csv.includes("'=A1;"))
    assert.ok(csv.includes('""teste""'))
  })
  check('operations seed does not write storage', () => {
    o.loadOperations(today)
    assert.equal(storage.size, 0)
  })
  const state = o.loadOperations(today),
    pending = state.approvals[0]
  check('return requires a justification', () =>
    assert.throws(() => o.reviewApproval(state, pending.id, 'Devolvida', ' '))
  )
  check('approve is immutable and cannot be repeated', () => {
    const next = o.reviewApproval(state, pending.id, 'Aprovada')
    assert.equal(state.approvals[0].status, 'Pendente')
    assert.equal(next.approvals[0].status, 'Aprovada')
    assert.throws(() => o.reviewApproval(next, pending.id, 'Aprovada'))
  })
  check('return retains reason and persists in isolated namespace', () => {
    const next = o.reviewApproval(
      state,
      pending.id,
      'Devolvida',
      'Ajustar objetivos'
    )
    o.saveOperations(next)
    assert.deepEqual(o.loadOperations(today), next)
    assert.deepEqual([...storage.keys()], [o.OPERATIONS_KEY])
    assert.equal(next.approvals[0].reason, 'Ajustar objetivos')
  })
  check('class edits survive reload without changing drafts', () => {
    const next = {
      ...state,
      classes: state.classes.map((c, i) =>
        i ? c : { ...c, name: 'Turma revisada' }
      ),
    }
    o.saveOperations(next)
    assert.equal(o.loadOperations(today).classes[0].name, 'Turma revisada')
    assert.equal(p.loadUniversity(), null)
  })
  check('malformed demo storage safely falls back', () => {
    storage.set(o.OPERATIONS_KEY, '{invalid')
    assert.deepEqual(o.loadOperations(today), state)
  })
  check('automatic groups are separate from editorial categories', () => {
    const categories = c.defaultUniversityCategories()
    assert.equal(categories.filter((c) => c.automatic).length, 5)
    assert.ok(categories.some((c) => !c.automatic))
  })
  check('favorites and ongoing rows use learner activity', () => {
    const contents = catalog.getContents(),
      categories = c.defaultUniversityCategories(),
      id = contents[0].id
    assert.equal(
      c.categoryContents(
        categories.find((c) => c.id === 'favorites'),
        contents,
        { started: [], favorites: [id], enrolled: [] }
      )[0].id,
      id
    )
    assert.equal(
      c.categoryContents(
        categories.find((c) => c.id === 'continue'),
        contents,
        { started: [], favorites: [], enrolled: [] }
      ).length,
      0
    )
  })
  check(
    'category edits do not overwrite an existing published snapshot',
    () => {
      const u = p.ensureUniversityExists()
      const categories = c.defaultUniversityCategories()
      const draft = {
        ...u,
        audience: { mode: 'all', filters: {} },
        config: {
          ...u.config,
          landing: { ...u.config.landing, adminCategories: categories },
        },
      }
      p.publishAcademy(draft)
      const copy = structuredClone(p.loadUniversity())
      copy.config.landing.adminCategories[0].visible = false
      p.saveAcademy(copy)
      assert.equal(
        p.loadUniversity().config.landing.adminCategories[0].visible,
        false
      )
      assert.equal(
        p.loadPublishedAcademy(u.id).config.landing.adminCategories[0].visible,
        true
      )
    }
  )
  check('editorial categories can explicitly have no contents', () => {
    const category = c.defaultUniversityCategories().find((c) => !c.automatic)
    assert.deepEqual(
      c.categoryContents(
        { ...category, contentIds: [] },
        catalog.getContents(),
        { started: [], favorites: [], enrolled: [] }
      ),
      []
    )
  })
  console.log(checks + ' university admin checks passed.')
} finally {
  await server.close()
}
