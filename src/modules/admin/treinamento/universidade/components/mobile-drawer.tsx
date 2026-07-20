
import { useEffect, useCallback, useState } from "react"
import {
  X,
  ChevronDown,
  ChevronRight,
  Building2,
  Check,
  Settings,
  Sun,
  Moon,
  Pencil,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Company } from "@/lib/academy-data"
import { companies } from "@/lib/academy-data"
import type { ThemePreset } from "@/lib/theme-presets"
import { MobileAppearanceScreen } from "@/components/mobile-appearance-screen"
import { APP_NAV_MAIN, APP_NAV_USER, type AppNavId } from "@/lib/app-nav"

const brandColors: Record<string, string> = {
  smartleader: "bg-orange-500",
  alife: "bg-[#C9A96E]",
  vivara: "bg-[#C9A96E]",
  estapar: "bg-[#1A1A1A] border border-border/40",
  consigaz: "bg-[#001B69]",
  aviva: "bg-[#1E464D]",
  semparar: "bg-[#D60B52]",
  amcor: "bg-[#00205B]",
  "torra-torra": "bg-[#F05A22]",
}

interface MobileDrawerProps {
  open: boolean
  onClose: () => void
  selectedCompany?: Company | null
  onSelectCompany?: (company: Company) => void
  lightMode?: boolean
  onToggleLightMode?: () => void
  selectedThemeId?: string | null
  onSelectTheme?: (theme: ThemePreset) => void
  onApplyCustomColors?: (vars: Record<string, string>) => void
  isEditMode?: boolean
  onToggleEditMode?: () => void
  activeNavId?: AppNavId
  onNavChange?: (id: AppNavId) => void
}

