
import { useEffect, useMemo, useState, useCallback, useRef, Fragment } from "react"
import {
  UserPlus,
  Search,
  Mail,
  Clock,
  Check,
  Copy,
  RotateCcw,
  X as XIcon,
  ShieldCheck,
  Users,
  Link2,
  ChevronDown,
  MoreVertical,
  UserMinus,
  UserCheck,
  Trash2,
  History as HistoryIcon,
} from "lucide-react"
import {
  loadInvitations,
  loadMembers,
  loadShareLinks,
  loadAuditLog,
  resendInvitation,
  revokeInvitation,
  revokeShareLink,
  buildShareLinkUrl,
  ensureOwnerExists,
  changeMemberRole,
  setMemberStatus,
  removeMember,
  ROLE_LABELS,
  ROLE_DESCRIPTIONS,
} from "@/lib/studio/studio-access"
import type { AccessAuditEntry, Invitation, Member, MemberRole, ShareLink } from "@/lib/studio/studio-types"
import { InviteModal } from "./invite-modal"

const SELECTABLE_ROLES: MemberRole[] = ["learner", "instructor", "editor", "admin"]

type SubTab = "members" | "invitations" | "links"

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "agora"
  if (mins < 60) return `${mins}min atrás`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h atrás`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d atrás`
  return `${Math.floor(days / 30)}m atrás`
}

function daysUntil(iso: string): number {
  const diff = new Date(iso).getTime() - Date.now()
  return Math.ceil(diff / (24 * 60 * 60 * 1000))
}

interface PeopleTabProps {
  /** Quando vier a partir de query string com `?invite=1` o modal abre direto. */
  autoOpenInvite?: boolean
  /** Mostra o painel de log de auditoria (versão completa em /studio/access). */
  showAuditLog?: boolean
  /** Mostra filtro por papel acima da tabela. */
  showRoleFilter?: boolean
}

