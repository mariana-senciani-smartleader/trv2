
import { useEffect, useState, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@smartleader/ui"
import { getAcademyPages } from "@/lib/studio/academy-library"
import { useStudioDataVersion } from "@/lib/studio/studio-events"
import { UniversityCard } from "@/components/studio/hub/university-card"
import { AcademiesManager } from "@/components/studio/academies/AcademiesManager"
import { ensureUniversityExists, UNIVERSITY_ID } from "@/lib/studio/studio-persistence"
import { loadMembers } from "@/lib/studio/studio-access"
import type { AcademyDraft } from "@/lib/studio/studio-types"
import styles from "./page.module.css"

/* Abas do hub · "Visão geral" (overview) + "Academias" (gerenciamento).
   As antigas "Conteúdos" e "Pessoas" foram defasadas do hub · esses conceitos
   agora vivem dentro de cada academia (Detalhe · Conteúdos + Segmentação). */
type HubTab = "academia" | "academias"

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
  useStudioDataVersion()
  const academies = getAcademyPages()
  const tabParam = searchParams.get("tab")
  const activeTab: HubTab = isHubTab(tabParam) ? tabParam : "academia"

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado a partir de persistência externa (ensureUniversityExists/getAcademies) no mount; não é derivável em render
    setUniversity(ensureUniversityExists())
  }, [])

  const hasContent = universityHasContent(university)
  const openCreateWizard = () =>
    router.push(hasContent ? "/studio/create?mode=reconfigure" : "/studio/create")

  const peopleCount = useMemo(() => {
    if (typeof window === "undefined") return 0
    return loadMembers().length
  }, [])

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
      <main>
        {/* data-theme="dark" · casa os componentes DS (theme-aware por tokens) com
            o shell dark hardcoded do Studio, sem Tailwind/hex nas telas novas. */}
        <div data-theme="dark" className="max-w-7xl mx-auto px-6 py-6">
          <nav className={styles.navigation} aria-label="Gestão da universidade">
            <Link href="/studio" aria-current={activeTab === 'academia' ? 'page' : undefined}>Universidade</Link>
            <Link href="/studio?tab=academias" aria-current={activeTab === 'academias' ? 'page' : undefined}>Academias</Link>
            <Link href="/studio/conteudos">Catálogo de conteúdos</Link>
            <Link href="/studio/trilhas">Trilhas</Link>
            <Link href="/studio/access">Acesso à universidade</Link>
          </nav>
          {activeTab === 'academia' && (
            <header className={styles.intro}>
              <h1>Universidade</h1>
              <p>Organize suas páginas e academias. Os indicadores de aprendizagem ficam em Resultados, no menu Treinamento.</p>
            </header>
          )}

          {activeTab === "academia" && (
            <div>

              {!hasContent ? (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginBottom: "var(--sl-spacing-md)",
                  }}
                >
                  <Button variant="primary" onClick={openCreateWizard}>Criar universidade</Button>
                </div>
              ) : null}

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
                onOpenAcademy={(id) => router.push(`/studio/academy/${id}?returnTo=academias`)}
                onCreateAcademy={() => router.push("/studio/create-academy")}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
