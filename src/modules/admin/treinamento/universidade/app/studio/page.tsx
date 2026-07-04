
import { useEffect, useState, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Sparkles } from "lucide-react"
import { Tabs } from "@smartleader/ui"
import { StudioHeader } from "@/components/studio/studio-header"
import { UniversityTemplatesModal } from "@/components/studio/templates/university-templates-modal"
import { HubKpis } from "@/components/studio/hub/hub-kpis"
import { UniversityCard } from "@/components/studio/hub/university-card"
import { AcademiesManager } from "@/components/studio/academies/AcademiesManager"
import { ensureUniversityExists, getAcademies, saveAcademy, UNIVERSITY_ID } from "@/lib/studio/studio-persistence"
import { loadMembers } from "@/lib/studio/studio-access"
import type { AcademyDraft } from "@/lib/studio/studio-types"
import type { StudioTemplate } from "@/lib/studio/studio-templates"

/* Abas do hub · "Visão geral" (overview) + "Academias" (gerenciamento).
   As antigas "Conteúdos" e "Pessoas" foram defasadas do hub · esses conceitos
   agora vivem dentro de cada academia (Detalhe · Conteúdos + Segmentação). */
type HubTab = "academia" | "academias"

const TABS: { id: HubTab; label: string }[] = [
  { id: "academia", label: "Visão geral" },
  { id: "academias", label: "Academias" },
]

function isHubTab(value: string | null): value is HubTab {
  return value === "academia" || value === "academias"
}

export default function StudioHubPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [university, setUniversity] = useState<AcademyDraft | null>(null)
  const [academies, setAcademies] = useState<AcademyDraft[]>([])
  const tabParam = searchParams.get("tab")
  const initialTab: HubTab = isHubTab(tabParam) ? tabParam : "academia"
  const [activeTab, setActiveTab] = useState<HubTab>(initialTab)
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
    const qs = sp.toString()
    router.replace(qs ? `/studio?${qs}` : "/studio", { scroll: false })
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

  const peopleCount = useMemo(() => {
    if (typeof window === "undefined") return 0
    return loadMembers().length
  }, [])

  return (
    <>
      <StudioHeader />

      <main className="pt-12 md:pt-14">
        {/* data-theme="dark" · casa os componentes DS (theme-aware por tokens) com
            o shell dark hardcoded do Studio, sem Tailwind/hex nas telas novas. */}
        <div data-theme="dark" className="max-w-7xl mx-auto px-6 py-6">
          <div style={{ marginBottom: "var(--sl-spacing-xl)" }}>
            <Tabs
              items={TABS.map((t) => ({ label: t.label }))}
              value={TABS.find((t) => t.id === activeTab)?.label ?? "Visão geral"}
              onChange={(label) => {
                const next = TABS.find((t) => t.label === label)
                if (next) changeTab(next.id)
              }}
              aria-label="Abas da universidade"
            />
          </div>

          {activeTab === "academia" && (
            <div>
              <HubKpis
                university={university}
                academies={academies}
                onNavigate={() => changeTab("academias")}
                onOpenPreview={() => window.open(`/studio/preview/${UNIVERSITY_ID}`, "_blank")}
              />

              {university && (
                <UniversityCard
                  university={university}
                  hasContent={universityHasContent}
                  metrics={{ academiesCount: academies.length, peopleCount }}
                  onEdit={() => router.push(`/studio/academy/${UNIVERSITY_ID}`)}
                  onPreview={() => window.open(`/studio/preview/${UNIVERSITY_ID}`, "_blank")}
                  onChangeTemplate={() => setTemplatesOpen(true)}
                />
              )}
            </div>
          )}

          {activeTab === "academias" && (
            <div>
              <AcademiesManager onOpenAcademy={(id) => router.push(`/studio/academy/${id}`)} />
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