export function PeopleTab({ autoOpenInvite, showAuditLog, showRoleFilter }: PeopleTabProps) {
  const [members, setMembers] = useState<Member[]>([])
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [shareLinks, setShareLinks] = useState<ShareLink[]>([])
  const [auditLog, setAuditLog] = useState<AccessAuditEntry[]>([])
  const [subTab, setSubTab] = useState<SubTab>("members")
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<MemberRole | "all">("all")
  const [statusFilter, setStatusFilter] = useState<Member["status"] | "all">("all")
  const [inviteOpen, setInviteOpen] = useState(false)
  const [copyToast, setCopyToast] = useState<string | null>(null)
  const [resentToast, setResentToast] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null)
  const [bulkConfirm, setBulkConfirm] = useState<"deactivate" | "remove" | null>(null)

  const refresh = useCallback(() => {
    setMembers(loadMembers())
    setInvitations(loadInvitations())
    setShareLinks(loadShareLinks())
    setAuditLog(loadAuditLog())
  }, [])

  useEffect(() => {
    ensureOwnerExists()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial: hidrata o state a partir da persistência (localStorage) no mount, é sincronização com sistema externo
    refresh()
  }, [refresh])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- abre o modal de convite quando a prop `autoOpenInvite` chega true (sincroniza estado interno com prop externa)
    if (autoOpenInvite) setInviteOpen(true)
  }, [autoOpenInvite])

  const pendingInvitations = useMemo(
    () => invitations.filter((i) => i.status === "pending"),
    [invitations]
  )
  const activeLinks = useMemo(() => shareLinks.filter((l) => l.enabled), [shareLinks])

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return members.filter((m) => {
      if (roleFilter !== "all" && m.role !== roleFilter) return false
      if (statusFilter !== "all" && m.status !== statusFilter) return false
      if (q) {
        const matches =
          m.email.toLowerCase().includes(q) ||
          m.name?.toLowerCase().includes(q) ||
          ROLE_LABELS[m.role].toLowerCase().includes(q)
        if (!matches) return false
      }
      return true
    })
  }, [members, search, roleFilter, statusFilter])

  const selectableMembers = useMemo(
    () => filteredMembers.filter((m) => m.role !== "owner"),
    [filteredMembers]
  )

  const allSelected = useMemo(
    () => selectableMembers.length > 0 && selectableMembers.every((m) => selectedIds.has(m.id)),
    [selectableMembers, selectedIds]
  )

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(selectableMembers.map((m) => m.id)))
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleRoleChange(memberId: string, newRole: MemberRole) {
    if (changeMemberRole(memberId, newRole)) refresh()
  }

  function handleToggleStatus(member: Member) {
    if (member.role === "owner") return
    const newStatus: Member["status"] = member.status === "active" ? "deactivated" : "active"
    if (setMemberStatus(member.id, newStatus)) refresh()
  }

  function handleRemoveMember(id: string) {
    if (removeMember(id)) {
      setConfirmRemove(null)
      setSelectedIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      refresh()
    }
  }

  function handleBulkDeactivate() {
    for (const id of selectedIds) setMemberStatus(id, "deactivated")
    setSelectedIds(new Set())
    setBulkConfirm(null)
    refresh()
  }

  function handleBulkRemove() {
    for (const id of selectedIds) removeMember(id)
    setSelectedIds(new Set())
    setBulkConfirm(null)
    refresh()
  }

  function handleBulkRoleChange(role: MemberRole) {
    for (const id of selectedIds) changeMemberRole(id, role)
    setSelectedIds(new Set())
    refresh()
  }

  const filteredInvitations = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return pendingInvitations
    return pendingInvitations.filter((i) => i.email.toLowerCase().includes(q))
  }, [pendingInvitations, search])

  function showCopyToast(message: string) {
    setCopyToast(message)
    setTimeout(() => setCopyToast(null), 2000)
  }

  function handleCopyLink(token: string) {
    navigator.clipboard.writeText(buildShareLinkUrl(token))
    showCopyToast("Link copiado!")
  }

  function handleResend(id: string) {
    const updated = resendInvitation(id)
    if (updated) {
      setResentToast(`Convite reenviado para ${updated.email}`)
      setTimeout(() => setResentToast(null), 3000)
      refresh()
    }
  }

  function handleRevokeInvite(id: string) {
    revokeInvitation(id)
    refresh()
  }

  function handleRevokeLink(id: string) {
    revokeShareLink(id)
    refresh()
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Pessoas</h2>
          <p className="text-sm text-gray-500">
            Convide e gerencie quem tem acesso à sua universidade.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!showAuditLog && (
            <a
              href="/studio/access"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-gray-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Gerenciamento avançado
            </a>
          )}
          <button
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-600/20"
          >
            <UserPlus className="h-4 w-4" />
            Convidar pessoas
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          icon={<Users className="h-4 w-4" />}
          label="Membros ativos"
          value={members.filter((m) => m.status === "active").length}
        />
        <StatCard
          icon={<Mail className="h-4 w-4" />}
          label="Convites pendentes"
          value={pendingInvitations.length}
        />
        <StatCard
          icon={<Link2 className="h-4 w-4" />}
          label="Links ativos"
          value={activeLinks.length}
        />
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#12121a] overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 pt-4 border-b border-white/10">
          <nav className="flex gap-1 -mb-px overflow-x-auto" aria-label="Pessoas">
            <SubTabButton
              active={subTab === "members"}
              onClick={() => {
                setSubTab("members")
                setSelectedIds(new Set())
              }}
              label="Membros"
              count={members.length}
            />
            <SubTabButton
              active={subTab === "invitations"}
              onClick={() => setSubTab("invitations")}
              label="Convites pendentes"
              count={pendingInvitations.length}
              highlight={pendingInvitations.length > 0}
            />
            <SubTabButton
              active={subTab === "links"}
              onClick={() => setSubTab("links")}
              label="Links compartilháveis"
              count={activeLinks.length}
            />
          </nav>
          <div className="flex items-center gap-2 pb-2 sm:pb-3">
            {subTab === "members" && showRoleFilter && (
              <>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as MemberRole | "all")}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-200 focus:outline-none focus:border-violet-500"
                  aria-label="Filtrar por papel"
                >
                  <option value="all">Todos os papéis</option>
                  {(["owner", ...SELECTABLE_ROLES] as MemberRole[]).map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as Member["status"] | "all")}
                  className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-200 focus:outline-none focus:border-violet-500"
                  aria-label="Filtrar por status"
                >
                  <option value="all">Todos status</option>
                  <option value="active">Ativos</option>
                  <option value="deactivated">Desativados</option>
                </select>
              </>
            )}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar..."
                className="pl-9 pr-3 py-2 w-full sm:w-56 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-200 placeholder:text-gray-500 focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>
        </div>

        {subTab === "members" && selectedIds.size > 0 && (
          <BulkActionsBar
            selectedCount={selectedIds.size}
            onClear={() => setSelectedIds(new Set())}
            onChangeRole={handleBulkRoleChange}
            onDeactivate={() => setBulkConfirm("deactivate")}
            onRemove={() => setBulkConfirm("remove")}
          />
        )}

        {bulkConfirm && (
          <BulkConfirmStrip
            count={selectedIds.size}
            action={bulkConfirm}
            onCancel={() => setBulkConfirm(null)}
            onConfirm={bulkConfirm === "deactivate" ? handleBulkDeactivate : handleBulkRemove}
          />
        )}

        <div className="overflow-x-auto">
          {subTab === "members" && (
            <MembersTable
              members={filteredMembers}
              totalUnfiltered={members.length}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onToggleSelectAll={toggleSelectAll}
              allSelected={allSelected}
              onRoleChange={handleRoleChange}
              onToggleStatus={handleToggleStatus}
              onRemoveStart={(id) => setConfirmRemove(id)}
              confirmRemoveId={confirmRemove}
              onRemoveCancel={() => setConfirmRemove(null)}
              onRemoveConfirm={handleRemoveMember}
            />
          )}
          {subTab === "invitations" && (
            <InvitationsTable
              invitations={filteredInvitations}
              total={pendingInvitations.length}
              onResend={handleResend}
              onRevoke={handleRevokeInvite}
              onCopy={(t) => {
                navigator.clipboard.writeText(buildShareLinkUrl(t))
                showCopyToast("Link copiado!")
              }}
              onInvite={() => setInviteOpen(true)}
            />
          )}
          {subTab === "links" && (
            <LinksTable
              links={shareLinks}
              onCopy={handleCopyLink}
              onRevoke={handleRevokeLink}
              onCreate={() => setInviteOpen(true)}
            />
          )}
        </div>
      </div>

      {showAuditLog && <AuditLogPanel entries={auditLog} />}

      <InviteModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onChange={refresh}
      />

      {copyToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium shadow-2xl shadow-emerald-600/30 animate-in slide-in-from-bottom-4"
        >
          <Check className="h-4 w-4" />
          {copyToast}
        </div>
      )}

      {resentToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-violet-600 text-white text-sm font-medium shadow-2xl shadow-violet-600/30 animate-in slide-in-from-bottom-4"
        >
          <RotateCcw className="h-4 w-4" />
          {resentToast}
        </div>
      )}
    </section>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#12121a] px-4 py-3 flex items-center gap-3">
      <div className="h-9 w-9 rounded-lg bg-white/5 text-gray-300 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-wide text-gray-500">{label}</p>
        <p className="text-xl font-bold text-white leading-none mt-1">{value}</p>
      </div>
    </div>
  )
}

