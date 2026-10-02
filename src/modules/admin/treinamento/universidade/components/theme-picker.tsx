
import { useState, useMemo, useRef, useEffect, useCallback } from "react"
import { Palette, Search, Shuffle, Check, ChevronDown, Plus, Sun, Moon } from "lucide-react"
import { lightPresets, darkPresets, generateThemeFromColors } from "@/lib/theme-presets"
import type { ThemePreset } from "@/lib/theme-presets"

interface ThemePickerProps {
  selectedThemeId: string | null
  onSelectTheme: (theme: ThemePreset) => void
  onApplyCustomColors: (vars: Record<string, string>) => void
}

export function ThemePicker({
  selectedThemeId,
  onSelectTheme,
  onApplyCustomColors,
}: ThemePickerProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [tab, setTab] = useState<"presets" | "custom">("presets")
  const [modeFilter, setModeFilter] = useState<"light" | "dark">("light")
  const containerRef = useRef<HTMLDivElement>(null)

  // Custom color state
  const [customPrimary, setCustomPrimary] = useState("#3b82f6")
  const [customBg, setCustomBg] = useState("#ffffff")
  const [customCard, setCustomCard] = useState("#f8fafc")
  const [customMuted, setCustomMuted] = useState("#f1f5f9")

  // Close on outside click
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open])

  const presets = modeFilter === "light" ? lightPresets : darkPresets

  const filtered = useMemo(() => {
    if (!search.trim()) return presets
    const q = search.toLowerCase()
    return presets.filter((t) => t.name.toLowerCase().includes(q))
  }, [search, presets])

  const shuffleRandom = useCallback(() => {
    const list = presets
    const random = list[Math.floor(Math.random() * list.length)]
    onSelectTheme(random)
  }, [onSelectTheme, presets])

  const applyCustom = useCallback(() => {
    const vars = generateThemeFromColors(customPrimary, customBg, customCard, customMuted)
    onApplyCustomColors(vars)
    setOpen(false)
  }, [customPrimary, customBg, customCard, customMuted, onApplyCustomColors])

  const selectedName = [...lightPresets, ...darkPresets].find((t) => t.id === selectedThemeId)?.name ?? "Custom Theme"

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="hidden sm:flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border border-border bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-300"
      >
        <Palette className="h-3 w-3" />
        <span className="max-w-[100px] truncate">{selectedName}</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-[340px] rounded-xl border border-border bg-card shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Tab bar */}
          <div className="flex border-b border-border">
            <button
              type="button"
              onClick={() => setTab("presets")}
              className={`flex-1 px-3 py-2.5 text-xs font-medium transition-colors ${
                tab === "presets"
                  ? "text-foreground border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Built-in Themes
            </button>
            <button
              type="button"
              onClick={() => setTab("custom")}
              className={`flex-1 px-3 py-2.5 text-xs font-medium transition-colors ${
                tab === "custom"
                  ? "text-foreground border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Create Custom
            </button>
          </div>

          {tab === "presets" && (
            <>
              {/* Light / Dark mode toggle */}
              <div className="flex items-center gap-1 p-2.5 pb-0">
                <button
                  type="button"
                  onClick={() => setModeFilter("light")}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    modeFilter === "light"
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  <Sun className="h-3 w-3" />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => setModeFilter("dark")}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    modeFilter === "dark"
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  <Moon className="h-3 w-3" />
                  Dark
                </button>
              </div>

              {/* Search */}
              <div className="p-2.5">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search themes..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
              </div>

              {/* Count + Shuffle */}
              <div className="flex items-center justify-between px-3 pb-2">
                <span className="text-[10px] text-muted-foreground">
                  {filtered.length} {modeFilter} themes available
                </span>
                <button
                  type="button"
                  onClick={shuffleRandom}
                  className="p-1 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                  title="Random theme"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Theme list */}
              <div className="max-h-[320px] overflow-y-auto px-1.5 pb-2">
                {filtered.map((theme) => {
                  const isActive = theme.id === selectedThemeId
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onSelectTheme(theme)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
                        isActive ? "bg-secondary" : "hover:bg-secondary/60"
                      }`}
                    >
                      {/* 4 color dots */}
                      <div className="flex items-center gap-0.5 flex-shrink-0">
                        {theme.dots.map((color, i) => (
                          <span
                            key={i}
                            className="w-4 h-4 rounded-full border border-border/40"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-foreground font-medium flex-1 truncate">{theme.name}</span>
                      {isActive && <Check className="h-3.5 w-3.5 text-foreground flex-shrink-0" />}
                    </button>
                  )
                })}
                {filtered.length === 0 && (
                  <p className="text-center text-xs text-muted-foreground py-6">No themes found</p>
                )}
              </div>
            </>
          )}

          {tab === "custom" && (
            <div className="p-4 space-y-4">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Pick 4 seed colors</p>

              <div className="grid grid-cols-2 gap-3">
                <ColorInput label="Primary" value={customPrimary} onChange={setCustomPrimary} />
                <ColorInput label="Background" value={customBg} onChange={setCustomBg} />
                <ColorInput label="Card" value={customCard} onChange={setCustomCard} />
                <ColorInput label="Muted" value={customMuted} onChange={setCustomMuted} />
              </div>

              {/* Preview dots */}
              <div className="flex items-center gap-1 justify-center pt-1">
                {[customPrimary, customBg, customCard, customMuted].map((c, i) => (
                  <span key={i} className="w-5 h-5 rounded-full border border-border/40" style={{ backgroundColor: c }} />
                ))}
              </div>

              <button
                type="button"
                onClick={applyCustom}
                className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-primary text-primary-foreground px-3 py-2 text-xs font-medium hover:opacity-90 transition-opacity"
              >
                <Plus className="h-3.5 w-3.5" />
                Apply Custom Theme
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* --------- Color Input helper --------- */
function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] text-muted-foreground font-medium">{label}</span>
      <div className="flex items-center gap-1.5 rounded-lg border border-border bg-background px-2 py-1.5">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-5 h-5 rounded cursor-pointer border-0 p-0 bg-transparent [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded [&::-webkit-color-swatch]:border-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => {
            const v = e.target.value
            if (/^#[0-9a-fA-F]{0,6}$/.test(v)) onChange(v)
          }}
          className="flex-1 text-[11px] font-mono text-foreground bg-transparent border-0 outline-none w-0"
        />
      </div>
    </label>
  )
}
