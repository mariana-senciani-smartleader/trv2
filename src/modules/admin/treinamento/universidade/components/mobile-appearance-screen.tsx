
import { useState, useMemo, useCallback } from "react"
import { ChevronLeft, Sun, Moon, Search, Shuffle, Check, Plus } from "lucide-react"
import { lightPresets, darkPresets, generateThemeFromColors } from "@/lib/theme-presets"
import type { ThemePreset } from "@/lib/theme-presets"

interface MobileAppearanceScreenProps {
  open: boolean
  onClose: () => void
  lightMode: boolean
  onToggleLightMode: () => void
  selectedThemeId: string | null
  onSelectTheme: (theme: ThemePreset) => void
  onApplyCustomColors: (vars: Record<string, string>) => void
}

export function MobileAppearanceScreen({
  open,
  onClose,
  lightMode,
  onToggleLightMode,
  selectedThemeId,
  onSelectTheme,
  onApplyCustomColors,
}: MobileAppearanceScreenProps) {
  const [themeTab, setThemeTab] = useState<"presets" | "custom">("presets")
  const [search, setSearch] = useState("")

  // Custom color state
  const [customPrimary, setCustomPrimary] = useState("#3b82f6")
  const [customBg, setCustomBg] = useState("#ffffff")
  const [customCard, setCustomCard] = useState("#f8fafc")
  const [customMuted, setCustomMuted] = useState("#f1f5f9")

  const presets = lightMode ? lightPresets : darkPresets

  const filtered = useMemo(() => {
    if (!search.trim()) return presets
    const q = search.toLowerCase()
    return presets.filter((t) => t.name.toLowerCase().includes(q))
  }, [search, presets])

  const shuffleRandom = useCallback(() => {
    const random = presets[Math.floor(Math.random() * presets.length)]
    onSelectTheme(random)
  }, [onSelectTheme, presets])

  const applyCustom = useCallback(() => {
    const vars = generateThemeFromColors(customPrimary, customBg, customCard, customMuted)
    onApplyCustomColors(vars)
  }, [customPrimary, customBg, customCard, customMuted, onApplyCustomColors])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[80] bg-background flex flex-col md:hidden animate-in slide-in-from-right duration-250">
      {/* ── Header ── */}
      <header className="flex items-center justify-between h-14 px-4 border-b border-border flex-shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 text-muted-foreground active:text-foreground transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
          <span className="text-sm">Voltar</span>
        </button>
        <h1 className="text-foreground text-sm font-semibold absolute left-1/2 -translate-x-1/2">
          Aparencia
        </h1>
        <button
          type="button"
          onClick={onClose}
          className="text-primary text-sm font-semibold active:opacity-70 transition-opacity"
        >
          Salvar
        </button>
      </header>

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto">
        {/* ─── Section: Modo de Cor ─── */}
        <section className="px-4 pt-5 pb-4">
          <h2 className="text-foreground text-xs font-semibold uppercase tracking-wider mb-3">
            Modo de Cor
          </h2>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => { if (!lightMode) onToggleLightMode() }}
              className={`flex-1 flex flex-col items-center gap-2.5 rounded-xl border-2 p-4 transition-all active:scale-[0.98] ${
                lightMode
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card"
              }`}
            >
              <div className={`flex items-center justify-center h-12 w-12 rounded-full ${
                lightMode ? "bg-primary/15" : "bg-secondary"
              }`}>
                <Sun className={`h-6 w-6 ${lightMode ? "text-primary" : "text-muted-foreground"}`} />
              </div>
              <span className={`text-sm font-medium ${lightMode ? "text-primary" : "text-muted-foreground"}`}>
                Claro
              </span>
              {lightMode && (
                <span className="h-2 w-2 rounded-full bg-primary" />
              )}
            </button>

            <button
              type="button"
              onClick={() => { if (lightMode) onToggleLightMode() }}
              className={`flex-1 flex flex-col items-center gap-2.5 rounded-xl border-2 p-4 transition-all active:scale-[0.98] ${
                !lightMode
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card"
              }`}
            >
              <div className={`flex items-center justify-center h-12 w-12 rounded-full ${
                !lightMode ? "bg-primary/15" : "bg-secondary"
              }`}>
                <Moon className={`h-6 w-6 ${!lightMode ? "text-primary" : "text-muted-foreground"}`} />
              </div>
              <span className={`text-sm font-medium ${!lightMode ? "text-primary" : "text-muted-foreground"}`}>
                Escuro
              </span>
              {!lightMode && (
                <span className="h-2 w-2 rounded-full bg-primary" />
              )}
            </button>
          </div>
        </section>

        <div className="h-px bg-border mx-4" />

        {/* ─── Section: Temas ─── */}
        <section className="px-4 pt-5 pb-6">
          <h2 className="text-foreground text-xs font-semibold uppercase tracking-wider mb-3">
            Temas
          </h2>

          {/* Tab bar */}
          <div className="flex bg-secondary/60 rounded-lg p-1 mb-4">
            <button
              type="button"
              onClick={() => setThemeTab("presets")}
              className={`flex-1 rounded-md py-2 text-xs font-medium transition-all ${
                themeTab === "presets"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              Temas Prontos
            </button>
            <button
              type="button"
              onClick={() => setThemeTab("custom")}
              className={`flex-1 rounded-md py-2 text-xs font-medium transition-all ${
                themeTab === "custom"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground"
              }`}
            >
              Criar Tema
            </button>
          </div>

          {/* ── Presets tab ── */}
          {themeTab === "presets" && (
            <div>
              {/* Search + shuffle row */}
              <div className="flex items-center gap-2 mb-3">
                <div className="flex-1 flex items-center gap-2 rounded-lg bg-secondary/60 border border-border px-3 py-2">
                  <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Buscar temas..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none w-full"
                  />
                </div>
                <button
                  type="button"
                  onClick={shuffleRandom}
                  className="flex items-center justify-center h-10 w-10 rounded-lg border border-border bg-secondary/60 text-muted-foreground active:bg-secondary transition-colors flex-shrink-0"
                  aria-label="Tema aleatorio"
                >
                  <Shuffle className="h-4 w-4" />
                </button>
              </div>

              {/* Count */}
              <p className="text-muted-foreground text-[11px] mb-3">
                {filtered.length} temas {lightMode ? "claros" : "escuros"} disponiveis
              </p>

              {/* Theme grid */}
              <div className="grid grid-cols-2 gap-2.5">
                {filtered.map((theme) => {
                  const isActive = theme.id === selectedThemeId
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onSelectTheme(theme)}
                      className={`flex flex-col items-start gap-2 rounded-xl border-2 p-3 transition-all active:scale-[0.97] ${
                        isActive
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card"
                      }`}
                    >
                      {/* Color dots */}
                      <div className="flex items-center gap-1">
                        {theme.dots.map((color, i) => (
                          <span
                            key={i}
                            className="w-5 h-5 rounded-full border border-border/30"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <div className="flex items-center justify-between w-full">
                        <span className={`text-xs font-medium truncate ${
                          isActive ? "text-primary" : "text-foreground"
                        }`}>
                          {theme.name}
                        </span>
                        {isActive && <Check className="h-3.5 w-3.5 text-primary flex-shrink-0" />}
                      </div>
                    </button>
                  )
                })}
              </div>

              {filtered.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-10">Nenhum tema encontrado</p>
              )}
            </div>
          )}

          {/* ── Custom tab ── */}
          {themeTab === "custom" && (
            <div className="space-y-5">
              <p className="text-muted-foreground text-xs leading-relaxed">
                Escolha 4 cores base para gerar um tema personalizado completo.
              </p>

              <div className="space-y-3">
                <MobileColorInput label="Cor Primaria" description="Botoes, links e destaques" value={customPrimary} onChange={setCustomPrimary} />
                <MobileColorInput label="Fundo" description="Cor de fundo principal" value={customBg} onChange={setCustomBg} />
                <MobileColorInput label="Card" description="Superficies elevadas" value={customCard} onChange={setCustomCard} />
                <MobileColorInput label="Sutil" description="Fundos secundarios" value={customMuted} onChange={setCustomMuted} />
              </div>

              {/* Preview */}
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-muted-foreground text-[10px] uppercase tracking-wider font-semibold mb-3">Preview</p>
                <div className="flex items-center gap-2 justify-center">
                  {[customPrimary, customBg, customCard, customMuted].map((c, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <span
                        className="w-10 h-10 rounded-xl border border-border/30 shadow-sm"
                        style={{ backgroundColor: c }}
                      />
                      <span className="text-[9px] text-muted-foreground font-mono">{c}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={applyCustom}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-3.5 text-sm font-semibold active:opacity-90 transition-opacity"
              >
                <Plus className="h-4 w-4" />
                Aplicar Tema Personalizado
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

/* ── Mobile-friendly color input ── */
function MobileColorInput({
  label,
  description,
  value,
  onChange,
}: {
  label: string
  description: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-11 h-11 rounded-lg cursor-pointer border-0 p-0 bg-transparent [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-lg [&::-webkit-color-swatch]:border-0 flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="text-foreground text-sm font-medium">{label}</p>
        <p className="text-muted-foreground text-xs">{description}</p>
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => {
          const v = e.target.value
          if (/^#[0-9a-fA-F]{0,6}$/.test(v)) onChange(v)
        }}
        className="w-[72px] text-xs font-mono text-muted-foreground bg-secondary/60 border border-border rounded-lg px-2 py-1.5 text-center outline-none focus:ring-1 focus:ring-ring flex-shrink-0"
      />
    </div>
  )
}
