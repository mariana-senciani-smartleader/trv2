
import { useEffect, useState, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Plus, MoreVertical, GripVertical, X, Sparkles } from "lucide-react"
import { StudioHeader } from "@/components/studio/studio-header"
import { PeopleTab } from "@/components/studio/access/people-tab"
import { UniversityTemplatesModal } from "@/components/studio/templates/university-templates-modal"
import { HubKpis } from "@/components/studio/hub/hub-kpis"
import { UniversityCard } from "@/components/studio/hub/university-card"
import { AcademiesGrid } from "@/components/studio/hub/academies-grid"
import { ensureUniversityExists, getAcademies, deleteAcademy, duplicateAcademy, saveAcademy, UNIVERSITY_ID } from "@/lib/studio/studio-persistence"
import { loadMembers } from "@/lib/studio/studio-access"
import { getConteudos, formatEnrolled, type ConteudoItem, type ConteudoTipo } from "@/lib/studio/studio-conteudos-data"
import type { AcademyDraft } from "@/lib/studio/studio-types"
import type { StudioTemplate } from "@/lib/studio/studio-templates"
import { cn } from "@/lib/utils"

type HubTab = "academia" | "conteudos" | "pessoas"

const TIPO_PILL: Record<ConteudoTipo, string> = {
  video: "bg-blue-500/20 text-blue-300",
  curso: "bg-blue-500/20 text-blue-300",
  trilha: "bg-emerald-500/20 text-emerald-300",
}

/** Drawer que exibe o conteúdo (vídeo, PDF, SCORM) ao clicar na linha. */
function ConteudoViewerDrawer({
  item,
  onClose,
}: {
  item: ConteudoItem | null
  onClose: () => void
}) {
  if (!item) return null

  const kind = item.contentKind
  const url = item.contentUrl

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" aria-hidden onClick={onClose} />
      <div className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-2xl bg-[#12121a] border-l border-white/10 shadow-xl flex flex-col animate-in slide-in-from-right duration-200">
        <div className="flex items-center justify-between shrink-0 px-4 py-3 border-b border-white/10">
          <h3 className="font-semibold text-white truncate pr-2">{item.name}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 min-h-0 flex flex-col p-4">
          <p className="text-xs text-gray-500 mb-2 capitalize">
            {kind === "video" && "Vídeo"}
            {kind === "pdf" && "PDF"}
            {kind === "scorm" && "SCORM"}
            {kind === "article" && "Artigo"}
          </p>
          {kind === "video" && (
            <video
              key={url}
              src={url}
              controls
              className="w-full rounded-lg bg-black aspect-video"
              playsInline
            />
          )}
          {(kind === "pdf" || kind === "scorm") && (
            <iframe
              key={url}
              src={url}
              title={item.name}
              className="w-full flex-1 min-h-[400px] rounded-lg bg-white border border-white/10"
            />
          )}
          {kind === "article" && (
            <div className="flex-1 flex items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-500 text-sm">
              Conteúdo em texto/artigo. Em produção, exibir aqui o corpo do conteúdo ou link para a página.
            </div>
          )}
        </div>
      </div>
    </>
  )
}

interface ConteudosTabProps {
  academiesForFilter: AcademyDraft[]
  academyFilter: string | null
  onAcademyFilterChange: (id: string | null) => void
  search: string
  onSearchChange: (v: string) => void
  conteudos: ConteudoItem[]
}