export function MobileDrawer({
  open,
  onClose,
  selectedCompany,
  onSelectCompany,
  lightMode,
  onToggleLightMode,
  selectedThemeId,
  onSelectTheme,
  onApplyCustomColors,
  isEditMode,
  onToggleEditMode,
  activeNavId = "home",
  onNavChange,
}: MobileDrawerProps) {
  const [companySelectorOpen, setCompanySelectorOpen] = useState(false)
  const [appearanceOpen, setAppearanceOpen] = useState(false)

  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset intencional dos sub-painéis quando o drawer fecha (sincroniza com a prop `open` externa); mover pra render causaria flicker de estado aberto
      setCompanySelectorOpen(false)
      setAppearanceOpen(false)
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  // Close on Escape
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    },
    [onClose],
  )

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKey)
      return () => document.removeEventListener("keydown", handleKey)
    }
  }, [open, handleKey])

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:hidden",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <nav
        className={cn(
          "fixed top-0 left-0 bottom-0 z-[70] w-[280px] bg-background border-r border-border flex flex-col transition-transform duration-300 ease-out md:hidden",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navegacao"
      >
        {/* ── Header with close ── */}
        <div className="flex items-center justify-between h-14 px-4 border-b border-border flex-shrink-0">
          <span className="text-foreground text-sm font-semibold tracking-tight">Menu</span>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center justify-center h-8 w-8 rounded-full text-muted-foreground active:bg-secondary transition-colors"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ── Company Selector ── */}
        <div className="px-3 pt-3 pb-1 flex-shrink-0">
          <button
            type="button"
            onClick={() => setCompanySelectorOpen((v) => !v)}
            className="flex items-center justify-between w-full rounded-xl bg-secondary/50 border border-border px-3 py-2.5 active:bg-secondary transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">
                {selectedCompany?.name || "Selecionar empresa"}
              </span>
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform duration-200",
                companySelectorOpen && "rotate-180",
              )}
            />
          </button>

          {/* Company list */}
          {companySelectorOpen && (
            <div className="mt-1 rounded-xl bg-card border border-border shadow-lg overflow-hidden animate-in slide-in-from-top-1 duration-200">
              <div className="px-3 py-2 border-b border-border">
                <p className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
                  Selecionar empresa
                </p>
              </div>
              <div className="max-h-[240px] overflow-y-auto py-1">
                {companies.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onSelectCompany?.(c)
                      setCompanySelectorOpen(false)
                    }}
                    className={cn(
                      "flex items-center justify-between w-full px-3 py-2.5 text-sm transition-colors active:bg-accent/50",
                      selectedCompany?.id === c.id
                        ? "text-foreground bg-primary/5"
                        : "text-foreground",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "h-2.5 w-2.5 rounded-full flex-shrink-0",
                          brandColors[c.id] || "bg-muted-foreground",
                        )}
                      />
                      <span className={selectedCompany?.id === c.id ? "font-semibold" : ""}>
                        {c.name}
                      </span>
                    </span>
                    {selectedCompany?.id === c.id && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Divider ── */}
        <div className="h-px bg-border mx-3 my-2" />

        {/* ── Nav principal ── */}
        <div className="flex-1 overflow-y-auto px-2">
          {APP_NAV_MAIN.map((item) => {
            const Icon = item.icon
            const isActive = activeNavId === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavChange?.(item.id)
                  onClose()
                }}
                className={cn(
                  "mb-0.5 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors active:bg-accent/50",
                  isActive
                    ? "bg-primary/8 font-semibold text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" strokeWidth={isActive ? 2.5 : 1.5} />
                <span className="flex-1 text-left">{item.label}</span>
                {isActive && <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />}
              </button>
            )
          })}

          <div className="mx-1 my-3 h-px bg-border" />
          <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Perfil e conta
          </p>
          {APP_NAV_USER.map((item) => {
            const Icon = item.icon
            const isActive = activeNavId === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavChange?.(item.id)
                  onClose()
                }}
                className={cn(
                  "mb-0.5 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors active:bg-accent/50",
                  isActive
                    ? "bg-primary/8 font-semibold text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" strokeWidth={isActive ? 2.5 : 1.5} />
                <span className="flex-1 text-left">{item.label}</span>
                {isActive && <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />}
              </button>
            )
          })}
        </div>

        {/* ── Footer: Edit + Aparencia ── */}
        <div className="flex-shrink-0 border-t border-border px-3 py-3 space-y-1">
          {/* Editar pagina */}
          <button
            type="button"
            onClick={() => {
              onToggleEditMode?.()
              onClose()
            }}
            className={cn(
              "flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm transition-colors active:bg-secondary",
              isEditMode
                ? "text-primary font-semibold bg-primary/10"
                : "text-muted-foreground",
            )}
          >
            <Pencil className="h-5 w-5 flex-shrink-0" strokeWidth={1.5} />
            <span className="flex-1 text-left">{isEditMode ? "Salvar edicao" : "Editar pagina"}</span>
            {isEditMode && (
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse flex-shrink-0" />
            )}
          </button>

          {/* Aparencia -- opens dedicated screen */}
          <button
            type="button"
            onClick={() => setAppearanceOpen(true)}
            className="flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm text-muted-foreground active:bg-secondary transition-colors"
          >
            <Settings className="h-5 w-5 flex-shrink-0" strokeWidth={1.5} />
            <span className="flex-1 text-left">Aparencia</span>
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground bg-secondary/60 rounded-full px-2.5 py-1">
              {lightMode ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span>Claro</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span>Escuro</span>
                </>
              )}
            </span>
          </button>

          {/* User info */}
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-9 w-9 rounded-full overflow-hidden border-2 border-primary/50 flex-shrink-0">
              <div className="h-full w-full bg-gradient-to-br from-primary/60 to-primary/30 flex items-center justify-center">
                <span className="text-xs font-semibold text-primary-foreground">U</span>
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-foreground text-sm font-medium truncate">Usuario</p>
              <p className="text-muted-foreground text-xs truncate">usuario@empresa.com</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          </div>
        </div>
      </nav>

      {/* Appearance screen overlay */}
      <MobileAppearanceScreen
        open={open && appearanceOpen}
        onClose={() => setAppearanceOpen(false)}
        lightMode={lightMode ?? false}
        onToggleLightMode={onToggleLightMode ?? (() => {})}
        selectedThemeId={selectedThemeId ?? null}
        onSelectTheme={onSelectTheme ?? (() => {})}
        onApplyCustomColors={onApplyCustomColors ?? (() => {})}
      />
    </>
  )
}
