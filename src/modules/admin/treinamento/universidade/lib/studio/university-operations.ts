import { getContents, getTrails } from './catalog-persistence'
import { loadLearningDemo } from './learning-demo'

export const OPERATIONS_KEY = 'smartleader:university-admin-demo:v1'
export interface DemoClass {
  id: string
  name: string
  academyId: string
  people: string[]
  contents: string[]
  trails: string[]
  start: string
  end: string
  author: string
  created: string
  updated: string
  status: 'Ativa' | 'Planejada' | 'Encerrada'
}
export interface DemoApproval {
  id: string
  kind: 'content' | 'class'
  entityId: string
  name: string
  version: string
  duration: string
  author: string
  submitted: string
  status: 'Pendente' | 'Aprovada' | 'Devolvida'
  reason?: string
}
export interface DemoOperations {
  version: 1
  classes: DemoClass[]
  approvals: DemoApproval[]
}
export function defaultOperations(today: string): DemoOperations {
  const data = loadLearningDemo(today),
    catalog = getContents(),
    trails = getTrails()
  const classes = data.academies.slice(0, 8).map(
    (a, i): DemoClass => ({
      id: 'demo-class-' + a.id,
      name: a.name + ' · Turma ' + String(i + 1).padStart(2, '0'),
      academyId: a.id,
      people: a.eligiblePersonIds.slice(i, 12 + i * 4),
      contents: a.contentIds.slice(0, 2 + (i % 3)),
      trails: trails
        .slice(
          i % Math.max(1, trails.length),
          (i % Math.max(1, trails.length)) + 1
        )
        .map((t) => t.id),
      start: today.slice(0, 7) + '-01',
      end: today.slice(0, 7) + '-28',
      author: data.people[i]?.name ?? 'Administrador',
      created: today,
      updated: today,
      status: i % 3 === 0 ? 'Planejada' : 'Ativa',
    })
  )
  return {
    version: 1,
    classes,
    approvals: [
      ...catalog
        .slice(0, 5)
        .map(
          (c, i): DemoApproval => ({
            id: 'approval:' + c.id,
            kind: 'content',
            entityId: c.id,
            name: c.title,
            version: '1.' + i,
            duration: c.duration,
            author: data.people[i + 2]?.name ?? 'Administrador',
            submitted: today,
            status: 'Pendente',
          })
        ),
    ],
  }
}
export function loadOperations(today: string): DemoOperations {
  const fallback = defaultOperations(today)
  fallback.approvals = fallback.approvals.filter(Boolean)
  fallback.approvals.push(
    ...fallback.classes
      .slice(0, 3)
      .map(
        (c): DemoApproval => ({
          id: 'approval:' + c.id,
          kind: 'class',
          entityId: c.id,
          name: c.name,
          version: '1.0',
          duration: c.start + ' — ' + c.end,
          author: c.author,
          submitted: c.created,
          status: 'Pendente',
        })
      )
  )
  try {
    const saved = JSON.parse(
      localStorage.getItem(OPERATIONS_KEY) ?? 'null'
    ) as DemoOperations | null
    if (
      saved?.version === 1 &&
      Array.isArray(saved.classes) &&
      Array.isArray(saved.approvals)
    )
      return saved
  } catch {
    /* Invalid/old demo state does not affect university drafts. */
  }
  return fallback
}
export function saveOperations(state: DemoOperations) {
  localStorage.setItem(OPERATIONS_KEY, JSON.stringify(state))
}
export function reviewApproval(
  state: DemoOperations,
  id: string,
  status: 'Aprovada' | 'Devolvida',
  reason = ''
): DemoOperations {
  if (status === 'Devolvida' && !reason.trim())
    throw new Error('Informe uma justificativa para devolver.')
  if (!state.approvals.some((a) => a.id === id && a.status === 'Pendente'))
    throw new Error('Esta solicitação já foi revisada.')
  return {
    ...state,
    approvals: state.approvals.map((a) =>
      a.id === id ? { ...a, status, reason: reason.trim() } : a
    ),
  }
}
