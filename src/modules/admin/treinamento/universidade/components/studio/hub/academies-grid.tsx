
import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import {
  Pencil,
  Copy,
  BarChart3,
  Trash2,
  Plus,
  MoreVertical,
  Search,
  ArrowDownAZ,
  Clock,
  Layers,
} from "lucide-react"
import type { AcademyDraft, AcademyStatus } from "@/lib/studio/studio-types"
import { cn } from "@/lib/utils"

const STATUS_CONFIG: Record<AcademyStatus, { label: string; className: string }> = {
  draft: { label: "Rascunho", className: "bg-gray-500/85 text-gray-100 border-gray-400/40" },
  approval: { label: "Em aprovação", className: "bg-yellow-500/85 text-yellow-950 border-yellow-400/40" },
  approved: { label: "Aprovada", className: "bg-blue-500/85 text-white border-blue-400/40" },
  published: { label: "Publicada", className: "bg-emerald-500/85 text-white border-emerald-400/40" },
  archived: { label: "Arquivada", className: "bg-red-500/85 text-white border-red-400/40" },
}

type StatusFilter = "all" | "draft" | "published" | "approval"
type SortMode = "recent" | "alpha"

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "published", label: "Publicadas" },
  { id: "draft", label: "Rascunhos" },
  { id: "approval", label: "Em aprovação" },
]

interface AcademiesGridProps {
  academies: AcademyDraft[]
  confirmDelete: string | null
  onEdit: (id: string) => void
  onDuplicate: (id: string) => void
  onAnalytics: (id: string) => void
  onAskDelete: (id: string) => void
  onCancelDelete: () => void
  onConfirmDelete: (id: string) => void
  onCreate: () => void
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "agora mesmo"
  if (mins < 60) return `há ${mins}min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `há ${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 30) return `há ${days}d`
  return `há ${Math.floor(days / 30)} meses`
}

export function AcademiesGrid({
  academies,
  confirmDelete,
  onEdit,
  onDuplicate,
  onAnalytics,
  onAskDelete,
  onCancelDelete,
  onConfirmDelete,
  onCreate,
}: AcademiesGridProps) {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [sort, setSort] = useState<SortMode>("recent")

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = academies
    if (statusFilter !== "all") {
      list = list.filter((a) => a.status === statusFilter)
    }
    if (q) {
      list = list.filter((a) => a.name.toLowerCase().includes(q))
    }
    if (sort === "alpha") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    } else {
      list = [...list].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
    }
    return list
  }, [academies, search, statusFilter, sort])

  const isFiltering = statusFilter !== "all" || search.trim().length > 0

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">Academias</h2>
        <button
          onClick={onCreate}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-600/20"
        >
          <Plus className="h-4 w-4" />
          Adicionar academia
        </button>
      </div>

      {academies.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <label className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar academia..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-200 text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              aria-label="Buscar academia"
            />
          </label>
          <div
            role="tablist"
            aria-label="Filtrar por status"
            className="flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 p-1"
          >
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === f.id}
                onClick={() => setStatusFilter(f.id)}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-medium transition-colors",
                  statusFilter === f.id
                    ? "bg-violet-500/20 text-violet-200"
                    : "text-gray-400 hover:text-white hover:bg-white/5",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <SortDropdown sort={sort} onChange={setSort} />
        </div>
      )}

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((academy) => (
            <AcademyCard
              key={academy.id}
              academy={academy}
              isConfirmingDelete={confirmDelete === academy.id}
              onEdit={() => onEdit(academy.id)}
              onDuplicate={() => onDuplicate(academy.id)}
              onAnalytics={() => onAnalytics(academy.id)}
              onAskDelete={() => onAskDelete(academy.id)}
              onCancelDelete={onCancelDelete}
              onConfirmDelete={() => onConfirmDelete(academy.id)}
            />
          ))}
        </div>
      ) : academies.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02]">
          <Layers className="h-14 w-14 text-white/10 mb-4" />
          <h3 className="text-base font-semibold text-white/70 mb-1">Nenhuma academia ainda</h3>
          <p className="text-sm text-gray-500 mb-6 max-w-sm">
            Adicione academias dentro da sua universidade (Liderança, Vendas, Inovação, etc.).
          </p>
          <button
            onClick={onCreate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all"
          >
            <Plus className="h-4 w-4" />
            Adicionar primeira academia
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02]">
          <Search className="h-10 w-10 text-white/10 mb-3" />
          <p className="text-sm font-medium text-white/70 mb-1">
            Nenhuma academia encontrada
          </p>
          <p className="text-xs text-gray-500">
            {isFiltering ? "Tente ajustar os filtros ou a busca." : ""}
          </p>
        </div>
      )}
    </section>
  )
}

