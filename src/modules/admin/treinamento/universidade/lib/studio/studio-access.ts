import type {
  AccessAuditAction,
  AccessAuditEntry,
  Invitation,
  Member,
  MemberRole,
  ShareLink,
} from "./studio-types"

const MEMBERS_KEY = "studio-members"
const INVITATIONS_KEY = "studio-invitations"
const SHARE_LINKS_KEY = "studio-share-links"
const AUDIT_KEY = "studio-access-audit"

const DEFAULT_INVITE_DAYS = 7

function isBrowser(): boolean {
  return typeof window !== "undefined"
}

function read<T>(key: string): T[] {
  if (!isBrowser()) return []
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T[]) : []
  } catch {
    return []
  }
}

function write<T>(key: string, items: T[]): void {
  if (!isBrowser()) return
  localStorage.setItem(key, JSON.stringify(items))
}

function genId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function genToken(): string {
  return `${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`
}

function deriveInitials(input: { name?: string; email: string }): string {
  const source = input.name?.trim() || input.email
  const parts = source.split(/[\s@._-]+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export const ROLE_LABELS: Record<MemberRole, string> = {
  owner: "Proprietário",
  admin: "Administrador",
  editor: "Editor",
  instructor: "Instrutor",
  learner: "Aluno",
}

export const ROLE_DESCRIPTIONS: Record<MemberRole, string> = {
  owner: "Acesso total. Apenas um por universidade.",
  admin: "Gerencia universidade, membros e cobranças.",
  editor: "Edita e publica conteúdo. Não gerencia membros.",
  instructor: "Cria e edita os próprios cursos e trilhas.",
  learner: "Acessa o conteúdo publicado.",
}

export function loadMembers(): Member[] {
  return read<Member>(MEMBERS_KEY)
}

/** Público elegível ao publicar · membros ativos/convidados + convites pendentes. */
export function getPublishAudiencePreview(limit = 5): {
  total: number
  people: Array<{
    id: string
    label: string
    initials: string
    avatarUrl?: string
  }>
} {
  ensureOwnerExists()
  const members = loadMembers().filter((m) => m.status !== "deactivated")
  const pending = loadInvitations().filter((inv) => inv.status === "pending")
  const memberEmails = new Set(members.map((m) => m.email.toLowerCase()))

  const peopleFromMembers = members.map((m) => ({
    id: m.id,
    label: m.name?.trim() || m.email,
    initials: m.initials ?? deriveInitials({ name: m.name, email: m.email }),
  }))

  const peopleFromInvites = pending
    .filter((inv) => !memberEmails.has(inv.email.toLowerCase()))
    .map((inv) => ({
      id: inv.id,
      label: inv.email,
      initials: deriveInitials({ email: inv.email }),
    }))

  const all = [...peopleFromMembers, ...peopleFromInvites]
  return {
    total: all.length,
    people: all.slice(0, limit),
  }
}

export function saveMembers(members: Member[]): void {
  write(MEMBERS_KEY, members)
}

export function loadInvitations(): Invitation[] {
  return read<Invitation>(INVITATIONS_KEY)
}

export function saveInvitations(invitations: Invitation[]): void {
  write(INVITATIONS_KEY, invitations)
}

export function loadShareLinks(): ShareLink[] {
  return read<ShareLink>(SHARE_LINKS_KEY)
}

export function saveShareLinks(links: ShareLink[]): void {
  write(SHARE_LINKS_KEY, links)
}

export function loadAuditLog(): AccessAuditEntry[] {
  return read<AccessAuditEntry>(AUDIT_KEY)
}

function appendAudit(entry: Omit<AccessAuditEntry, "id" | "createdAt"> & Partial<Pick<AccessAuditEntry, "createdAt">>): AccessAuditEntry {
  const all = loadAuditLog()
  const full: AccessAuditEntry = {
    id: genId("aud"),
    createdAt: entry.createdAt ?? new Date().toISOString(),
    ...entry,
  }
  all.unshift(full)
  write(AUDIT_KEY, all.slice(0, 500))
  return full
}

/** Garante que existe um proprietário (owner) seed. */
export function ensureOwnerExists(ownerEmail = "voce@empresa.com", ownerName = "Você"): Member {
  const members = loadMembers()
  const existing = members.find((m) => m.role === "owner")
  if (existing) return existing
  const owner: Member = {
    id: genId("mbr"),
    email: ownerEmail,
    name: ownerName,
    role: "owner",
    status: "active",
    invitedAt: new Date().toISOString(),
    joinedAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
    initials: deriveInitials({ name: ownerName, email: ownerEmail }),
  }
  saveMembers([owner, ...members])
  return owner
}

export interface InviteResult {
  invited: Invitation[]
  duplicates: string[]
  invalid: string[]
}

/** Cria convites por email. Faz dedupe por email + ignora inválidos. */
export function inviteByEmail(
  emails: string[],
  role: MemberRole,
  performedBy = "Você"
): InviteResult {
  const result: InviteResult = { invited: [], duplicates: [], invalid: [] }
  if (emails.length === 0) return result

  const existingInvitations = loadInvitations()
  const existingMembers = loadMembers()
  const seen = new Set<string>()

  const newInvitations: Invitation[] = []
  for (const raw of emails) {
    const email = raw.trim().toLowerCase()
    if (!email) continue
    if (seen.has(email)) {
      result.duplicates.push(email)
      continue
    }
    seen.add(email)
    if (!isValidEmail(email)) {
      result.invalid.push(email)
      continue
    }
    const alreadyMember = existingMembers.find((m) => m.email.toLowerCase() === email)
    const alreadyPending = existingInvitations.find(
      (i) => i.email.toLowerCase() === email && i.status === "pending"
    )
    if (alreadyMember || alreadyPending) {
      result.duplicates.push(email)
      continue
    }
    const now = new Date()
    const expires = new Date(now.getTime() + DEFAULT_INVITE_DAYS * 24 * 60 * 60 * 1000)
    const inv: Invitation = {
      id: genId("inv"),
      email,
      role,
      status: "pending",
      token: genToken(),
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      invitedBy: performedBy,
    }
    newInvitations.push(inv)
    result.invited.push(inv)
  }

  if (newInvitations.length > 0) {
    saveInvitations([...newInvitations, ...existingInvitations])
    appendAudit({
      action: "invited",
      performedBy,
      details: `${newInvitations.length} convite(s) com papel ${ROLE_LABELS[role]}`,
    })
  }

  return result
}

export function resendInvitation(id: string, performedBy = "Você"): Invitation | null {
  const list = loadInvitations()
  const idx = list.findIndex((i) => i.id === id)
  if (idx < 0) return null
  const now = new Date()
  const updated: Invitation = {
    ...list[idx],
    status: "pending",
    expiresAt: new Date(now.getTime() + DEFAULT_INVITE_DAYS * 24 * 60 * 60 * 1000).toISOString(),
    resentCount: (list[idx].resentCount ?? 0) + 1,
    lastResentAt: now.toISOString(),
  }
  list[idx] = updated
  saveInvitations(list)
  appendAudit({
    action: "invite_resent",
    performedBy,
    targetEmail: updated.email,
    details: `Convite reenviado para ${updated.email}`,
  })
  return updated
}

export function revokeInvitation(id: string, performedBy = "Você"): void {
  const list = loadInvitations()
  const item = list.find((i) => i.id === id)
  if (!item) return
  saveInvitations(
    list.map((i) => (i.id === id ? { ...i, status: "revoked" as const } : i))
  )
  appendAudit({
    action: "link_revoked",
    performedBy,
    targetEmail: item.email,
    details: `Convite revogado para ${item.email}`,
  })
}

/** Aceita um convite criando um membro a partir dele. (Mock para dev.) */
export function acceptInvitationMock(id: string): Member | null {
  const invitations = loadInvitations()
  const inv = invitations.find((i) => i.id === id)
  if (!inv) return null
  saveInvitations(invitations.map((i) => (i.id === id ? { ...i, status: "accepted" as const } : i)))
  const members = loadMembers()
  const newMember: Member = {
    id: genId("mbr"),
    email: inv.email,
    role: inv.role,
    status: "active",
    invitedAt: inv.createdAt,
    joinedAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
    invitedBy: inv.invitedBy,
    initials: deriveInitials({ email: inv.email }),
  }
  saveMembers([newMember, ...members])
  appendAudit({
    action: "accepted",
    performedBy: inv.email,
    targetEmail: inv.email,
    details: `Convite aceito (papel: ${ROLE_LABELS[inv.role]})`,
  })
  return newMember
}

export function createShareLink(
  role: MemberRole,
  options?: { expiresInDays?: number; maxUses?: number },
  performedBy = "Você"
): ShareLink {
  const now = new Date()
  const link: ShareLink = {
    id: genId("lnk"),
    token: genToken(),
    role,
    createdAt: now.toISOString(),
    expiresAt: options?.expiresInDays
      ? new Date(now.getTime() + options.expiresInDays * 24 * 60 * 60 * 1000).toISOString()
      : undefined,
    enabled: true,
    uses: 0,
    maxUses: options?.maxUses,
    createdBy: performedBy,
  }
  const all = loadShareLinks()
  saveShareLinks([link, ...all])
  appendAudit({
    action: "link_created",
    performedBy,
    details: `Link compartilhável criado (papel: ${ROLE_LABELS[role]})`,
  })
  return link
}

export function revokeShareLink(id: string, performedBy = "Você"): void {
  const all = loadShareLinks()
  const item = all.find((l) => l.id === id)
  if (!item) return
  saveShareLinks(all.map((l) => (l.id === id ? { ...l, enabled: false } : l)))
  appendAudit({
    action: "link_revoked",
    performedBy,
    details: `Link compartilhável revogado (papel: ${ROLE_LABELS[item.role]})`,
  })
}

export function changeMemberRole(memberId: string, newRole: MemberRole, performedBy = "Você"): Member | null {
  const members = loadMembers()
  const target = members.find((m) => m.id === memberId)
  if (!target) return null
  if (target.role === "owner") return null
  const oldRole = target.role
  const updated: Member = { ...target, role: newRole }
  saveMembers(members.map((m) => (m.id === memberId ? updated : m)))
  appendAudit({
    action: "role_changed",
    performedBy,
    targetEmail: target.email,
    targetMemberId: target.id,
    details: `Papel alterado de ${ROLE_LABELS[oldRole]} para ${ROLE_LABELS[newRole]}`,
  })
  return updated
}

export function setMemberStatus(memberId: string, status: Member["status"], performedBy = "Você"): Member | null {
  const members = loadMembers()
  const target = members.find((m) => m.id === memberId)
  if (!target) return null
  if (target.role === "owner") return null
  const updated: Member = { ...target, status }
  saveMembers(members.map((m) => (m.id === memberId ? updated : m)))
  const action: AccessAuditAction = status === "deactivated" ? "deactivated" : "reactivated"
  appendAudit({
    action,
    performedBy,
    targetEmail: target.email,
    targetMemberId: target.id,
    details: status === "deactivated" ? "Membro desativado" : "Membro reativado",
  })
  return updated
}

export function removeMember(memberId: string, performedBy = "Você"): boolean {
  const members = loadMembers()
  const target = members.find((m) => m.id === memberId)
  if (!target || target.role === "owner") return false
  saveMembers(members.filter((m) => m.id !== memberId))
  appendAudit({
    action: "removed",
    performedBy,
    targetEmail: target.email,
    targetMemberId: target.id,
    details: `Membro removido`,
  })
  return true
}

/**
 * Parser de CSV simples: aceita "email[,role]" por linha. Ignora vazias.
 */
export function parseCsvInvites(csv: string): { email: string; role?: MemberRole }[] {
  const lines = csv.split(/\r?\n/)
  const out: { email: string; role?: MemberRole }[] = []
  const validRoles: MemberRole[] = ["owner", "admin", "editor", "instructor", "learner"]
  for (const line of lines) {
    if (!line.trim()) continue
    if (line.toLowerCase().includes("email") && /^email/i.test(line.trim())) continue
    const [emailRaw, roleRaw] = line.split(",").map((p) => p?.trim() ?? "")
    if (!emailRaw) continue
    const role = validRoles.includes(roleRaw as MemberRole) ? (roleRaw as MemberRole) : undefined
    out.push({ email: emailRaw, role })
  }
  return out
}

export function buildShareLinkUrl(token: string, origin?: string): string {
  const base = origin ?? (isBrowser() ? window.location.origin : "")
  return `${base}/invite/${token}`
}
