
import { useState, useCallback, useEffect, useMemo, Suspense } from "react"
import Image from "next/image"
import { usePathname, useSearchParams } from "next/navigation"
import { HeroSection } from "@/components/hero-section"
import { UniversityLanding } from "@/components/university-landing"
import { StudentHistoryPage } from "@/components/student-history-page"
import { TrainingCalendarPage } from "@/components/training-calendar-page"
import { SearchModal } from "@/components/search-modal"
import { ErrorBoundary } from "@/components/error-boundary"
import { FavoritesProvider } from "@/components/favorites-context"
import { AdminProvider } from "@/contexts/admin-context"
import { AdminCanvas } from "@/components/admin-canvas"
import { TutorialModal } from "@/components/tutorial-modal"
import { SEARCH_MODAL_OPEN_EVENT, OPEN_CALENDAR_PAGE_EVENT } from "@/lib/search-modal-events"
import { academies } from "@/lib/academy-data"
import type { Academy, Company } from "@/lib/academy-data"
import type { AppNavId } from "@/lib/app-nav"
import { loadPublishedAcademy, loadUniversity, UNIVERSITY_ID } from "@/lib/studio/studio-persistence"
import { getAcademyLibrary } from "@/lib/studio/academy-library"
import { useStudioDataVersion } from "@/lib/studio/studio-events"
import { ConfiguredPageContent } from "@/components/configured-page-content"
import { CollaboratorTrainingPage } from "@/components/collaborator-training-page"
import { defaultUniversityCategories } from "@/lib/studio/university-categories"
import { getContents } from "@/lib/studio/catalog-persistence"
import { withCategoryMembers } from "../../course/rules/catalog"
import { useCourseStoreVersion } from "../../course/data/courseStore"
import { UNIVERSITY_ENABLED } from "../../../../../config/features"

/**
 * Conteúdos do colaborador força modo claro (pedido Mariana · 01/12/2026),
 * independente do tema escuro padrão do módulo. São os mesmos tokens shadcn do
 * `globals.css`, só que com valores claros · aplicados inline no root do módulo
 * para o catálogo inteiro (fundo, cards, textos) virar claro. Primary é o azul
 * Smartleader (`#2e90fa`), não o laranja legado da Universidade.
 */
const CONTENTS_LIGHT_THEME: Record<string, string> = {
  "--background": "210 20% 98%",
  "--foreground": "222 22% 16%",
  "--card": "0 0% 100%",
  "--card-foreground": "222 22% 16%",
  "--popover": "0 0% 100%",
  "--popover-foreground": "222 22% 16%",
  "--primary": "212 90% 58%",
  "--primary-foreground": "0 0% 100%",
  "--secondary": "210 20% 95%",
  "--secondary-foreground": "222 15% 30%",
  "--muted": "210 20% 95%",
  "--muted-foreground": "220 9% 46%",
  "--accent": "210 20% 93%",
  "--accent-foreground": "222 22% 16%",
  "--border": "220 16% 90%",
  "--input": "220 16% 90%",
  "--ring": "212 90% 58%",
}

/** Treinamento → Conteúdos (`/training/contents`) · catálogo de cursos do colaborador. */
function isContentsCatalogPath(pathname: string): boolean {
  /* Com a Universidade Corporativa desligada (src/config/features.ts), todo o
     Treinamento do colaborador abre no catálogo de cursos. */
  if (!UNIVERSITY_ENABLED) return true
  return /^\/training\/contents\/?$/.test(pathname)
}

/**
 * Catálogo de cursos · as mesmas fileiras por categoria da Universidade
 * publicada (`UniversityCatalogGroups`), com as categorias do admin ou as
 * padrão. Um curso publicado no editor entra pela categoria que carrega.
 */
function ContentsCatalog() {
  useCourseStoreVersion()
  const published = loadPublishedAcademy(UNIVERSITY_ID)
  const saved = published?.config.landing?.adminCategories ?? loadUniversity()?.config.landing?.adminCategories
  const categories = withCategoryMembers(saved ?? defaultUniversityCategories(), getContents())
  return <CollaboratorTrainingPage categories={categories} />
}

function AcademyUrlSync({ onSync }: { onSync: (academy: Academy) => void }) {
  const searchParams = useSearchParams()
  useEffect(() => {
    const slug = searchParams.get("academy")
    if (!slug) return
    const academy = (loadPublishedAcademy(UNIVERSITY_ID) ? getAcademyLibrary('published') : academies).find((a) => a.slug === slug)
    if (academy) onSync(academy)
  }, [searchParams, onSync])
  return null
}

