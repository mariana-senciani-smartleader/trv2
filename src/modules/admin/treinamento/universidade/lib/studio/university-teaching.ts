import { demoHash } from './learning-demo'
import { ratio, reportScope } from './university-reporting'
import type { UniversityReportData, ReportRow } from './university-reporting'
import type { LearningFilter } from './learning-analytics'

export type TeachingMode = 'reacao' | 'eficacia' | 'facilitador'

/** Read-only demo assignments. Never promote a person to a real facilitator. */
export function teachingView(
  data: UniversityReportData,
  filter: LearningFilter,
  mode: TeachingMode
) {
  const scoped = reportScope(data, filter)
  const assignments = new Map(data.learning.assignments.map((a) => [a.id, a]))
  const people = new Map(data.learning.people.map((p) => [p.id, p]))
  const responses = scoped.assessments.flatMap((a) => {
    const link = assignments.get(a.assignmentId)
    if (!link) return []
    const person = people.get(link.personId)
    return [
      {
        ...a,
        contentId: link.contentId,
        personId: link.personId,
        name: person?.name ?? 'Pessoa indisponível',
        area: person?.area ?? 'Sem área',
      },
    ]
  })
  const facilitators = [...data.learning.people]
    .sort((a, b) => a.id.localeCompare(b.id))
    .slice(0, 6)
  const owner = (id: string) =>
    facilitators.length
      ? facilitators[demoHash('facilitator:' + id) % facilitators.length]
      : undefined
  const averages = (items: typeof responses) => ({
    reaction: items.length
      ? items.reduce((sum, a) => sum + a.reaction, 0) / items.length
      : null,
    score: items.length
      ? items.reduce((sum, a) => sum + a.score, 0) / items.length
      : null,
    approved: ratio(items.filter((a) => a.score >= 70).length, items.length),
  })
  const rows: ReportRow[] =
    mode === 'facilitador'
      ? facilitators.flatMap((person) => {
          const catalog = scoped.catalog.filter(
            (c) => owner(c.id)?.id === person.id
          )
          if (!catalog.length) return []
          const ids = new Set(catalog.map((c) => c.id))
          const answers = responses.filter((a) => ids.has(a.contentId))
          const presence = scoped.presences.filter((p) => ids.has(p.contentId))
          return [
            {
              id: person.id,
              name: person.name,
              area: person.area,
              contents: catalog.length,
              learners: new Set(
                scoped.records
                  .filter((a) => ids.has(a.contentId))
                  .map((a) => a.personId)
              ).size,
              sessions: new Set(presence.map((p) => p.contentId + ':' + p.at))
                .size,
              reaction: averages(answers).reaction,
              responses: answers.length,
            },
          ]
        })
      : scoped.catalog.map((content) => {
          const answers = responses.filter((a) => a.contentId === content.id)
          return {
            id: content.id,
            name: content.name,
            responses: answers.length,
            ...averages(answers),
            status: answers.length ? 'Com respostas' : 'Sem respostas',
          }
        })
  function details(id: string): ReportRow[] {
    if (mode !== 'facilitador')
      return responses
        .filter((a) => a.contentId === id)
        .map((a) => ({
          id: a.id,
          name: a.name,
          area: a.area,
          date: a.at,
          reaction: a.reaction,
          score: a.score,
          status: a.score >= 70 ? 'Aprovado' : 'Abaixo da nota mínima',
        }))
    return scoped.catalog
      .filter((c) => owner(c.id)?.id === id)
      .map((c) => {
        const attendance = scoped.presences.filter((p) => p.contentId === c.id)
        const answers = responses.filter((a) => a.contentId === c.id)
        return {
          id: c.id,
          name: c.name,
          sessions: new Set(attendance.map((p) => p.at)).size,
          present: attendance.filter((p) => p.present).length,
          learners: new Set(
            scoped.records
              .filter((a) => a.contentId === c.id)
              .map((a) => a.personId)
          ).size,
          reaction: averages(answers).reaction,
        }
      })
  }
  return {
    rows,
    details,
    responseCount: responses.length,
    ...averages(responses),
  }
}
