/** Pure reporting model. A person/content assignment and its sessions are shared
 * across academies, so totals never sum duplicate people, assignments or time. */
export interface LearningAcademy {
  id: string
  name: string
  status: string
  contentIds: string[]
  eligiblePersonIds: string[]
}
export interface LearningSession {
  id: string
  at: string
  seconds: number
}
export interface LearningAssignment {
  id: string
  academyIds: string[]
  personId: string
  contentId: string
  assignedAt: string
  completedAt?: string
  sessions: LearningSession[]
}
export interface LearningData {
  academies: LearningAcademy[]
  people: { id: string; name: string; area: string }[]
  contents: { id: string; name: string }[]
  assignments: LearningAssignment[]
}
export interface LearningFilter {
  start: string
  end: string
  academyId?: string
}
export interface LearningMetrics {
  participants: number
  eligible: number
  participation: number | null
  assigned: number
  completed: number
  completion: number | null
  hours: number
}
export type LearningBreakdown = 'academias' | 'conteudos' | 'pessoas'
export interface LearningRow extends LearningMetrics {
  id: string
  name: string
  status?: string
  area?: string
}

export function periodRange(
  days: number,
  end = new Date().toISOString().slice(0, 10)
): LearningFilter {
  const start = new Date(`${end}T12:00:00Z`)
  start.setUTCDate(start.getUTCDate() - days + 1)
  return { start: start.toISOString().slice(0, 10), end }
}
const inRange = (date: string, filter: LearningFilter) =>
  date.slice(0, 10) >= filter.start && date.slice(0, 10) <= filter.end

export function scopedAssignments(
  data: LearningData,
  filter: LearningFilter
): LearningAssignment[] {
  const academies = data.academies.filter(
    (a) => !filter.academyId || a.id === filter.academyId
  )
  const seen = new Set<string>()
  return data.assignments.filter((record) => {
    const key = `${record.personId}:${record.contentId}`
    const matches =
      record.assignedAt.slice(0, 10) <= filter.end &&
      academies.some(
        (a) =>
          record.academyIds.includes(a.id) &&
          a.eligiblePersonIds.includes(record.personId) &&
          a.contentIds.includes(record.contentId)
      )
    if (!matches || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function learningMetrics(
  data: LearningData,
  filter: LearningFilter,
  subset?: { personId?: string; contentId?: string }
): LearningMetrics {
  const academies = data.academies.filter(
    (a) =>
      (!filter.academyId || a.id === filter.academyId) &&
      (!subset?.contentId || a.contentIds.includes(subset.contentId))
  )
  const eligible = new Set(
    academies
      .flatMap((a) => a.eligiblePersonIds)
      .filter((id) => !subset?.personId || subset.personId === id)
  )
  const records = scopedAssignments(data, filter).filter(
    (r) =>
      (!subset?.personId || r.personId === subset.personId) &&
      (!subset?.contentId || r.contentId === subset.contentId)
  )
  const people = new Set<string>()
  const sessions = new Map<string, LearningSession>()
  for (const record of records) {
    for (const session of record.sessions) {
      if (
        inRange(session.at, filter) &&
        session.at >= record.assignedAt &&
        session.seconds > 0
      ) {
        people.add(record.personId)
        sessions.set(session.id, session)
      }
    }
  }
  // Completion uses a cohort: assignments created in the selected period,
  // completed by its end. Activity/time also include older assignments.
  const cohort = records.filter((r) => inRange(r.assignedAt, filter))
  const completed = cohort.filter(
    (r) =>
      r.completedAt &&
      r.completedAt >= r.assignedAt &&
      r.completedAt.slice(0, 10) <= filter.end
  ).length
  return {
    participants: people.size,
    eligible: eligible.size,
    participation: eligible.size ? (people.size / eligible.size) * 100 : null,
    assigned: cohort.length,
    completed,
    completion: cohort.length ? (completed / cohort.length) * 100 : null,
    hours: [...sessions.values()].reduce((sum, s) => sum + s.seconds, 0) / 3600,
  }
}

export function learningRows(
  data: LearningData,
  filter: LearningFilter,
  breakdown: LearningBreakdown
): LearningRow[] {
  const academies = data.academies.filter(
    (a) => !filter.academyId || a.id === filter.academyId
  )
  if (breakdown === 'academias')
    return academies.map((a) => ({
      id: a.id,
      name: a.name,
      status: a.status,
      ...learningMetrics(data, { ...filter, academyId: a.id }),
    }))
  if (breakdown === 'conteudos') {
    const ids = new Set(academies.flatMap((a) => a.contentIds))
    return data.contents
      .filter((c) => ids.has(c.id))
      .map((c) => ({
        ...c,
        ...learningMetrics(data, filter, { contentId: c.id }),
      }))
  }
  const ids = new Set(academies.flatMap((a) => a.eligiblePersonIds))
  return data.people
    .filter((p) => ids.has(p.id))
    .map((p) => ({
      ...p,
      ...learningMetrics(data, filter, { personId: p.id }),
    }))
}

export function learningTrend(data: LearningData, filter: LearningFilter) {
  const result: { date: string; participants: number }[] = []
  for (let day = filter.start; day <= filter.end; ) {
    const people = new Set(
      scopedAssignments(data, filter)
        .filter((r) =>
          r.sessions.some(
            (s) =>
              s.at.slice(0, 10) === day && s.seconds > 0 && s.at >= r.assignedAt
          )
        )
        .map((r) => r.personId)
    )
    result.push({ date: day, participants: people.size })
    const next = new Date(`${day}T12:00:00Z`)
    next.setUTCDate(next.getUTCDate() + 1)
    day = next.toISOString().slice(0, 10)
  }
  return result
}

export function learningCsv(
  rows: LearningRow[],
  filter: LearningFilter,
  scopeName: string
): string {
  const cell = (value: string | number | null | undefined) => {
    let text = value == null ? 'Sem base' : String(value)
    if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`
    return `"${text.replaceAll('"', '""')}"`
  }
  const values = [
    ['Universidade · dados demonstrativos', scopeName],
    ['Início', filter.start, 'Fim', filter.end],
    [
      'Conclusão',
      'Atribuições criadas no período e concluídas até a data final',
    ],
    [
      'Nome',
      'Status / área',
      'Participantes',
      'Público elegível',
      'Participação (%)',
      'Atribuídos',
      'Concluídos',
      'Conclusão (%)',
      'Horas realizadas',
    ],
    ...rows.map((r) => [
      r.name,
      r.status ?? r.area ?? '',
      r.participants,
      r.eligible,
      r.participation == null ? null : r.participation.toFixed(1),
      r.assigned,
      r.completed,
      r.completion == null ? null : r.completion.toFixed(1),
      r.hours.toFixed(1),
    ]),
  ]
  return '\uFEFF' + values.map((row) => row.map(cell).join(';')).join('\r\n')
}

/** Restrict editor return links to these internal reporting routes. */
export function safeAdminReturn(value: string | null): string | null {
  if (
    !value ||
    !/^\/studio(?:\?|$|\/conteudos(?:\?|$)|\/academy\/[\w-]+\/analytics(?:\?|$))/.test(
      value
    )
  )
    return null
  return value
}