function SubTabButton({
  active,
  onClick,
  label,
  count,
  highlight,
}: {
  active: boolean
  onClick: () => void
  label: string
  count?: number
  highlight?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={`relative inline-flex items-center gap-2 px-3 py-2.5 text-xs font-medium border-b-2 transition-colors ${
        active
          ? "text-white border-violet-500"
          : "text-gray-500 border-transparent hover:text-gray-300"
      }`}
    >
      {label}
      {typeof count === "number" && (
        <span
          className={`inline-flex items-center justify-center h-4 min-w-[18px] px-1 rounded-full text-[10px] font-semibold ${
            highlight && !active
              ? "bg-violet-500/20 text-violet-300"
              : "bg-white/10 text-gray-400"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  )
}

function MembersTable({
  members,
  totalUnfiltered,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  allSelected,
  onRoleChange,
  onToggleStatus,
  onRemoveStart,
  confirmRemoveId,
  onRemoveCancel,
  onRemoveConfirm,
}: {
  members: Member[]
  totalUnfiltered: number
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
  onToggleSelectAll: () => void
  allSelected: boolean
  onRoleChange: (memberId: string, role: MemberRole) => void
  onToggleStatus: (member: Member) => void
  onRemoveStart: (id: string) => void
  confirmRemoveId: string | null
  onRemoveCancel: () => void
  onRemoveConfirm: (id: string) => void
}) {
  if (members.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <div className="inline-flex h-12 w-12 rounded-2xl bg-white/5 items-center justify-center mb-3">
          <Users className="h-5 w-5 text-gray-500" />
        </div>
        <p className="text-sm text-gray-300 font-medium">
          {totalUnfiltered === 0 ? "Nenhum membro ainda" : "Nenhum membro encontrado"}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {totalUnfiltered === 0
            ? "Convide pessoas para começar."
            : "Tente outra busca."}
        </p>
      </div>
    )
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-white/10 text-left text-gray-500 text-xs uppercase tracking-wide">
          <th className="py-3 pl-5 pr-2 w-8">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={onToggleSelectAll}
              className="h-4 w-4 rounded border-white/20 bg-white/5 text-violet-500 focus:ring-2 focus:ring-violet-500/50 cursor-pointer"
              aria-label="Selecionar todos"
            />
          </th>
          <th className="py-3 px-5 font-medium">Pessoa</th>
          <th className="py-3 px-5 font-medium">Papel</th>
          <th className="py-3 px-5 font-medium">Status</th>
          <th className="py-3 px-5 font-medium">Última atividade</th>
          <th className="py-3 px-5 font-medium w-12" aria-label="Ações" />
        </tr>
      </thead>
      <tbody>
        {members.map((m) => {
          const isSelected = selectedIds.has(m.id)
          const isOwner = m.role === "owner"
          const isConfirmingRemove = confirmRemoveId === m.id
          return (
            <Fragment key={m.id}>
              <tr
                className={`border-b border-white/5 transition-colors ${
                  isSelected ? "bg-violet-500/[0.06]" : "hover:bg-white/[0.04]"
                }`}
              >
                <td className="py-3 pl-5 pr-2">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    disabled={isOwner}
                    onChange={() => onToggleSelect(m.id)}
                    className="h-4 w-4 rounded border-white/20 bg-white/5 text-violet-500 focus:ring-2 focus:ring-violet-500/50 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                    aria-label={`Selecionar ${m.name ?? m.email}`}
                  />
                </td>
                <td className="py-3 px-5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center text-[11px] font-semibold shrink-0">
                      {m.initials ?? m.email.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {m.name ?? m.email}
                      </p>
                      {m.name && <p className="text-xs text-gray-500 truncate">{m.email}</p>}
                    </div>
                  </div>
                </td>
                <td className="py-3 px-5">
                  {isOwner ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/15 text-amber-300">
                      <ShieldCheck className="h-3 w-3" />
                      {ROLE_LABELS.owner}
                    </span>
                  ) : (
                    <InlineRolePicker
                      value={m.role}
                      onChange={(r) => onRoleChange(m.id, r)}
                    />
                  )}
                </td>
                <td className="py-3 px-5">
                  <StatusPill status={m.status} />
                </td>
                <td className="py-3 px-5 text-xs text-gray-400">
                  {m.lastActiveAt ? timeAgo(m.lastActiveAt) : "—"}
                </td>
                <td className="py-3 px-5">
                  {!isOwner && (
                    <RowActionsMenu
                      member={m}
                      onToggleStatus={() => onToggleStatus(m)}
                      onRemove={() => onRemoveStart(m.id)}
                    />
                  )}
                </td>
              </tr>
              {isConfirmingRemove && (
                <tr className="bg-red-500/5 border-b border-red-500/10">
                  <td colSpan={6} className="py-3 px-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-red-300">
                        Remover <span className="font-semibold">{m.email}</span> permanentemente da universidade?
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={onRemoveCancel}
                          className="px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-white transition-colors"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={() => onRemoveConfirm(m.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-300 bg-red-500/15 hover:bg-red-500/25 transition-colors"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </Fragment>
          )
        })}
      </tbody>
    </table>
  )
}

function InlineRolePicker({
  value,
  onChange,
}: {
  value: MemberRole
  onChange: (r: MemberRole) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/5 hover:bg-white/10 text-gray-300 transition-colors"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {ROLE_LABELS[value]}
        <ChevronDown className="h-3 w-3 text-gray-500" />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute left-0 top-[calc(100%+4px)] z-20 w-56 rounded-xl bg-[#1c1c25] border border-white/10 shadow-2xl py-1 max-h-72 overflow-y-auto"
        >
          {SELECTABLE_ROLES.map((r) => (
            <li key={r}>
              <button
                type="button"
                role="option"
                aria-selected={value === r}
                onClick={() => {
                  onChange(r)
                  setOpen(false)
                }}
                className={`w-full text-left px-3 py-2 text-xs transition-colors flex items-start gap-2 ${
                  value === r ? "bg-violet-500/10" : "hover:bg-white/5"
                }`}
              >
                <span
                  className={`mt-0.5 h-3 w-3 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    value === r ? "border-violet-500" : "border-white/20"
                  }`}
                >
                  {value === r && <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-medium text-gray-100">{ROLE_LABELS[r]}</span>
                  <span className="block text-gray-500 mt-0.5 text-[10px]">
                    {ROLE_DESCRIPTIONS[r]}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function RowActionsMenu({
  member,
  onToggleStatus,
  onRemove,
}: {
  member: Member
  onToggleStatus: () => void
  onRemove: () => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
        aria-label="Ações"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+4px)] z-20 w-52 rounded-xl bg-[#1c1c25] border border-white/10 shadow-2xl py-1"
        >
          <button
            role="menuitem"
            onClick={() => {
              onToggleStatus()
              setOpen(false)
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-200 hover:bg-white/5 transition-colors"
          >
            {member.status === "active" ? (
              <>
                <UserMinus className="h-3.5 w-3.5" />
                Desativar acesso
              </>
            ) : (
              <>
                <UserCheck className="h-3.5 w-3.5" />
                Reativar acesso
              </>
            )}
          </button>
          <button
            role="menuitem"
            onClick={() => {
              onRemove()
              setOpen(false)
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remover da universidade
          </button>
        </div>
      )}
    </div>
  )
}

function BulkActionsBar({
  selectedCount,
  onClear,
  onChangeRole,
  onDeactivate,
  onRemove,
}: {
  selectedCount: number
  onClear: () => void
  onChangeRole: (role: MemberRole) => void
  onDeactivate: () => void
  onRemove: () => void
}) {
  const [showRolePicker, setShowRolePicker] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setShowRolePicker(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  return (
    <div className="flex items-center justify-between gap-3 px-5 py-3 bg-violet-500/[0.05] border-b border-violet-500/20">
      <div className="flex items-center gap-3">
        <button
          onClick={onClear}
          className="p-1 rounded-md text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Desmarcar seleção"
        >
          <XIcon className="h-3.5 w-3.5" />
        </button>
        <p className="text-xs font-medium text-violet-200">
          {selectedCount} {selectedCount === 1 ? "membro selecionado" : "membros selecionados"}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative" ref={ref}>
          <button
            onClick={() => setShowRolePicker((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            Mudar papel
            <ChevronDown className="h-3 w-3" />
          </button>
          {showRolePicker && (
            <ul
              role="listbox"
              className="absolute right-0 top-[calc(100%+4px)] z-20 w-48 rounded-xl bg-[#1c1c25] border border-white/10 shadow-2xl py-1"
            >
              {SELECTABLE_ROLES.map((r) => (
                <li key={r}>
                  <button
                    role="option"
                    onClick={() => {
                      onChangeRole(r)
                      setShowRolePicker(false)
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-gray-200 hover:bg-white/5 transition-colors"
                  >
                    {ROLE_LABELS[r]}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          onClick={onDeactivate}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 transition-colors"
        >
          <UserMinus className="h-3.5 w-3.5" />
          Desativar
        </button>
        <button
          onClick={onRemove}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-300 bg-red-500/10 hover:bg-red-500/20 transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Remover
        </button>
      </div>
    </div>
  )
}

function BulkConfirmStrip({
  count,
  action,
  onCancel,
  onConfirm,
}: {
  count: number
  action: "deactivate" | "remove"
  onCancel: () => void
  onConfirm: () => void
}) {
  const isRemove = action === "remove"
  return (
    <div
      className={`px-5 py-3 border-b ${
        isRemove ? "bg-red-500/[0.06] border-red-500/20" : "bg-amber-500/[0.06] border-amber-500/20"
      } flex items-center justify-between gap-3`}
    >
      <p className={`text-xs ${isRemove ? "text-red-300" : "text-amber-300"}`}>
        {isRemove ? "Remover" : "Desativar"} {count} {count === 1 ? "membro" : "membros"}? Essa ação{" "}
        {isRemove ? "não pode ser desfeita." : "pode ser revertida depois."}
      </p>
      <div className="flex items-center gap-2">
        <button
          onClick={onCancel}
          className="px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-white transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={onConfirm}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            isRemove
              ? "text-red-300 bg-red-500/15 hover:bg-red-500/25"
              : "text-amber-300 bg-amber-500/15 hover:bg-amber-500/25"
          }`}
        >
          Confirmar
        </button>
      </div>
    </div>
  )
}

const ACTION_LABELS: Record<AccessAuditEntry["action"], string> = {
  invited: "Convite enviado",
  accepted: "Convite aceito",
  role_changed: "Papel alterado",
  deactivated: "Membro desativado",
  reactivated: "Membro reativado",
  removed: "Membro removido",
  link_created: "Link criado",
  link_revoked: "Link revogado",
  invite_resent: "Convite reenviado",
}

function AuditLogPanel({ entries }: { entries: AccessAuditEntry[] }) {
  if (entries.length === 0) return null
  return (
    <section className="rounded-2xl border border-white/10 bg-[#12121a] overflow-hidden">
      <header className="px-5 py-4 border-b border-white/10 flex items-center gap-3">
        <div className="h-8 w-8 rounded-lg bg-white/5 text-gray-300 flex items-center justify-center">
          <HistoryIcon className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">Log de auditoria</h2>
          <p className="text-[11px] text-gray-500">Últimas ações relacionadas a acesso.</p>
        </div>
      </header>
      <ol className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
        {entries.slice(0, 50).map((e) => (
          <li key={e.id} className="px-5 py-3 flex items-start gap-3">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-violet-500 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-200">
                {ACTION_LABELS[e.action]}
                {e.targetEmail && (
                  <>
                    : <span className="text-white">{e.targetEmail}</span>
                  </>
                )}
              </p>
              {e.details && (
                <p className="text-xs text-gray-500 mt-0.5">{e.details}</p>
              )}
              <p className="text-[10px] text-gray-600 mt-1">
                Por {e.performedBy} · {timeAgo(e.createdAt)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function StatusPill({ status }: { status: Member["status"] }) {
  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        <span className="text-emerald-300">Ativo</span>
      </span>
    )
  }
  if (status === "invited") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs">
        <Clock className="h-3 w-3 text-yellow-400" />
        <span className="text-yellow-300">Convite pendente</span>
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs">
      <span className="h-1.5 w-1.5 rounded-full bg-gray-500" />
      <span className="text-gray-400">Desativado</span>
    </span>
  )
}

function InvitationsTable({
  invitations,
  total,
  onResend,
  onRevoke,
  onCopy,
  onInvite,
}: {
  invitations: Invitation[]
  total: number
  onResend: (id: string) => void
  onRevoke: (id: string) => void
  onCopy: (token: string) => void
  onInvite: () => void
}) {
  if (invitations.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <div className="inline-flex h-12 w-12 rounded-2xl bg-white/5 items-center justify-center mb-3">
          <Mail className="h-5 w-5 text-gray-500" />
        </div>
        <p className="text-sm text-gray-300 font-medium">
          {total === 0 ? "Nenhum convite pendente" : "Nenhum convite encontrado"}
        </p>
        <p className="text-xs text-gray-500 mt-1 mb-4">
          {total === 0
            ? "Convites enviados aparecerão aqui até serem aceitos."
            : "Tente outra busca."}
        </p>
        {total === 0 && (
          <button
            onClick={onInvite}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Convidar pessoas
          </button>
        )}
      </div>
    )
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-white/10 text-left text-gray-500 text-xs uppercase tracking-wide">
          <th className="py-3 px-5 font-medium">Email</th>
          <th className="py-3 px-5 font-medium">Papel</th>
          <th className="py-3 px-5 font-medium">Enviado</th>
          <th className="py-3 px-5 font-medium">Expira em</th>
          <th className="py-3 px-5 font-medium text-right">Ações</th>
        </tr>
      </thead>
      <tbody>
        {invitations.map((inv) => {
          const days = daysUntil(inv.expiresAt)
          return (
            <tr
              key={inv.id}
              className="border-b border-white/5 hover:bg-white/[0.04] transition-colors"
            >
              <td className="py-3 px-5">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-yellow-500/15 text-yellow-400 flex items-center justify-center shrink-0">
                    <Mail className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{inv.email}</p>
                    {(inv.resentCount ?? 0) > 0 && (
                      <p className="text-[11px] text-gray-500">
                        Reenviado {inv.resentCount}x
                      </p>
                    )}
                  </div>
                </div>
              </td>
              <td className="py-3 px-5 text-gray-300">{ROLE_LABELS[inv.role]}</td>
              <td className="py-3 px-5 text-xs text-gray-400">{timeAgo(inv.createdAt)}</td>
              <td className="py-3 px-5 text-xs">
                {days <= 0 ? (
                  <span className="text-red-400">Expirado</span>
                ) : days <= 2 ? (
                  <span className="text-amber-400">{days}d</span>
                ) : (
                  <span className="text-gray-400">{days}d</span>
                )}
              </td>
              <td className="py-3 px-5">
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={() => onCopy(inv.token)}
                    className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                    aria-label="Copiar link"
                    title="Copiar link"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onResend(inv.id)}
                    className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                    aria-label="Reenviar"
                    title="Reenviar convite"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onRevoke(inv.id)}
                    className="p-1.5 rounded-md text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    aria-label="Revogar"
                    title="Revogar convite"
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function LinksTable({
  links,
  onCopy,
  onRevoke,
  onCreate,
}: {
  links: ShareLink[]
  onCopy: (token: string) => void
  onRevoke: (id: string) => void
  onCreate: () => void
}) {
  if (links.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <div className="inline-flex h-12 w-12 rounded-2xl bg-white/5 items-center justify-center mb-3">
          <Link2 className="h-5 w-5 text-gray-500" />
        </div>
        <p className="text-sm text-gray-300 font-medium">Nenhum link criado</p>
        <p className="text-xs text-gray-500 mt-1 mb-4">
          Crie links únicos para compartilhar com times.
        </p>
        <button
          onClick={onCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all"
        >
          <Link2 className="h-3.5 w-3.5" />
          Gerar link
        </button>
      </div>
    )
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-white/10 text-left text-gray-500 text-xs uppercase tracking-wide">
          <th className="py-3 px-5 font-medium">Link</th>
          <th className="py-3 px-5 font-medium">Papel</th>
          <th className="py-3 px-5 font-medium">Usos</th>
          <th className="py-3 px-5 font-medium">Status</th>
          <th className="py-3 px-5 font-medium text-right">Ações</th>
        </tr>
      </thead>
      <tbody>
        {links.map((link) => (
          <tr key={link.id} className="border-b border-white/5 hover:bg-white/[0.04] transition-colors">
            <td className="py-3 px-5">
              <code className="text-xs text-gray-300 font-mono">…{link.token.slice(-12)}</code>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Criado {timeAgo(link.createdAt)}
                {link.expiresAt && ` · Expira em ${daysUntil(link.expiresAt)}d`}
              </p>
            </td>
            <td className="py-3 px-5 text-gray-300">{ROLE_LABELS[link.role]}</td>
            <td className="py-3 px-5 text-gray-300">
              {link.uses}
              {link.maxUses ? `/${link.maxUses}` : ""}
            </td>
            <td className="py-3 px-5">
              {link.enabled ? (
                <span className="inline-flex items-center gap-1.5 text-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="text-emerald-300">Ativo</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-gray-500" />
                  <span className="text-gray-400">Revogado</span>
                </span>
              )}
            </td>
            <td className="py-3 px-5">
              <div className="flex items-center justify-end gap-1">
                {link.enabled && (
                  <button
                    onClick={() => onCopy(link.token)}
                    className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                    aria-label="Copiar link"
                    title="Copiar link"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                )}
                {link.enabled && (
                  <button
                    onClick={() => onRevoke(link.id)}
                    className="p-1.5 rounded-md text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    aria-label="Revogar link"
                    title="Revogar link"
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
