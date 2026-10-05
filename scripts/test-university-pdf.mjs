import assert from 'node:assert/strict'
import { writeFile, mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
globalThis.window = new EventTarget()
globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
}
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
})
try {
  const base = '/src/modules/admin/treinamento/universidade/'
  const { loadUniversityReports, monthRange } = await server.ssrLoadModule(
    base + 'lib/studio/university-reporting.ts'
  )
  const { buildUniversityPdf } = await server.ssrLoadModule(
    base + 'components/studio/admin/university-pdf.tsx'
  )
  const data = loadUniversityReports('2026-09-15')
  const blob = await buildUniversityPdf(
    data,
    { ...monthRange(3, '2026-09-15'), academyId: 'lideranca' },
    'Universidade Corporativa',
    'Lideranca'
  )
  const buffer = Buffer.from(await blob.arrayBuffer())
  assert.equal(buffer.subarray(0, 5).toString(), '%PDF-')
  assert.ok(buffer.length > 10000)
  await mkdir('/tmp/sml-university-qa', { recursive: true })
  await writeFile('/tmp/sml-university-qa/university.pdf', buffer)
  console.log('PASS filtered university PDF generated:', buffer.length, 'bytes')
} finally {
  await server.close()
}