interface AcademyCardProps {
  academy: AcademyDraft
  isConfirmingDelete: boolean
  onEdit: () => void
  onDuplicate: () => void
  onAnalytics: () => void
  onAskDelete: () => void
  onCancelDelete: () => void
  onConfirmDelete: () => void
}

function AcademyCard({
  academy,
  isConfirmingDelete,
  onEdit,
  onDuplicate,
  onAnalytics,
  onAskDelete,
  onCancelDelete,
  onConfirmDelete,
}: AcademyCardProps) {
  const status = STATUS_CONFIG[academy.status]
  const thumb = academy.thumbnail
  const isDataUrl = typeof thumb === "string" && thumb.startsWith("data:")
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    function onDocClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", onDocClick)
    return () => document.removeEventListener("mousedown", onDocClick)
  }, [menuOpen])

  return (
    <div className="group bg-[#12121a] border border-white/10 rounded-2xl overflow-hidden hover:border-violet-500/30 transition-all duration-200">
      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900">
        {thumb ? (
          <Image
            src={thumb}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            unoptimized={isDataUrl}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center px-6">
            <span className="text-lg font-bold text-white/60 text-center leading-snug">
              {academy.name}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
        {/* Status badge sobreposto */}
        <span
          className={cn(
            "absolute top-3 right-3 inline-flex items-center text-[11px] px-2.5 py-1 rounded-full font-semibold border backdrop-blur-md",
            status.className,
          )}
        >
          {status.label}
        </span>
      </div>

      <div className="p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-white text-base truncate min-w-0" title={academy.name}>
            {academy.name}
          </h3>
        </div>
        <p className="text-xs text-gray-500">
          Editado {timeAgo(academy.updatedAt)}
        </p>

        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={onEdit}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" />
            Editar
          </button>
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={`Mais ações para ${academy.name}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-10 z-30 w-44 rounded-xl border border-white/10 bg-[#161620] shadow-2xl py-1.5"
              >
                <button
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    onDuplicate()
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-200 hover:bg-white/5 transition-colors"
                >
                  <Copy className="h-3.5 w-3.5 text-gray-400" />
                  Duplicar
                </button>
                <button
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    onAnalytics()
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-200 hover:bg-white/5 transition-colors"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-gray-400" />
                  Analytics
                </button>
                <div className="my-1 mx-2 h-px bg-white/10" />
                <button
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    onAskDelete()
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-300 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Excluir
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {isConfirmingDelete && (
        <div className="border-t border-white/5 px-4 py-3 bg-red-500/5 flex items-center justify-between gap-2">
          <span className="text-xs text-red-300">Excluir esta academia?</span>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={onCancelDelete}
              className="px-3 py-1 rounded-lg text-xs text-gray-400 hover:text-white transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={onConfirmDelete}
              className="px-3 py-1 rounded-lg text-xs text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-colors font-medium"
            >
              Confirmar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

interface SortDropdownProps {
  sort: SortMode
  onChange: (next: SortMode) => void
}

function SortDropdown({ sort, onChange }: SortDropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onDoc)
    return () => document.removeEventListener("mousedown", onDoc)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-gray-200 text-sm hover:bg-white/10 transition-colors"
      >
        {sort === "recent" ? (
          <Clock className="h-3.5 w-3.5" />
        ) : (
          <ArrowDownAZ className="h-3.5 w-3.5" />
        )}
        {sort === "recent" ? "Mais recentes" : "A-Z"}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-11 z-30 w-44 rounded-xl border border-white/10 bg-[#161620] shadow-2xl py-1.5"
        >
          <button
            role="menuitem"
            onClick={() => {
              onChange("recent")
              setOpen(false)
            }}
            className={cn(
              "w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors",
              sort === "recent"
                ? "text-violet-200 bg-violet-500/10"
                : "text-gray-200 hover:bg-white/5",
            )}
          >
            <Clock className="h-3.5 w-3.5" />
            Mais recentes
          </button>
          <button
            role="menuitem"
            onClick={() => {
              onChange("alpha")
              setOpen(false)
            }}
            className={cn(
              "w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors",
              sort === "alpha"
                ? "text-violet-200 bg-violet-500/10"
                : "text-gray-200 hover:bg-white/5",
            )}
          >
            <ArrowDownAZ className="h-3.5 w-3.5" />
            Alfabética A-Z
          </button>
        </div>
      )}
    </div>
  )
}