function PageContent() {
  useStudioDataVersion()
  // Universidade Corporativa renderizada inline no AppShell do Nutshell:
  // TopNav/SidebarNav/MobileDrawer foram removidos pra evitar chrome duplicado.
  // O Nutshell ja fornece TopMenu + SideMenu em volta deste conteudo. Varios
  // setters/handlers (selectedCompany, lightMode, customTheme, mobileDrawer)
  // ficaram sem caller mas seguem declarados pra preservar o resto da logica
  // intacta · ESLint/TS estao com noUnusedLocals=false neste modulo.
  const [selectedAcademy, setSelectedAcademy] = useState<Academy | null>(null)
  const isContentsCatalog = isContentsCatalogPath(usePathname())
  const publishedUniversity = loadPublishedAcademy(UNIVERSITY_ID)
  const publishedAcademy = selectedAcademy ? loadPublishedAcademy(selectedAcademy.slug) : null
  const [selectedCompany] = useState<Company | null>(null)
  const [lightMode, setLightMode] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [searchModalOpen, setSearchModalOpen] = useState(false)
  const [tutorialOpen, setTutorialOpen] = useState(false)
  // Sem SidebarNav o usuario nao consegue alternar entre home/history/calendar
  // manualmente · activeNavId fica fixo em "home" salvo pelos handlers internos
  // (OPEN_CALENDAR_PAGE_EVENT do search modal e alerta de pendencias).
  const [activeNavId, setActiveNavId] = useState<AppNavId>("home")
  const [alertStateActive, setAlertStateActive] = useState(false)
  const [alertModalOpen, setAlertModalOpen] = useState(false)

  // Custom theme picker state
  const [, setCustomThemeId] = useState<string | null>(null)
  const [customThemeVars, setCustomThemeVars] = useState<Record<string, string> | null>(null)
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(null)

  const handleNavChange = useCallback((id: AppNavId) => {
    setActiveNavId(id)
    setSelectedAcademy(null)
  }, [])

  const handleSelectAcademy = useCallback((academy: Academy) => {
    setSelectedAcademy(academy)
    setActiveNavId("home")
  }, [])

  const handleAcademyUrlSync = useCallback((academy: Academy) => {
    setSelectedAcademy(academy)
    setActiveNavId("home")
  }, [])

  // Companies that support dark/light toggle
  const themesWithDarkMode = ["vivara", "estapar", "consigaz", "semparar", "amcor", "torra", "am", "milkymoo", "thyssen"]
  const companyTheme = selectedCompany?.theme
  const hasDarkMode = companyTheme ? themesWithDarkMode.includes(companyTheme) : false

  // All companies with dark mode: default (lightMode=false) = dark, lightMode=true = light
  const themeId = (() => {
    if (!companyTheme || companyTheme === "default") return null
    if (companyTheme === "vivara") {
      return lightMode ? "vivara-light" : "vivara"
    }
    if (hasDarkMode) {
      return lightMode ? companyTheme : `${companyTheme}-dark`
    }
    return companyTheme
  })()

  // Reset light mode and custom theme when switching companies
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset de estado derivado de troca de empresa (external prop change); refatorar pra render mudaria o comportamento de reset
    setLightMode(false)
    setCustomThemeId(null)
    setCustomThemeVars(null)
    setCustomLogoUrl(null)
  }, [selectedCompany])

  // Theme variable maps -- applied directly to override :root
  const themeVars: Record<string, Record<string, string>> = {
    vivara: {
      "--background": "0 0% 0%",
      "--foreground": "40 20% 95%",
      "--card": "0 0% 4%",
      "--card-foreground": "40 20% 95%",
      "--popover": "0 0% 4%",
      "--popover-foreground": "40 20% 95%",
      "--primary": "38 55% 52%",
      "--primary-foreground": "0 0% 0%",
      "--secondary": "0 0% 7%",
      "--secondary-foreground": "40 10% 80%",
      "--muted": "0 0% 7%",
      "--muted-foreground": "0 0% 45%",
      "--accent": "0 0% 9%",
      "--accent-foreground": "40 20% 95%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "0 0% 10%",
      "--input": "0 0% 10%",
      "--ring": "38 55% 52%",
      "--sidebar-background": "0 0% 0%",
      "--sidebar-foreground": "0 0% 45%",
      "--sidebar-primary": "40 20% 95%",
      "--sidebar-primary-foreground": "0 0% 0%",
      "--sidebar-accent": "0 0% 5%",
      "--sidebar-accent-foreground": "40 20% 95%",
      "--sidebar-border": "0 0% 8%",
      "--sidebar-ring": "38 55% 52%",
    },
    "vivara-light": {
      "--background": "30 25% 97%",
      "--foreground": "20 10% 15%",
      "--card": "0 0% 100%",
      "--card-foreground": "20 10% 15%",
      "--popover": "0 0% 100%",
      "--popover-foreground": "20 10% 15%",
      "--primary": "12 65% 62%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "30 20% 93%",
      "--secondary-foreground": "20 10% 25%",
      "--muted": "30 15% 94%",
      "--muted-foreground": "20 8% 45%",
      "--accent": "30 20% 91%",
      "--accent-foreground": "20 10% 15%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "30 15% 88%",
      "--input": "30 15% 90%",
      "--ring": "12 65% 62%",
      "--sidebar-background": "0 0% 100%",
      "--sidebar-foreground": "20 8% 45%",
      "--sidebar-primary": "20 10% 15%",
      "--sidebar-primary-foreground": "0 0% 100%",
      "--sidebar-accent": "30 20% 95%",
      "--sidebar-accent-foreground": "20 10% 15%",
      "--sidebar-border": "30 15% 90%",
      "--sidebar-ring": "12 65% 62%",
    },
    amcor: {
      "--background": "210 40% 98%",
      "--foreground": "215 50% 15%",
      "--card": "0 0% 100%",
      "--card-foreground": "215 50% 15%",
      "--popover": "0 0% 100%",
      "--popover-foreground": "215 50% 15%",
      "--primary": "200 80% 55%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "200 30% 93%",
      "--secondary-foreground": "215 40% 25%",
      "--muted": "210 20% 94%",
      "--muted-foreground": "215 15% 45%",
      "--accent": "200 35% 90%",
      "--accent-foreground": "215 50% 15%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "210 20% 88%",
      "--input": "210 20% 90%",
      "--ring": "200 80% 55%",
      "--sidebar-background": "0 0% 100%",
      "--sidebar-foreground": "215 15% 45%",
      "--sidebar-primary": "215 50% 15%",
      "--sidebar-primary-foreground": "0 0% 100%",
      "--sidebar-accent": "200 30% 95%",
      "--sidebar-accent-foreground": "215 50% 15%",
      "--sidebar-border": "210 20% 90%",
      "--sidebar-ring": "200 80% 55%",
    },
    torra: {
      "--background": "30 30% 98%",
      "--foreground": "20 20% 12%",
      "--card": "0 0% 100%",
      "--card-foreground": "20 20% 12%",
      "--popover": "0 0% 100%",
      "--popover-foreground": "20 20% 12%",
      "--primary": "18 90% 54%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "25 25% 93%",
      "--secondary-foreground": "20 15% 25%",
      "--muted": "25 15% 94%",
      "--muted-foreground": "20 10% 45%",
      "--accent": "25 30% 92%",
      "--accent-foreground": "20 20% 12%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "25 15% 88%",
      "--input": "25 15% 90%",
      "--ring": "18 90% 54%",
      "--sidebar-background": "0 0% 100%",
      "--sidebar-foreground": "20 10% 45%",
      "--sidebar-primary": "20 20% 12%",
      "--sidebar-primary-foreground": "0 0% 100%",
      "--sidebar-accent": "25 25% 95%",
      "--sidebar-accent-foreground": "20 20% 12%",
      "--sidebar-border": "25 15% 90%",
      "--sidebar-ring": "18 90% 54%",
    },
    semparar: {
      "--background": "340 20% 98%",
      "--foreground": "340 15% 12%",
      "--card": "0 0% 100%",
      "--card-foreground": "340 15% 12%",
      "--popover": "0 0% 100%",
      "--popover-foreground": "340 15% 12%",
      "--primary": "340 88% 45%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "340 20% 93%",
      "--secondary-foreground": "340 12% 25%",
      "--muted": "340 12% 94%",
      "--muted-foreground": "340 8% 45%",
      "--accent": "340 22% 92%",
      "--accent-foreground": "340 15% 12%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "340 12% 88%",
      "--input": "340 12% 90%",
      "--ring": "340 88% 45%",
      "--sidebar-background": "0 0% 100%",
      "--sidebar-foreground": "340 8% 45%",
      "--sidebar-primary": "340 15% 12%",
      "--sidebar-primary-foreground": "0 0% 100%",
      "--sidebar-accent": "340 20% 95%",
      "--sidebar-accent-foreground": "340 15% 12%",
      "--sidebar-border": "340 12% 90%",
      "--sidebar-ring": "340 88% 45%",
    },
    aviva: {
      "--background": "188 43% 14%",
      "--foreground": "0 0% 95%",
      "--card": "188 40% 18%",
      "--card-foreground": "0 0% 95%",
      "--popover": "188 40% 18%",
      "--popover-foreground": "0 0% 95%",
      "--primary": "42 75% 57%",
      "--primary-foreground": "188 43% 12%",
      "--secondary": "188 35% 22%",
      "--secondary-foreground": "0 0% 80%",
      "--muted": "188 35% 22%",
      "--muted-foreground": "185 15% 55%",
      "--accent": "188 30% 26%",
      "--accent-foreground": "0 0% 95%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "188 30% 24%",
      "--input": "188 30% 26%",
      "--ring": "42 75% 57%",
      "--sidebar-background": "188 43% 10%",
      "--sidebar-foreground": "185 15% 55%",
      "--sidebar-primary": "0 0% 95%",
      "--sidebar-primary-foreground": "188 43% 14%",
      "--sidebar-accent": "188 35% 18%",
      "--sidebar-accent-foreground": "0 0% 95%",
      "--sidebar-border": "188 30% 20%",
      "--sidebar-ring": "42 75% 57%",
    },
    estapar: {
      "--background": "0 0% 97%",
      "--foreground": "0 0% 8%",
      "--card": "0 0% 100%",
      "--card-foreground": "0 0% 8%",
      "--popover": "0 0% 100%",
      "--popover-foreground": "0 0% 8%",
      "--primary": "0 0% 8%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "0 0% 93%",
      "--secondary-foreground": "0 0% 20%",
      "--muted": "0 0% 94%",
      "--muted-foreground": "0 0% 42%",
      "--accent": "0 0% 92%",
      "--accent-foreground": "0 0% 8%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "0 0% 89%",
      "--input": "0 0% 91%",
      "--ring": "0 0% 8%",
      "--sidebar-background": "0 0% 100%",
      "--sidebar-foreground": "0 0% 42%",
      "--sidebar-primary": "0 0% 8%",
      "--sidebar-primary-foreground": "0 0% 100%",
      "--sidebar-accent": "0 0% 95%",
      "--sidebar-accent-foreground": "0 0% 8%",
      "--sidebar-border": "0 0% 91%",
      "--sidebar-ring": "0 0% 8%",
    },
    consigaz: {
      "--background": "220 30% 97%",
      "--foreground": "228 80% 20%",
      "--card": "0 0% 100%",
      "--card-foreground": "228 80% 20%",
      "--popover": "0 0% 100%",
      "--popover-foreground": "228 80% 20%",
      "--primary": "228 80% 26%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "220 25% 93%",
      "--secondary-foreground": "228 60% 28%",
      "--muted": "220 18% 94%",
      "--muted-foreground": "220 12% 45%",
      "--accent": "220 25% 91%",
      "--accent-foreground": "228 80% 20%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "220 16% 88%",
      "--input": "220 16% 90%",
      "--ring": "228 80% 26%",
      "--sidebar-background": "0 0% 100%",
      "--sidebar-foreground": "220 12% 45%",
      "--sidebar-primary": "228 80% 20%",
      "--sidebar-primary-foreground": "0 0% 100%",
      "--sidebar-accent": "220 25% 95%",
      "--sidebar-accent-foreground": "228 80% 20%",
      "--sidebar-border": "220 16% 90%",
      "--sidebar-ring": "228 80% 26%",
    },
    am: {
      "--background": "215 40% 97%",
      "--foreground": "215 60% 12%",
      "--card": "0 0% 100%",
      "--card-foreground": "215 60% 12%",
      "--popover": "0 0% 100%",
      "--popover-foreground": "215 60% 12%",
      "--primary": "215 85% 25%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "215 25% 93%",
      "--secondary-foreground": "215 45% 20%",
      "--muted": "215 18% 94%",
      "--muted-foreground": "215 12% 42%",
      "--accent": "215 25% 91%",
      "--accent-foreground": "215 60% 12%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "215 16% 88%",
      "--input": "215 16% 90%",
      "--ring": "215 85% 25%",
      "--sidebar-background": "0 0% 100%",
      "--sidebar-foreground": "215 12% 42%",
      "--sidebar-primary": "215 60% 12%",
      "--sidebar-primary-foreground": "0 0% 100%",
      "--sidebar-accent": "215 25% 95%",
      "--sidebar-accent-foreground": "215 60% 12%",
      "--sidebar-border": "215 16% 90%",
      "--sidebar-ring": "215 85% 25%",
    },
    // ─── Dark mode variants ───
    "estapar-dark": {
      "--background": "0 0% 4%",
      "--foreground": "0 0% 92%",
      "--card": "0 0% 7%",
      "--card-foreground": "0 0% 92%",
      "--popover": "0 0% 7%",
      "--popover-foreground": "0 0% 92%",
      "--primary": "0 0% 92%",
      "--primary-foreground": "0 0% 4%",
      "--secondary": "0 0% 10%",
      "--secondary-foreground": "0 0% 75%",
      "--muted": "0 0% 10%",
      "--muted-foreground": "0 0% 48%",
      "--accent": "0 0% 12%",
      "--accent-foreground": "0 0% 92%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "0 0% 14%",
      "--input": "0 0% 14%",
      "--ring": "0 0% 92%",
      "--sidebar-background": "0 0% 3%",
      "--sidebar-foreground": "0 0% 48%",
      "--sidebar-primary": "0 0% 92%",
      "--sidebar-primary-foreground": "0 0% 4%",
      "--sidebar-accent": "0 0% 8%",
      "--sidebar-accent-foreground": "0 0% 92%",
      "--sidebar-border": "0 0% 12%",
      "--sidebar-ring": "0 0% 92%",
    },
    "consigaz-dark": {
      "--background": "228 50% 5%",
      "--foreground": "220 20% 92%",
      "--card": "228 45% 8%",
      "--card-foreground": "220 20% 92%",
      "--popover": "228 45% 8%",
      "--popover-foreground": "220 20% 92%",
      "--primary": "228 70% 55%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "228 35% 12%",
      "--secondary-foreground": "220 15% 75%",
      "--muted": "228 30% 12%",
      "--muted-foreground": "220 12% 50%",
      "--accent": "228 30% 15%",
      "--accent-foreground": "220 20% 92%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "228 25% 14%",
      "--input": "228 25% 14%",
      "--ring": "228 70% 55%",
      "--sidebar-background": "228 50% 4%",
      "--sidebar-foreground": "220 12% 50%",
      "--sidebar-primary": "220 20% 92%",
      "--sidebar-primary-foreground": "228 50% 5%",
      "--sidebar-accent": "228 35% 10%",
      "--sidebar-accent-foreground": "220 20% 92%",
      "--sidebar-border": "228 25% 12%",
      "--sidebar-ring": "228 70% 55%",
    },
    "semparar-dark": {
      "--background": "340 15% 4%",
      "--foreground": "340 10% 92%",
      "--card": "340 12% 7%",
      "--card-foreground": "340 10% 92%",
      "--popover": "340 12% 7%",
      "--popover-foreground": "340 10% 92%",
      "--primary": "340 80% 52%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "340 15% 11%",
      "--secondary-foreground": "340 8% 75%",
      "--muted": "340 12% 11%",
      "--muted-foreground": "340 8% 48%",
      "--accent": "340 15% 14%",
      "--accent-foreground": "340 10% 92%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "340 10% 14%",
      "--input": "340 10% 14%",
      "--ring": "340 80% 52%",
      "--sidebar-background": "340 15% 3%",
      "--sidebar-foreground": "340 8% 48%",
      "--sidebar-primary": "340 10% 92%",
      "--sidebar-primary-foreground": "340 15% 4%",
      "--sidebar-accent": "340 12% 8%",
      "--sidebar-accent-foreground": "340 10% 92%",
      "--sidebar-border": "340 10% 12%",
      "--sidebar-ring": "340 80% 52%",
    },
    "amcor-dark": {
      "--background": "215 40% 5%",
      "--foreground": "210 20% 92%",
      "--card": "215 35% 8%",
      "--card-foreground": "210 20% 92%",
      "--popover": "215 35% 8%",
      "--popover-foreground": "210 20% 92%",
      "--primary": "200 75% 50%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "215 30% 12%",
      "--secondary-foreground": "210 15% 75%",
      "--muted": "215 25% 12%",
      "--muted-foreground": "210 12% 48%",
      "--accent": "215 25% 15%",
      "--accent-foreground": "210 20% 92%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "215 20% 14%",
      "--input": "215 20% 14%",
      "--ring": "200 75% 50%",
      "--sidebar-background": "215 40% 4%",
      "--sidebar-foreground": "210 12% 48%",
      "--sidebar-primary": "210 20% 92%",
      "--sidebar-primary-foreground": "215 40% 5%",
      "--sidebar-accent": "215 30% 10%",
      "--sidebar-accent-foreground": "210 20% 92%",
      "--sidebar-border": "215 20% 12%",
      "--sidebar-ring": "200 75% 50%",
    },
    "am-dark": {
      "--background": "215 50% 4%",
      "--foreground": "215 15% 92%",
      "--card": "215 45% 7%",
      "--card-foreground": "215 15% 92%",
      "--popover": "215 45% 7%",
      "--popover-foreground": "215 15% 92%",
      "--primary": "215 70% 55%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "215 35% 11%",
      "--secondary-foreground": "215 12% 75%",
      "--muted": "215 30% 11%",
      "--muted-foreground": "215 10% 48%",
      "--accent": "215 30% 14%",
      "--accent-foreground": "215 15% 92%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "215 22% 14%",
      "--input": "215 22% 14%",
      "--ring": "215 70% 55%",
      "--sidebar-background": "215 50% 3%",
      "--sidebar-foreground": "215 10% 48%",
      "--sidebar-primary": "215 15% 92%",
      "--sidebar-primary-foreground": "215 50% 4%",
      "--sidebar-accent": "215 35% 9%",
      "--sidebar-accent-foreground": "215 15% 92%",
      "--sidebar-border": "215 22% 12%",
      "--sidebar-ring": "215 70% 55%",
    },
    milkymoo: {
      "--background": "330 25% 97%",
      "--foreground": "330 20% 12%",
      "--card": "0 0% 100%",
      "--card-foreground": "330 20% 12%",
      "--popover": "0 0% 100%",
      "--popover-foreground": "330 20% 12%",
      "--primary": "325 85% 52%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "330 20% 93%",
      "--secondary-foreground": "330 15% 25%",
      "--muted": "330 15% 94%",
      "--muted-foreground": "330 8% 45%",
      "--accent": "330 22% 91%",
      "--accent-foreground": "330 20% 12%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "330 15% 88%",
      "--input": "330 15% 90%",
      "--ring": "325 85% 52%",
      "--sidebar-background": "0 0% 100%",
      "--sidebar-foreground": "330 8% 45%",
      "--sidebar-primary": "330 20% 12%",
      "--sidebar-primary-foreground": "0 0% 100%",
      "--sidebar-accent": "330 20% 95%",
      "--sidebar-accent-foreground": "330 20% 12%",
      "--sidebar-border": "330 15% 90%",
      "--sidebar-ring": "325 85% 52%",
    },
    "milkymoo-dark": {
      "--background": "325 20% 4%",
      "--foreground": "330 12% 92%",
      "--card": "325 18% 7%",
      "--card-foreground": "330 12% 92%",
      "--popover": "325 18% 7%",
      "--popover-foreground": "330 12% 92%",
      "--primary": "325 80% 55%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "325 15% 11%",
      "--secondary-foreground": "330 10% 75%",
      "--muted": "325 12% 11%",
      "--muted-foreground": "325 8% 48%",
      "--accent": "325 15% 14%",
      "--accent-foreground": "330 12% 92%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "325 10% 14%",
      "--input": "325 10% 14%",
      "--ring": "325 80% 55%",
      "--sidebar-background": "325 20% 3%",
      "--sidebar-foreground": "325 8% 48%",
      "--sidebar-primary": "330 12% 92%",
      "--sidebar-primary-foreground": "325 20% 4%",
      "--sidebar-accent": "325 15% 8%",
      "--sidebar-accent-foreground": "330 12% 92%",
      "--sidebar-border": "325 10% 12%",
      "--sidebar-ring": "325 80% 55%",
    },
    thyssen: {
      "--background": "200 30% 97%",
      "--foreground": "200 40% 12%",
      "--card": "0 0% 100%",
      "--card-foreground": "200 40% 12%",
      "--popover": "0 0% 100%",
      "--popover-foreground": "200 40% 12%",
      "--primary": "198 100% 44%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "200 20% 93%",
      "--secondary-foreground": "200 30% 25%",
      "--muted": "200 15% 94%",
      "--muted-foreground": "200 10% 45%",
      "--accent": "200 22% 91%",
      "--accent-foreground": "200 40% 12%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "200 15% 88%",
      "--input": "200 15% 90%",
      "--ring": "198 100% 44%",
      "--sidebar-background": "0 0% 100%",
      "--sidebar-foreground": "200 10% 45%",
      "--sidebar-primary": "200 40% 12%",
      "--sidebar-primary-foreground": "0 0% 100%",
      "--sidebar-accent": "200 20% 95%",
      "--sidebar-accent-foreground": "200 40% 12%",
      "--sidebar-border": "200 15% 90%",
      "--sidebar-ring": "198 100% 44%",
    },
    "thyssen-dark": {
      "--background": "200 30% 4%",
      "--foreground": "200 15% 92%",
      "--card": "200 25% 7%",
      "--card-foreground": "200 15% 92%",
      "--popover": "200 25% 7%",
      "--popover-foreground": "200 15% 92%",
      "--primary": "198 100% 44%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "200 20% 11%",
      "--secondary-foreground": "200 10% 75%",
      "--muted": "200 15% 11%",
      "--muted-foreground": "200 10% 48%",
      "--accent": "200 18% 14%",
      "--accent-foreground": "200 15% 92%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "200 15% 14%",
      "--input": "200 15% 14%",
      "--ring": "198 100% 44%",
      "--sidebar-background": "200 30% 3%",
      "--sidebar-foreground": "200 10% 48%",
      "--sidebar-primary": "200 15% 92%",
      "--sidebar-primary-foreground": "200 30% 4%",
      "--sidebar-accent": "200 20% 8%",
      "--sidebar-accent-foreground": "200 15% 92%",
      "--sidebar-border": "200 15% 12%",
      "--sidebar-ring": "198 100% 44%",
    },
    "torra-dark": {
      "--background": "20 15% 4%",
      "--foreground": "25 15% 92%",
      "--card": "20 12% 7%",
      "--card-foreground": "25 15% 92%",
      "--popover": "20 12% 7%",
      "--popover-foreground": "25 15% 92%",
      "--primary": "18 85% 52%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "20 12% 11%",
      "--secondary-foreground": "25 10% 75%",
      "--muted": "20 10% 11%",
      "--muted-foreground": "20 8% 48%",
      "--accent": "20 12% 14%",
      "--accent-foreground": "25 15% 92%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--border": "20 10% 14%",
      "--input": "20 10% 14%",
      "--ring": "18 85% 52%",
      "--sidebar-background": "20 15% 3%",
      "--sidebar-foreground": "20 8% 48%",
      "--sidebar-primary": "25 15% 92%",
      "--sidebar-primary-foreground": "20 15% 4%",
      "--sidebar-accent": "20 12% 8%",
      "--sidebar-accent-foreground": "25 15% 92%",
      "--sidebar-border": "20 10% 12%",
      "--sidebar-ring": "18 85% 52%",
    },
  }

  // Custom theme overrides company theme -- memoize to prevent infinite useEffect
  const resolvedVars = useMemo(() => {
    if (customThemeVars) return customThemeVars
    if (themeId && themeVars[themeId]) return themeVars[themeId]
    return null
    // eslint-disable-next-line react-hooks/exhaustive-deps -- themeVars e um mapa estatico recriado a cada render; inclui-lo quebraria a memoizacao (nova referencia por render) sem mudar o resultado
  }, [customThemeVars, themeId])

  const inlineVars = resolvedVars as React.CSSProperties | undefined

  // Apply vars to html + body for full-page coverage
  useEffect(() => {
    const html = document.documentElement
    const body = document.body
    const vars = resolvedVars

    // Clear any previous inline vars
    const allVarKeys = Object.keys(themeVars.vivara)
    for (const key of allVarKeys) {
      html.style.removeProperty(key)
      body.style.removeProperty(key)
    }

    if (vars) {
      for (const [key, val] of Object.entries(vars)) {
        html.style.setProperty(key, val)
        body.style.setProperty(key, val)
      }
    }

    return () => {
      for (const key of allVarKeys) {
        html.style.removeProperty(key)
        body.style.removeProperty(key)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- themeVars.vivara e um mapa estatico (apenas as chaves de CSS var); recriado a cada render, incluir mudaria a referencia sem alterar as chaves lidas
  }, [resolvedVars, themeId])

  // ⌘K / Ctrl+K and custom event (header click) to open search modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setSearchModalOpen(true)
      }
    }
    const onOpenSearch = () => setSearchModalOpen(true)
    const onOpenCalendar = () => setActiveNavId("calendar")
    window.addEventListener("keydown", onKey)
    window.addEventListener(SEARCH_MODAL_OPEN_EVENT, onOpenSearch)
    window.addEventListener(OPEN_CALENDAR_PAGE_EVENT, onOpenCalendar)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener(SEARCH_MODAL_OPEN_EVENT, onOpenSearch)
      window.removeEventListener(OPEN_CALENDAR_PAGE_EVENT, onOpenCalendar)
    }
  }, [])

  return (
    <div
      className="universidade-root bg-background"
      style={{
        ...inlineVars,
        ...(isContentsCatalog ? CONTENTS_LIGHT_THEME : {}),
        /* Cancela os 32px (var(--sl-spacing-4xl)) de padding do `_content` do
           AppShell pra Universidade ocupar o slot edge-to-edge. Mesma tecnica
           usada pelo ModuleHeader do sml-ui · NAO usar `w-full` aqui (Tailwind
           fixa width:100% do content-box e a margem negativa so deslocaria
           a esquerda, deixando gap a direita). Sem width explicito, o block
           div auto-expande respeitando as margens negativas e preenche o
           slot inteiro. Tambem ativa a classe universidade-root que mapeia
           --sl-brand-* pro --primary local (sml-ui-overrides.css). */
        margin: 'calc(-1 * var(--sl-spacing-4xl))',
      } as React.CSSProperties}
    >
      <FavoritesProvider>
        <Suspense fallback={null}>
          <AcademyUrlSync onSync={handleAcademyUrlSync} />
        </Suspense>
        {/* TopNav/SidebarNav/MobileDrawer removidos · o AppShell do Nutshell
            ja renderiza TopMenu + SideMenu em volta deste conteudo. Margens
            ml-16 mt-12 que existiam pra compensar o chrome interno tambem
            sairam · agora ocupamos o _content do Nutshell naturalmente. */}
      <main className="w-full">
        <AdminCanvas>
          {selectedAcademy ? (
            publishedAcademy ? <ConfiguredPageContent page={publishedAcademy} mode="published" /> : publishedUniversity ? <p>Esta academia não está disponível.</p> : <HeroSection academy={selectedAcademy} company={selectedCompany} isVivaraLight={selectedCompany?.theme === "vivara" && lightMode} companyTheme={selectedCompany?.theme} />
          ) : isContentsCatalog ? (
            <ContentsCatalog />
          ) : activeNavId === "history" ? (
            <StudentHistoryPage onExploreAcademy={() => handleNavChange("home")} />
          ) : activeNavId === "calendar" ? (
            <TrainingCalendarPage />
          ) : publishedUniversity ? (
            <ConfiguredPageContent page={publishedUniversity} mode="published" onSelectAcademy={handleSelectAcademy} />
          ) : (
            <UniversityLanding onSelectAcademy={handleSelectAcademy} company={selectedCompany} isEditMode={isEditMode} onToggleEditMode={() => setIsEditMode((prev) => !prev)} customLogoUrl={customLogoUrl} onUploadLogo={setCustomLogoUrl} lightMode={lightMode} alertStateActive={alertStateActive} />
          )}
        </AdminCanvas>
      </main>
        <ErrorBoundary>
          <SearchModal
            open={searchModalOpen}
            onOpenChange={setSearchModalOpen}
          />
        </ErrorBoundary>
        <TutorialModal open={tutorialOpen} onClose={() => setTutorialOpen(false)} />

        {/* ── Alert State modal ── */}
        {alertModalOpen && (
          <div
            className="fixed inset-0 z-[500] flex items-end sm:items-center justify-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Alerta de pendências"
          >
            <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setAlertModalOpen(false)} />

            <div className="relative z-10 w-full sm:max-w-[360px] rounded-t-3xl sm:rounded-3xl bg-[#121212] border-[4px] border-[#3a3a3a] overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-6 sm:zoom-in-95 duration-300">

              {/* ── Hero image — free, no text overlay ── */}
              <div className="relative w-full" style={{ height: 240 }}>
                <Image
                  src="/images/squirrel-lost-jungle.jpg"
                  alt="Esquilo perdido na selva"
                  fill
                  sizes="380px"
                  className="object-cover object-center"
                  priority
                />
                {/* Smooth fade into body at bottom only */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: "linear-gradient(to bottom, transparent 55%, rgba(18,18,18,0.85) 85%, rgba(18,18,18,1) 100%)" }}
                />
                {/* Close button */}
                <button
                  type="button"
                  onClick={() => setAlertModalOpen(false)}
                  className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm hover:bg-black/75 transition-colors"
                  aria-label="Fechar"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {/* ── Title + subtitle — BELOW image ── */}
              <div className="px-5 pt-4 pb-3">
                <div className="flex items-center gap-2.5 mb-1.5">
                  <h2 className="text-white text-xl font-bold leading-tight">
                    Você está perdido!
                  </h2>
                </div>
                <p className="text-white/55 text-[13px] leading-relaxed">
                  Seus treinamentos te aguardam — é hora de encontrar o caminho de volta
                </p>
              </div>

              {/* ── Feature list — gray icons ── */}
              <div className="px-5 pb-5 space-y-4">
                {[
                  {
                    icon: (
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 shrink-0 text-white/50">
                        <path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm-1 6h2v6h-2V8zm0 8h2v2h-2v-2z"/>
                      </svg>
                    ),
                    text: "2 cursos atrasados — compliance em risco",
                    bold: true,
                  },
                  {
                    icon: (
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 shrink-0 text-white/50">
                        <path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm-1 6h2v5.27l3.5 2.03-1 1.73L11 15V8z"/>
                      </svg>
                    ),
                    text: "2 cursos vencendo nos próximos 7 dias",
                  },
                  {
                    icon: (
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 shrink-0 text-white/50">
                        <path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z"/>
                      </svg>
                    ),
                    text: "2 obrigatórios pendentes sem conclusão",
                  },
                  {
                    icon: (
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 shrink-0 text-white/50">
                        <path d="M3 4h18v2H3V4zm0 7h18v2H3v-2zm0 7h18v2H3v-2z"/>
                      </svg>
                    ),
                    text: "6 itens na fila aguardando sua ação",
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    {item.icon}
                    <span className={`text-[13.5px] leading-snug ${item.bold ? "text-white font-semibold" : "text-white/65"}`}>
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>

              {/* ── CTA ── */}
              <div className="px-5 pb-7 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setAlertModalOpen(false)
                    setAlertStateActive(true)
                    setActiveNavId("home")
                  }}
                  className="w-full rounded-full bg-white py-3.5 text-[15px] font-bold text-black hover:bg-white/90 active:scale-[0.98] transition-all shadow-lg"
                >
                  Resolver pendências
                </button>
                <button
                  type="button"
                  onClick={() => setAlertModalOpen(false)}
                  className="w-full py-2 text-[13px] text-white/35 hover:text-white/60 transition-colors underline underline-offset-2 decoration-white/15"
                >
                  Resolver depois
                </button>
              </div>
            </div>
          </div>
        )}
      </FavoritesProvider>
    </div>
  )
}

export default function Page() {
  return (
    <AdminProvider>
      <PageContent />
    </AdminProvider>
  )
}
