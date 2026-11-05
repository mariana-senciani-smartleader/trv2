import { getContents, getTrails } from './catalog-persistence'
import { durationMinutes } from './content-filters'
import { loadLearningDemo, demoHash } from './learning-demo'
import {
  learningMetrics,
  learningRows,
  scopedAssignments,
} from './learning-analytics'
import type { LearningData, LearningFilter } from './learning-analytics'

export const ratio = (n: number, d: number) => (d ? (n / d) * 100 : null)
export const fmt = (n: number) =>
  n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
export const pct = (n: number | null) =>
  n === null ? 'Sem base' : `${fmt(n)}%`
export const money = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const within = (date: string, f: LearningFilter) =>
  date >= f.start && date <= f.end
const unique = <T extends { id: string }>(rows: T[]) => [
  ...new Map(rows.map((r) => [r.id, r])).values(),
]
export function monthRange(months: number, today: string) {
  const end = new Date(today + 'T12:00:00Z')
  const start = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - months + 1, 1)
  )
  return { start: start.toISOString().slice(0, 10), end: today }
}
const before = (day: string, offset: number) => {
  const d = new Date(day + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() - offset)
  return d.toISOString().slice(0, 10)
}
export interface UniversityReportData {
  learning: LearningData
  catalog: {
    id: string
    name: string
    minutes: number
    mandatory: boolean
    publishedAt: string
  }[]
  assessments: {
    id: string
    assignmentId: string
    at: string
    score: number
    reaction: number
  }[]
  costs: { id: string; contentId: string; at: string; amount: number }[]
  presences: {
    id: string
    personId: string
    contentId: string
    at: string
    present: boolean
    minutes: number
  }[]
  trails: { id: string; name: string; contentIds: string[] }[]
}
/** Independent deterministic event ledgers: costs/attendance/grades are NOT inferred from access counts. */
export function loadUniversityReports(today: string): UniversityReportData {
  const learning = loadLearningDemo(today)
  const catalog = getContents()
    .filter((c) => c.visible)
    .map((c) => ({
      id: c.id,
      name: c.title,
      minutes: durationMinutes(c.duration) ?? 40,
      mandatory: c.categoryIds.includes('governanca'),
      publishedAt: before(today, demoHash(c.id) % 85),
    }))
  const assessments = learning.assignments
    .filter((a) => a.completedAt)
    .map((a) => ({
      id: 'grade:' + a.id,
      assignmentId: a.id,
      at: a.completedAt!,
      score:
        demoHash('grade:' + a.id) % 11 === 0
          ? 55
          : 75 + (demoHash('grade:' + a.id) % 26),
      reaction: 3 + (demoHash('reaction:' + a.id) % 21) / 10,
    }))
  const costs = catalog.flatMap((c) =>
    [0, 1, 2].map((i) => ({
      id: `cost:${c.id}:${i}`,
      contentId: c.id,
      at: before(today, i * 28 + (demoHash(c.id) % 14)),
      amount: 150 + (demoHash('cost:' + c.id + i) % 1600),
    }))
  )
  const presences = catalog.slice(0, 6).flatMap((c) =>
    learning.people
      .filter((p) => demoHash(p.id + c.id) % 4 === 0)
      .map((p) => ({
        id: 'presence:' + c.id + ':' + p.id,
        personId: p.id,
        contentId: c.id,
        at: before(
          today,
          demoHash('presence:' + c.id) % Math.max(1, (demoHash(c.id) % 85) + 1)
        ),
        present: demoHash('attendance:' + p.id + c.id) % 7 !== 0,
        minutes: 90,
      }))
  )
  return {
    learning,
    catalog,
    assessments,
    costs,
    presences,
    trails: getTrails().map((t) => ({
      id: t.id,
      name: t.title,
      contentIds: t.contentIds,
    })),
  }
}
export function reportScope(data: UniversityReportData, f: LearningFilter) {
  const academies = data.learning.academies.filter(
    (a) => !f.academyId || f.academyId === a.id
  )
  const ids = new Set(academies.flatMap((a) => a.contentIds))
  const records = scopedAssignments(data.learning, f)
  const cohort = records.filter((a) => within(a.assignedAt, f))
  const catalog = data.catalog.filter(
    (c) => ids.has(c.id) && c.publishedAt <= f.end
  )
  const recordIds = new Set(records.map((r) => r.id))
  const assessments = unique(
    data.assessments.filter(
      (a) => recordIds.has(a.assignmentId) && within(a.at, f)
    )
  )
  const costs = unique(
    data.costs.filter((c) => ids.has(c.contentId) && within(c.at, f))
  )
  const presences = unique(
    data.presences.filter(
      (p) =>
        within(p.at, f) &&
        academies.some(
          (a) =>
            a.contentIds.includes(p.contentId) &&
            a.eligiblePersonIds.includes(p.personId)
        )
    )
  )
  const mandatory = cohort.filter((a) =>
    catalog.some((c) => c.id === a.contentId && c.mandatory)
  )
  const completed = (a: (typeof cohort)[number]) =>
    Boolean(a.completedAt && a.completedAt <= f.end)
  const inProgress = cohort.filter(
    (a) => !completed(a) && a.sessions.some((s) => s.at <= f.end)
  ).length
  const metrics = learningMetrics(data.learning, f)
  const reaction = assessments.length
    ? assessments.reduce((n, a) => n + a.reaction, 0) / assessments.length
    : null
  return {
    academies,
    catalog,
    records,
    cohort,
    assessments,
    costs,
    presences,
    metrics,
    reaction,
    published: catalog.filter((c) => within(c.publishedAt, f)),
    availableHours: catalog.reduce((n, c) => n + c.minutes, 0) / 60,
    cost: costs.reduce((n, c) => n + c.amount, 0),
    inProgress,
    progressRate: ratio(inProgress, cohort.length),
    mandatoryTotal: mandatory.length,
    mandatoryCompleted: mandatory.filter(completed).length,
    mandatoryRate: ratio(mandatory.filter(completed).length, mandatory.length),
    failed: assessments.filter((a) => a.score < 70).length,
    failureRate: ratio(
      assessments.filter((a) => a.score < 70).length,
      assessments.length
    ),
  }
}
export function reportingMonths(data: UniversityReportData, f: LearningFilter) {
  const result = []
  const date = new Date(f.start + 'T12:00:00Z')
  date.setUTCDate(1)
  for (let i = 0; i < 24 && date.toISOString().slice(0, 10) <= f.end; i++) {
    const start = date.toISOString().slice(0, 10)
    const end = new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)
    )
      .toISOString()
      .slice(0, 10)
    const scope = reportScope(data, {
      ...f,
      start: start < f.start ? f.start : start,
      end: end > f.end ? f.end : end,
    })
    result.push({
      label: date.toLocaleDateString('pt-BR', {
        month: 'short',
        timeZone: 'UTC',
      }),
      scope,
    })
    date.setUTCMonth(date.getUTCMonth() + 1)
  }
  return result
}
export const REPORTS = [
  ['academias', 'Resumo das Academias'],
  ['conteudos', 'Resumo dos Conteúdos'],
  ['progresso', 'Progresso de Colaboradores nos Conteúdos'],
  ['presenciais', 'Atividades Presenciais'],
  ['completo', 'Relatório Completo de Conteúdos'],
  ['trilhas', 'Resumo das Trilhas'],
  ['progresso-trilhas', 'Progresso de Colaboradores nas Trilhas'],
  ['engajamento', 'Engajamento'],
] as const
export type ReportId = (typeof REPORTS)[number][0]
export type ReportRow = {
  id: string
  name: string
  [key: string]: string | number | null
}
export interface ReportField {
  key: string
  label: string
  unit?: 'percent' | 'hours' | 'money'
  numeric?: boolean
}
export function reportTable(
  data: UniversityReportData,
  f: LearningFilter,
  id: ReportId
): { rows: ReportRow[]; fields: ReportField[] } {
  const s = reportScope(data, f)
  const name = { key: 'name', label: 'Nome' }
  const total = { key: 'assigned', label: 'Matrículas', numeric: true }
  const completion: ReportField = {
    key: 'completion',
    label: 'Conclusão',
    unit: 'percent',
    numeric: true,
  }
  const hours: ReportField = {
    key: 'hours',
    label: 'Horas realizadas',
    unit: 'hours',
    numeric: true,
  }
  if (id === 'academias')
    return {
      rows: learningRows(data.learning, f, 'academias').map((r) => ({ ...r })),
      fields: [
        { ...name, label: 'Academia' },
        { key: 'status', label: 'Status' },
        { key: 'participants', label: 'Participantes', numeric: true },
        {
          key: 'participation',
          label: 'Participação',
          unit: 'percent',
          numeric: true,
        },
        completion,
        hours,
      ],
    }
  if (id === 'conteudos' || id === 'completo')
    return {
      rows: learningRows(data.learning, f, 'conteudos').map((r) => {
        const c = s.catalog.find((c) => c.id === r.id)
        const ids = new Set(
          s.records.filter((a) => a.contentId === r.id).map((a) => a.id)
        )
        const grades = s.assessments.filter((a) => ids.has(a.assignmentId))
        return {
          ...r,
          kind: c?.mandatory ? 'Obrigatório' : 'Opcional',
          available: (c?.minutes ?? 0) / 60,
          cost: s.costs
            .filter((c) => c.contentId === r.id)
            .reduce((n, c) => n + c.amount, 0),
          reaction: grades.length
            ? grades.reduce((n, g) => n + g.reaction, 0) / grades.length
            : null,
          score: grades.length
            ? grades.reduce((n, g) => n + g.score, 0) / grades.length
            : null,
          accesses: s.records
            .filter((a) => a.contentId === r.id)
            .flatMap((a) => a.sessions)
            .filter((a) => within(a.at, f)).length,
        }
      }),
      fields: [
        { ...name, label: 'Conteúdo' },
        { key: 'kind', label: 'Tipo' },
        total,
        completion,
        hours,
        ...(id === 'completo'
          ? [
              {
                key: 'available',
                label: 'Carga disponível',
                unit: 'hours',
                numeric: true,
              } as ReportField,
              {
                key: 'cost',
                label: 'Custo',
                unit: 'money',
                numeric: true,
              } as ReportField,
            ]
          : []),
        { key: 'reaction', label: 'Reação (1–5)', numeric: true },
        { key: 'score', label: 'Efetividade (0–100)', numeric: true },
        { key: 'accesses', label: 'Acessos', numeric: true },
      ],
    }
  if (id === 'progresso')
    return {
      rows: s.cohort.map((a) => ({
        id: a.id,
        name:
          data.learning.people.find((p) => p.id === a.personId)?.name ??
          a.personId,
        content:
          data.learning.contents.find((c) => c.id === a.contentId)?.name ??
          a.contentId,
        assignedAt: a.assignedAt,
        status:
          a.completedAt && a.completedAt <= f.end
            ? 'Concluído'
            : a.sessions.some((t) => t.at <= f.end)
            ? 'Em progresso'
            : 'Não iniciado',
        completedAt:
          a.completedAt && a.completedAt <= f.end ? a.completedAt : '—',
        hours:
          a.sessions
            .filter((t) => within(t.at, f))
            .reduce((n, t) => n + t.seconds, 0) / 3600,
      })),
      fields: [
        { ...name, label: 'Colaborador' },
        { key: 'content', label: 'Conteúdo' },
        { key: 'assignedAt', label: 'Inscrição' },
        { key: 'status', label: 'Status' },
        { key: 'completedAt', label: 'Conclusão em' },
        hours,
      ],
    }
  if (id === 'presenciais')
    return {
      rows: s.presences.map((p) => ({
        id: p.id,
        name:
          data.learning.people.find((a) => a.id === p.personId)?.name ??
          p.personId,
        content:
          data.learning.contents.find((c) => c.id === p.contentId)?.name ??
          p.contentId,
        date: p.at,
        area: data.learning.people.find((a) => a.id === p.personId)?.area ?? '',
        status: p.present ? 'Presente' : 'Ausente',
        hours: p.present ? p.minutes / 60 : 0,
      })),
      fields: [
        { ...name, label: 'Participante' },
        { key: 'content', label: 'Atividade' },
        { key: 'area', label: 'Área' },
        { key: 'date', label: 'Data' },
        { key: 'status', label: 'Presença' },
        hours,
      ],
    }
  if (id === 'trilhas' || id === 'progresso-trilhas') {
    const trails = data.trails.filter((t) =>
      t.contentIds.some((c) => s.catalog.some((x) => x.id === c))
    )
    const rows = trails.flatMap((t) => {
      const records = s.cohort.filter((a) => t.contentIds.includes(a.contentId))
      const people = [...new Set(records.map((a) => a.personId))]
      return people.map((personId) => {
        const links = records.filter((a) => a.personId === personId)
        const done = links.filter(
          (a) => a.completedAt && a.completedAt <= f.end
        ).length
        return {
          id: t.id + ':' + personId,
          name: data.learning.people.find((p) => p.id === personId)?.name ?? '',
          trail: t.name,
          trailId: t.id,
          assigned: links.length,
          completion: ratio(done, links.length),
          completed: done,
          status:
            done === links.length
              ? 'Concluída'
              : links.some((a) => a.sessions.some((x) => x.at <= f.end))
              ? 'Em progresso'
              : 'Não iniciada',
        }
      })
    })
    if (id === 'progresso-trilhas')
      return {
        rows,
        fields: [
          { ...name, label: 'Colaborador' },
          { key: 'trail', label: 'Trilha' },
          total,
          completion,
          { key: 'status', label: 'Status' },
        ],
      }
    return {
      rows: trails.map((t) => {
        const r = rows.filter((r) => r.trailId === t.id)
        return {
          id: t.id,
          name: t.name,
          assigned: r.length,
          completed: r.filter((x) => x.status === 'Concluída').length,
          progress: r.filter((x) => x.status === 'Em progresso').length,
          pending: r.filter((x) => x.status === 'Não iniciada').length,
          completion: ratio(
            r.filter((x) => x.status === 'Concluída').length,
            r.length
          ),
          contents: t.contentIds.length,
        }
      }),
      fields: [
        { ...name, label: 'Trilha' },
        { key: 'contents', label: 'Conteúdos', numeric: true },
        total,
        { key: 'completed', label: 'Concluídas', numeric: true },
        { key: 'progress', label: 'Em progresso', numeric: true },
        { key: 'pending', label: 'Não iniciadas', numeric: true },
        completion,
      ],
    }
  }
  return {
    rows: learningRows(data.learning, f, 'pessoas').map((r) => ({
      ...r,
      sessions: s.records
        .filter((a) => a.personId === r.id)
        .flatMap((a) => a.sessions)
        .filter((a) => within(a.at, f)).length,
    })),
    fields: [
      { ...name, label: 'Colaborador' },
      { key: 'area', label: 'Área' },
      { key: 'sessions', label: 'Sessões', numeric: true },
      total,
      completion,
      hours,
    ],
  }
}
export const fieldText = (v: ReportRow[string], f: ReportField) =>
  v == null
    ? 'Sem base'
    : f.key === 'status'
    ? { draft: 'Rascunho', published: 'Publicada', archived: 'Arquivada' }[
        String(v)
      ] ?? String(v)
    : f.unit === 'percent'
    ? pct(Number(v))
    : f.unit === 'hours'
    ? fmt(Number(v)) + ' h'
    : f.unit === 'money'
    ? money(Number(v))
    : typeof v === 'number'
    ? fmt(v)
    : v
export function reportCsv(
  title: string,
  fields: ReportField[],
  rows: ReportRow[],
  filter: LearningFilter,
  scope: string
) {
  const cell = (v: string) =>
    '"' + (/^[=+@\-\t\r]/.test(v) ? "'" + v : v).replaceAll('"', '""') + '"'
  return (
    '\uFEFF' +
    [
      [title, 'Dados demonstrativos'],
      [filter.start, filter.end, scope],
      fields.map((f) => f.label),
      ...rows.map((r) => fields.map((f) => fieldText(r[f.key], f))),
    ]
      .map((row) => row.map(cell).join(';'))
      .join('\r\n')
  )
}
