import assert from 'node:assert/strict'
import { createServer } from 'vite'

const storage = new Map()
globalThis.window = new EventTarget()
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
}
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
})
let checks = 0
const check = (name, test) => {
  test()
  checks++
  console.log('PASS', name)
}
try {
  const base = '/src/modules/admin/treinamento/universidade/lib/studio/'
  const {
    learningMetrics,
    learningRows,
    learningTrend,
    learningCsv,
    periodRange,
    safeAdminReturn,
  } = await server.ssrLoadModule(base + 'learning-analytics.ts')
  const { loadLearningDemo } = await server.ssrLoadModule(
    base + 'learning-demo.ts'
  )
  const persistence = await server.ssrLoadModule(base + 'studio-persistence.ts')
  const catalog = await server.ssrLoadModule(base + 'catalog-persistence.ts')
  const routes = await server.ssrLoadModule(
    '/src/config/navigation/uc-studio-routes.ts'
  )
  const filter = { start: '2026-09-01', end: '2026-09-15' }
  const data = {
    academies: [
      {
        id: 'a',
        name: 'Academia A',
        status: 'published',
        contentIds: ['c'],
        eligiblePersonIds: ['p1', 'p2'],
      },
      {
        id: 'b',
        name: 'Academia B',
        status: 'draft',
        contentIds: ['c', 'd'],
        eligiblePersonIds: ['p1', 'p3', 'p4'],
      },
      {
        id: 'empty',
        name: 'Sem atividade',
        status: 'draft',
        contentIds: [],
        eligiblePersonIds: ['p5'],
      },
      {
        id: 'zero',
        name: 'Sem público',
        status: 'draft',
        contentIds: [],
        eligiblePersonIds: [],
      },
    ],
    people: [1, 2, 3, 4, 5].map((n) => ({
      id: 'p' + n,
      name: 'Pessoa ' + n,
      area: 'Equipe',
    })),
    contents: [
      { id: 'c', name: 'Conteúdo C' },
      { id: 'd', name: 'Conteúdo D' },
    ],
    assignments: [
      {
        id: 'shared',
        academyIds: ['a', 'b'],
        personId: 'p1',
        contentId: 'c',
        assignedAt: '2026-09-01',
        completedAt: '2026-09-10',
        sessions: [
          { id: 's1', at: '2026-09-01', seconds: 3600 },
          { id: 's2', at: '2026-09-15', seconds: 1800 },
        ],
      },
      {
        id: 'inactive',
        academyIds: ['a'],
        personId: 'p2',
        contentId: 'c',
        assignedAt: '2026-09-03',
        sessions: [],
      },
      {
        id: 'older',
        academyIds: ['b'],
        personId: 'p3',
        contentId: 'd',
        assignedAt: '2026-08-01',
        completedAt: '2026-09-12',
        sessions: [
          { id: 's3', at: '2026-09-12', seconds: 7200 },
          { id: 'old', at: '2026-08-31', seconds: 9999 },
          { id: 'future', at: '2026-09-16', seconds: 9999 },
        ],
      },
    ],
  }
  check(
    'consolidated counts unique people and cohort assignments, not academy sums',
    () => {
      assert.deepEqual(learningMetrics(data, filter), {
        participants: 2,
        eligible: 5,
        participation: 40,
        assigned: 2,
        completed: 1,
        completion: 50,
        hours: 3.5,
      })
      const rows = learningRows(data, filter, 'academias')
      assert.equal(rows[0].participants + rows[1].participants, 3)
      assert.equal(rows[0].hours + rows[1].hours, 5)
    }
  )
  check(
    'academy details and comparison rows use identical calculations',
    () => {
      const result = learningMetrics(data, { ...filter, academyId: 'a' })
      assert.deepEqual(result, {
        participants: 1,
        eligible: 2,
        participation: 50,
        assigned: 2,
        completed: 1,
        completion: 50,
        hours: 1.5,
      })
      const { id, name, status, ...row } = learningRows(
        data,
        filter,
        'academias'
      )[0]
      assert.deepEqual(row, result)
    }
  )
  check(
    'percentages recalculate their denominators, never average percentages',
    () => {
      const metrics = learningMetrics(data, filter)
      const rows = learningRows(data, filter, 'academias')
      assert.notEqual(
        metrics.participation,
        (rows[0].participation + rows[1].participation) / 2
      )
      assert.equal(
        learningMetrics(data, { ...filter, academyId: 'b' }).completion,
        100
      )
    }
  )
  check(
    'inclusive dates exclude older/future sessions but include older assignments activity',
    () => {
      assert.equal(
        learningMetrics(data, { start: '2026-09-15', end: '2026-09-15' }).hours,
        0.5
      )
      assert.equal(
        learningMetrics(data, { start: '2026-09-12', end: '2026-09-12' })
          .participants,
        1
      )
      assert.equal(
        learningMetrics(data, { start: '2026-09-12', end: '2026-09-12' })
          .completion,
        null
      )
    }
  )
  check('no activity and no denominator are different states', () => {
    assert.equal(
      learningMetrics(data, { ...filter, academyId: 'empty' }).participation,
      0
    )
    assert.equal(
      learningMetrics(data, { ...filter, academyId: 'empty' }).completion,
      null
    )
    assert.equal(
      learningMetrics(data, { ...filter, academyId: 'zero' }).participation,
      null
    )
    assert.equal(
      learningMetrics(data, { start: '2025-01-01', end: '2025-01-30' })
        .participants,
      0
    )
  })
  check('replayed assignment and session records are deduplicated', () => {
    const copy = structuredClone(data)
    copy.assignments.push(structuredClone(copy.assignments[0]))
    copy.assignments[0].sessions.push(
      structuredClone(copy.assignments[0].sessions[0])
    )
    assert.deepEqual(
      learningMetrics(copy, filter),
      learningMetrics(data, filter)
    )
  })
  check('removed content links and audience exclusions remove activity', () => {
    const copy = structuredClone(data)
    copy.academies[0].contentIds = []
    copy.academies[1].eligiblePersonIds = ['p4']
    assert.equal(learningMetrics(copy, filter).participants, 0)
    assert.equal(learningMetrics(copy, filter).hours, 0)
  })
  check('unknown academy does not fall back to global numbers', () => {
    assert.equal(
      learningMetrics(data, { ...filter, academyId: 'missing' }).eligible,
      0
    )
    assert.equal(
      learningRows(data, { ...filter, academyId: 'missing' }, 'academias')
        .length,
      0
    )
  })
  check(
    'person and content drilldowns reconcile with consolidated time',
    () => {
      for (const dimension of ['pessoas', 'conteudos']) {
        const rows = learningRows(data, filter, dimension)
        assert.equal(
          rows.reduce((sum, row) => sum + row.hours, 0),
          learningMetrics(data, filter).hours
        )
        assert.equal(
          rows.reduce((sum, row) => sum + row.assigned, 0),
          learningMetrics(data, filter).assigned
        )
      }
    }
  )
  check('chart uses the same date bounds and active people definition', () => {
    const trend = learningTrend(data, filter)
    assert.equal(trend.length, 15)
    assert.equal(trend[0].participants, 1)
    assert.equal(trend[11].participants, 1)
    assert.equal(trend[14].participants, 1)
    assert.equal(
      learningTrend(data, { ...filter, academyId: 'empty' }).every(
        (d) => d.participants === 0
      ),
      true
    )
  })
  check('period includes exactly 30 days across month boundaries', () => {
    assert.deepEqual(periodRange(30, '2026-09-15'), {
      start: '2026-08-17',
      end: '2026-09-15',
    })
  })
  check(
    'CSV respects supplied filtered order, precision, dates and no-base values',
    () => {
      const rows = learningRows(data, filter, 'academias')
        .filter((r) => ['a', 'empty'].includes(r.id))
        .reverse()
      const csv = learningCsv(rows, filter, 'Recorte selecionado')
      assert.ok(csv.startsWith('\uFEFF'))
      assert.ok(csv.includes('"2026-09-01";"Fim";"2026-09-15"'))
      assert.ok(
        csv.includes(
          '"Academia A";"published";"1";"2";"50.0";"2";"1";"50.0";"1.5"'
        )
      )
      assert.ok(csv.includes('"Sem base"'))
      assert.ok(!csv.includes('Academia B'))
      assert.ok(csv.indexOf('Sem atividade') < csv.indexOf('Academia A'))
    }
  )
  check('CSV escapes quotes and spreadsheet formulas in user names', () => {
    const row = {
      ...learningRows(data, filter, 'academias')[0],
      name: '=HYPERLINK("url")',
    }
    assert.ok(learningCsv([row], filter, 'a').includes('=HYPERLINK(""url"")'))
    assert.ok(learningCsv([row], filter, 'a').includes("'=HYPERLINK"))
  })
  check('demo is deterministic and never changes saved storage', () => {
    const before = [...storage]
    assert.deepEqual(
      loadLearningDemo('2026-09-15'),
      loadLearningDemo('2026-09-15')
    )
    assert.deepEqual([...storage], before)
  })
  check(
    'demo follows saved content links and audience without changing drafts',
    () => {
      const contentId = catalog.getContents().find((c) => c.visible).id
      const draft = {
        id: 'lideranca',
        name: 'Liderança de teste',
        status: 'draft',
        createdAt: '',
        updatedAt: '',
        audience: { mode: 'all', filters: {} },
        config: {
          components: [],
          academyContents: [{ contentId, visible: true }],
        },
      }
      persistence.saveAcademy(draft)
      const before = [...storage]
      const demo = loadLearningDemo('2026-09-15')
      assert.ok(
        learningMetrics(demo, periodRange(90, '2026-09-15')).participants > 0
      )
      assert.deepEqual(loadLearningDemo('2026-09-15'), demo)
      assert.deepEqual([...storage], before)
      persistence.saveAcademy({
        ...draft,
        config: { components: [], academyContents: [] },
      })
      assert.equal(
        learningMetrics(loadLearningDemo('2026-09-15'), {
          ...periodRange(90, '2026-09-15'),
          academyId: 'lideranca',
        }).assigned,
        0
      )
      storage.clear()
    }
  )
  check(
    'navigation aliases share canonical tabs and legacy analytics route',
    () => {
      assert.equal(
        routes.resolveUcStudioRoute('tr-relatorios'),
        '/studio?tab=resultados&sub=relatorios'
      )
      assert.equal(
        routes.resolveUcStudioRoute('tr-overview'),
        routes.resolveUcStudioRoute('uc-universidade')
      )
      assert.equal(
        routes.resolveUcSubNavFromPath('/studio/academy/a/analytics'),
        'tr-relatorios'
      )
      assert.equal(
        routes.resolveUcSubNavFromPath(
          '/studio/academy/a/analytics',
          '?sub=overview'
        ),
        'tr-overview'
      )
      assert.equal(
        routes.resolveUcSubNavFromPath('/studio/conteudos', '?sub=categorias'),
        'tr-categorias'
      )
      assert.equal(
        routes.resolveUcSubNavFromPath('/studio', '?tab=academias'),
        'uc-academias'
      )
      assert.equal(
        routes.resolveUcSubNavFromPath('/studio', '?tab=configuracoes'),
        'uc-configuracoes'
      )
    }
  )
  check(
    'editor return preserves report query and rejects external destinations',
    () => {
      const url = '/studio?tab=relatorios&period=7&academy=a&q=nome'
      assert.equal(safeAdminReturn(url), url)
      assert.equal(
        safeAdminReturn('/studio/academy/a/analytics?period=90'),
        '/studio/academy/a/analytics?period=90'
      )
      for (const value of [
        'https://example.com',
        '//example.com',
        '/studio/../other',
        '/studio-other',
        '/login',
      ])
        assert.equal(safeAdminReturn(value), null)
    }
  )
  console.log(checks + ' learning analytics checks passed.')
} finally {
  await server.close()
}
