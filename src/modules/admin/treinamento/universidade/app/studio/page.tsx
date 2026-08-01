
import { useEffect, useState, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Tabs } from "@smartleader/ui"
import { StudioHeader } from "@/components/studio/studio-header"
import { HubKpis } from "@/components/studio/hub/hub-kpis"
import { UniversityCard } from "@/components/studio/hub/university-card"
import { AcademiesManager } from "@/components/studio/academies/AcademiesManager"
import { ensureUniversityExists, getAcademies, UNIVERSITY_ID } from "@/lib/studio/studio-persistence"
import { loadMembers } from "@/lib/studio/studio-access"
import type { AcademyDraft } from "@/lib/studio/studio-types"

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

function universityHasContent(university: AcademyDraft | null): boolean {
  const cfg = university?.config
  if (!cfg) return false
  if ((cfg.components?.length ?? 0) > 0) return true
  const landing = cfg.landing
  if (!landing) return false
  if (landing.customLogoUrl) return true
  if (landing.categoryNames && Object.keys(landing.categoryNames).length > 0) return true
  if (landing.categoryDescs && Object.keys(landing.categoryDescs).length > 0) return true
  if (landing.orderedMap && Object.keys(landing.orderedMap).length > 0) return true
  if (landing.sectionOrder && landing.sectionOrder.length > 0) return true
  return false
}

export default function StudioHubPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [university, setUniversity] = useState<AcademyDraft | null>(null)
  const [academies, setAcademies] = useState<AcademyDraft[]>([])
  const tabParam = searchParams.get("tab")
  const initialTab: HubTab = isHubTab(tabParam) ? tabParam : "academia"
  const [activeTab, setActiveTab] = useState<HubTab>(initialTab)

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

  const hasContent = universityHasContent(university)
  const openCreateWizard = () => router.push("/studio/create")

  const peopleCount = useMemo(() => {
    if (typeof window === "undefined") return 0
    return loadMembers().length
  }, [])

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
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

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 8,
                  marginBottom: "var(--sl-spacing-md)",
                }}
              >
                {hasContent ? (
                  <>
                    <button
                      type="button"
                      onClick={openCreateWizard}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        height: 40,
                        padding: "0 14px",
                        border: "1px solid rgba(255,255,255,0.14)",
                        borderRadius: 10,
                        background: "transparent",
                        color: "rgba(255,255,255,0.78)",
                        fontSize: 14,
                        fontWeight: 500,
                        cursor: "pointer",
                      }}
                    >
                      Reconfigurar
                    </button>
                    <button
                      type="button"
                      onClick={() => router.push(`/studio/academy/${UNIVERSITY_ID}`)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        height: 40,
                        padding: "0 16px",
                        border: "none",
                        borderRadius: 10,
                        background: "linear-gradient(90deg, #7c3aed, #4f46e5)",
                        color: "#fff",
                        fontSize: 14,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Editar universidade
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={openCreateWizard}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      height: 40,
                      padding: "0 16px",
                      border: "none",
                      borderRadius: 10,
                      background: "linear-gradient(90deg, #7c3aed, #4f46e5)",
                      color: "#fff",
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Criar universidade
                  </button>
                )}
              </div>

              {university && (
                <UniversityCard
                  university={university}
                  hasContent={hasContent}
                  metrics={{ academiesCount: academies.length, peopleCount }}
                  onEdit={() => router.push(`/studio/academy/${UNIVERSITY_ID}`)}
                  onPreview={() => window.open(`/studio/preview/${UNIVERSITY_ID}`, "_blank")}
                  onChangeTemplate={openCreateWizard}
                />
              )}
            </div>
          )}

          {activeTab === "academias" && (
            <div>
              <AcademiesManager
                onOpenAcademy={(id) => router.push(`/studio/academy/${id}`)}
                onCreateAcademy={() => router.push("/studio/create-academy")}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