function ConteudosTab({
  academiesForFilter,
  academyFilter,
  onAcademyFilterChange,
  search,
  onSearchChange,
  conteudos,
}: ConteudosTabProps) {
  const [visibleOverrides, setVisibleOverrides] = useState<Record<string, boolean>>({})
  const [selectedConteudo, setSelectedConteudo] = useState<ConteudoItem | null>(null)

  const effectiveVisible = (item: ConteudoItem) => item.id in visibleOverrides ? visibleOverrides[item.id] : item.visible

  const toggleVisible = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setVisibleOverrides((prev) => ({ ...prev, [id]: !(prev[id] ?? conteudos.find((c) => c.id === id)?.visible) }))
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#12121a] overflow-hidden">
      <ConteudoViewerDrawer item={selectedConteudo} onClose={() => setSelectedConteudo(null)} />
      <div className="p-5 border-b border-white/10">
        <h2 className="text-lg font-semibold text-white mb-4">Conteúdos da Academia</h2>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={academyFilter ?? ""}
              onChange={(e) => onAcademyFilterChange(e.target.value || null)}
              className="rounded-lg border border-white/10 bg-white/5 text-gray-200 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            >
              <option value="">Todas as academias</option>
              {academiesForFilter.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <input
              type="search"
              placeholder="Buscar cursos..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="rounded-lg border border-white/10 bg-white/5 text-gray-200 text-sm px-3 py-2 w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-violet-500/50 placeholder:text-gray-500"
            />
          </div>
          <button
            type="button"
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all shrink-0"
          >
            <Plus className="h-4 w-4" />
            Adicionar Curso
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-gray-500 font-medium">
              <th className="py-3 px-4 w-8" aria-hidden />
              <th className="py-3 px-4">Conteúdo</th>
              <th className="py-3 px-4">Tipo</th>
              <th className="py-3 px-4">Duração</th>
              <th className="py-3 px-4">Inscritos</th>
              <th className="py-3 px-4">Visível</th>
              <th className="py-3 px-4 w-12" aria-hidden />
            </tr>
          </thead>
          <tbody>
            {conteudos.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-gray-500">
                  Nenhum conteúdo encontrado.
                </td>
              </tr>
            ) : (
              conteudos.map((item) => (
                <tr
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedConteudo(item)}
                  onKeyDown={(e) => e.key === "Enter" && setSelectedConteudo(item)}
                  className="border-b border-white/5 hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4 text-gray-500" onClick={(e) => e.stopPropagation()}>
                    <GripVertical className="h-4 w-4" aria-hidden />
                  </td>
                  <td className="py-3 px-4 font-medium text-white">{item.name}</td>
                  <td className="py-3 px-4">
                    <span className={cn("inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize", TIPO_PILL[item.type])}>
                      {item.type === "trilha" ? "Trilha" : item.type === "curso" ? "Curso" : "Vídeo"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-400">{item.duration}</td>
                  <td className="py-3 px-4 text-gray-400">{formatEnrolled(item.enrolled)}</td>
                  <td className="py-3 px-4">
                    {(() => {
                      const isOn = effectiveVisible(item)
                      const thumbClass = isOn ? "translate-x-5 ml-0.5" : "translate-x-[2px]"
                      return (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isOn}
                          onClick={(e) => toggleVisible(item.id, e)}
                          className={cn(
                            "relative inline-flex h-6 w-10 shrink-0 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500/50",
                            isOn ? "bg-emerald-500/60" : "bg-gray-600"
                          )}
                        >
                          <span className={cn("inline-block h-5 w-5 rounded-full bg-white shadow transition-transform mt-0.5", thumbClass)} />
                        </button>
                      )
                    })()}
                  </td>
                  <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-colors"
                      aria-label="Ações"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

const TABS: { id: HubTab; label: string }[] = [
  { id: "academia", label: "Visão geral" },
  { id: "conteudos", label: "Conteúdos" },
  { id: "pessoas", label: "Pessoas" },
]

function isHubTab(value: string | null): value is HubTab {
  return value === "academia" || value === "conteudos" || value === "pessoas"
}

export default function StudioHubPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [university, setUniversity] = useState<AcademyDraft | null>(null)
  const [academies, setAcademies] = useState<AcademyDraft[]>([])
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const tabParam = searchParams.get("tab")
  const initialTab: HubTab = isHubTab(tabParam) ? tabParam : "academia"
  const [activeTab, setActiveTab] = useState<HubTab>(initialTab)
  const [conteudosAcademyFilter, setConteudosAcademyFilter] = useState<string | null>(null)
  const [conteudosSearch, setConteudosSearch] = useState("")
  const autoOpenInvite = searchParams.get("invite") === "1"
  const [templatesOpen, setTemplatesOpen] = useState(false)
  const [templateApplyToast, setTemplateApplyToast] = useState<string | null>(null)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado a partir de persistência externa (ensureUniversityExists/getAcademies) no mount; não é derivável em render
    setUniversity(ensureUniversityExists())
    setAcademies(getAcademies())
  }, [])

  useEffect(() => {
    if (isHubTab(tabParam) && tabParam !== activeTab) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza aba ativa com o query param externo (tabParam) da URL; não é derivável em render
      setActiveTab(tabParam)
    }
  }, [tabParam, activeTab])

  function changeTab(tab: HubTab) {
    setActiveTab(tab)
    const sp = new URLSearchParams(searchParams.toString())
    if (tab === "academia") sp.delete("tab")
    else sp.set("tab", tab)
    sp.delete("invite")
    const qs = sp.toString()
    router.replace(qs ? `/studio?${qs}` : "/studio", { scroll: false })
  }

  function refresh() {
    setAcademies(getAcademies())
  }

  function handleDuplicate(id: string) {
    duplicateAcademy(id)
    refresh()
  }

  function handleDelete(id: string) {
    deleteAcademy(id)
    setConfirmDelete(null)
    refresh()
  }

  function handleApplyUniversityTemplate(template: StudioTemplate) {
    if (!university) return
    const updated: AcademyDraft = {
      ...university,
      name: university.name,
      config: JSON.parse(JSON.stringify(template.config)),
      updatedAt: new Date().toISOString(),
      status: "draft",
    }
    saveAcademy(updated)
    setUniversity(updated)
    setTemplateApplyToast(`Template "${template.name}" aplicado. Revise e publique.`)
    setTimeout(() => setTemplateApplyToast(null), 4000)
    setTimeout(() => router.push(`/studio/academy/${UNIVERSITY_ID}`), 600)
  }

  const universityHasContent = (() => {
    const cfg = university?.config
    if (!cfg) return false
    if ((cfg.components?.length ?? 0) > 0) return true
    const landing = cfg.landing
    if (!landing) return false
    if (landing.customLogoUrl) return true
    if (landing.categoryNames && Object.keys(landing.categoryNames).length > 0) return true
    if (landing.categoryDescs && Object.keys(landing.categoryDescs).length > 0) return true
    if (landing.orderedMap && Object.keys(landing.orderedMap).length > 0) return true
    return false
  })()

  const allAcademiesForFilter = useMemo(() => {
    if (!university) return []
    return [university, ...academies]
  }, [university, academies])

  const conteudosList = useMemo(() => {
    const list = getConteudos(conteudosAcademyFilter)
    if (!conteudosSearch.trim()) return list
    const q = conteudosSearch.trim().toLowerCase()
    return list.filter((c) => c.name.toLowerCase().includes(q))
  }, [conteudosAcademyFilter, conteudosSearch])

  const peopleCount = useMemo(() => {
    if (typeof window === "undefined") return 0
    return loadMembers().length
  }, [])

  return (
    <>
      <StudioHeader />

      <main className="pt-12 md:pt-14">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <nav
            role="tablist"
            aria-label="Abas da universidade"
            className="flex gap-6 border-b border-white/10 mb-6 overflow-x-auto"
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`tabpanel-${tab.id}`}
                onClick={() => changeTab(tab.id)}
                className={cn(
                  "pb-3 text-sm font-medium transition-colors border-b-2 -mb-px whitespace-nowrap",
                  activeTab === tab.id
                    ? "text-white border-violet-500"
                    : "text-gray-500 border-transparent hover:text-gray-300"
                )}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {activeTab === "academia" && (
            <div role="tabpanel" id="tabpanel-academia" aria-labelledby="tab-academia">
              <HubKpis
                university={university}
                academies={academies}
                onNavigate={(tab) => changeTab(tab)}
                onOpenPreview={() =>
                  window.open(`/studio/preview/${UNIVERSITY_ID}`, "_blank")
                }
              />

              {university && (
                <UniversityCard
                  university={university}
                  hasContent={universityHasContent}
                  metrics={{
                    academiesCount: academies.length,
                    peopleCount,
                  }}
                  onEdit={() => router.push(`/studio/academy/${UNIVERSITY_ID}`)}
                  onPreview={() =>
                    window.open(`/studio/preview/${UNIVERSITY_ID}`, "_blank")
                  }
                  onChangeTemplate={() => setTemplatesOpen(true)}
                />
              )}

              <AcademiesGrid
                academies={academies}
                confirmDelete={confirmDelete}
                onEdit={(id) => router.push(`/studio/academy/${id}`)}
                onDuplicate={handleDuplicate}
                onAnalytics={(id) => router.push(`/studio/academy/${id}/analytics`)}
                onAskDelete={(id) => setConfirmDelete(id)}
                onCancelDelete={() => setConfirmDelete(null)}
                onConfirmDelete={handleDelete}
                onCreate={() => router.push("/studio/create")}
              />
            </div>
          )}

          {activeTab === "conteudos" && (
            <div role="tabpanel" id="tabpanel-conteudos" aria-labelledby="tab-conteudos">
              <ConteudosTab
                academiesForFilter={allAcademiesForFilter}
                academyFilter={conteudosAcademyFilter}
                onAcademyFilterChange={setConteudosAcademyFilter}
                search={conteudosSearch}
                onSearchChange={setConteudosSearch}
                conteudos={conteudosList}
              />
            </div>
          )}

          {activeTab === "pessoas" && (
            <div role="tabpanel" id="tabpanel-pessoas" aria-labelledby="tab-pessoas">
              <PeopleTab autoOpenInvite={autoOpenInvite} />
            </div>
          )}
        </div>
      </main>

      <UniversityTemplatesModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onApply={handleApplyUniversityTemplate}
        hasExistingContent={universityHasContent}
      />

      {templateApplyToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium shadow-2xl shadow-emerald-600/30 animate-in slide-in-from-bottom-4"
        >
          <Sparkles className="h-4 w-4" />
          {templateApplyToast}
        </div>
      )}
    </>
  )
}
