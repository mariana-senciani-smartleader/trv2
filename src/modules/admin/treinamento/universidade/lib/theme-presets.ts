export interface ThemePreset {
  id: string
  name: string
  mode: "light" | "dark"
  /** 4 preview dots: [primary, background, accent, muted] */
  dots: [string, string, string, string]
  vars: Record<string, string>
}

function vars(v: Record<string, string>): Record<string, string> {
  return {
    "--background": v.bg ?? "0 0% 100%",
    "--foreground": v.fg ?? "0 0% 4%",
    "--card": v.card ?? v.bg ?? "0 0% 100%",
    "--card-foreground": v.cardFg ?? v.fg ?? "0 0% 4%",
    "--popover": v.popover ?? v.card ?? v.bg ?? "0 0% 100%",
    "--popover-foreground": v.popoverFg ?? v.cardFg ?? v.fg ?? "0 0% 4%",
    "--primary": v.primary ?? "0 0% 9%",
    "--primary-foreground": v.primaryFg ?? "0 0% 98%",
    "--secondary": v.secondary ?? "0 0% 96%",
    "--secondary-foreground": v.secondaryFg ?? "0 0% 9%",
    "--muted": v.muted ?? "0 0% 96%",
    "--muted-foreground": v.mutedFg ?? "0 0% 45%",
    "--accent": v.accent ?? "0 0% 96%",
    "--accent-foreground": v.accentFg ?? v.fg ?? "0 0% 4%",
    "--destructive": v.destructive ?? "0 84% 60%",
    "--destructive-foreground": v.destructiveFg ?? "0 0% 98%",
    "--border": v.border ?? "0 0% 90%",
    "--input": v.input ?? v.border ?? "0 0% 90%",
    "--ring": v.ring ?? v.primary ?? "0 0% 9%",
    "--sidebar-background": v.sidebarBg ?? v.bg ?? "0 0% 100%",
    "--sidebar-foreground": v.sidebarFg ?? v.mutedFg ?? "0 0% 45%",
    "--sidebar-primary": v.sidebarPrimary ?? v.fg ?? "0 0% 4%",
    "--sidebar-primary-foreground": v.sidebarPrimaryFg ?? v.primaryFg ?? "0 0% 98%",
    "--sidebar-accent": v.sidebarAccent ?? v.accent ?? "0 0% 96%",
    "--sidebar-accent-foreground": v.sidebarAccentFg ?? v.accentFg ?? v.fg ?? "0 0% 4%",
    "--sidebar-border": v.sidebarBorder ?? v.border ?? "0 0% 90%",
    "--sidebar-ring": v.sidebarRing ?? v.ring ?? v.primary ?? "0 0% 9%",
  }
}

/* ============== LIGHT THEMES (29) ============== */
const lightThemes: ThemePreset[] = [
  {
    id: "default-light", name: "Default", mode: "light",
    dots: ["#0a0a0a", "#ffffff", "#f5f5f5", "#737373"],
    vars: vars({ bg: "0 0% 100%", fg: "0 0% 4%", primary: "0 0% 9%", primaryFg: "0 0% 98%", secondary: "0 0% 96%", secondaryFg: "0 0% 9%", muted: "0 0% 96%", mutedFg: "0 0% 45%", accent: "0 0% 96%", border: "0 0% 90%" }),
  },
  {
    id: "smartleader-light", name: "Smartleader Minimal", mode: "light",
    dots: ["#f59e0b", "#ffffff", "#f5f5f4", "#78716c"],
    vars: vars({ bg: "40 30% 98%", fg: "30 10% 12%", primary: "38 92% 50%", primaryFg: "0 0% 100%", secondary: "35 20% 93%", secondaryFg: "30 15% 25%", muted: "35 15% 93%", mutedFg: "30 8% 45%", accent: "35 25% 91%", border: "35 15% 88%", ring: "38 92% 50%" }),
  },
  {
    id: "amethyst-light", name: "Amethyst Haze", mode: "light",
    dots: ["#a855f7", "#faf5ff", "#ede9fe", "#d8b4fe"],
    vars: vars({ bg: "270 30% 98%", fg: "270 40% 12%", primary: "270 70% 60%", primaryFg: "0 0% 100%", secondary: "280 25% 93%", secondaryFg: "270 30% 25%", muted: "280 20% 94%", mutedFg: "270 15% 50%", accent: "290 40% 90%", border: "275 20% 88%", ring: "270 70% 60%" }),
  },
  {
    id: "bold-tech-light", name: "Bold Tech", mode: "light",
    dots: ["#3b82f6", "#f8fafc", "#e2e8f0", "#64748b"],
    vars: vars({ bg: "210 40% 98%", fg: "222 47% 11%", primary: "217 91% 60%", primaryFg: "0 0% 100%", secondary: "210 30% 94%", secondaryFg: "215 25% 27%", muted: "210 20% 95%", mutedFg: "215 16% 47%", accent: "210 30% 92%", border: "214 20% 88%", ring: "217 91% 60%" }),
  },
  {
    id: "bubblegum-light", name: "Bubblegum", mode: "light",
    dots: ["#ec4899", "#fdf2f8", "#fce7f3", "#f9a8d4"],
    vars: vars({ bg: "330 30% 98%", fg: "330 40% 10%", primary: "330 80% 60%", primaryFg: "0 0% 100%", secondary: "335 30% 93%", secondaryFg: "330 25% 25%", muted: "335 20% 94%", mutedFg: "330 12% 50%", accent: "45 85% 65%", border: "330 18% 88%", ring: "330 80% 60%" }),
  },
  {
    id: "caffeine-light", name: "Caffeine", mode: "light",
    dots: ["#78350f", "#fefce8", "#fde68a", "#92400e"],
    vars: vars({ bg: "40 50% 97%", fg: "30 60% 10%", primary: "30 80% 25%", primaryFg: "45 80% 95%", secondary: "38 30% 91%", secondaryFg: "30 40% 20%", muted: "38 25% 93%", mutedFg: "30 20% 45%", accent: "42 70% 80%", border: "35 22% 85%", ring: "30 80% 25%" }),
  },
  {
    id: "candyland-light", name: "Candyland", mode: "light",
    dots: ["#f9a8d4", "#fdf2f8", "#fce7f3", "#d8b4fe"],
    vars: vars({ bg: "340 40% 98%", fg: "340 30% 10%", primary: "340 60% 75%", primaryFg: "340 80% 15%", secondary: "45 70% 90%", secondaryFg: "340 25% 25%", muted: "340 20% 94%", mutedFg: "340 12% 50%", accent: "185 70% 85%", border: "340 25% 90%", ring: "340 60% 75%" }),
  },
  {
    id: "claude-light", name: "Claude", mode: "light",
    dots: ["#78350f", "#fef3c7", "#bfdbfe", "#d8b4fe"],
    vars: vars({ bg: "30 35% 97%", fg: "25 50% 12%", primary: "24 80% 45%", primaryFg: "0 0% 100%", secondary: "28 25% 92%", secondaryFg: "25 30% 25%", muted: "28 20% 93%", mutedFg: "25 15% 48%", accent: "270 50% 85%", border: "28 18% 87%", ring: "24 80% 45%" }),
  },
  {
    id: "elegant-light", name: "Elegant Luxury", mode: "light",
    dots: ["#1c1917", "#fafaf9", "#f5f5f4", "#78716c"],
    vars: vars({ bg: "40 15% 97%", fg: "20 15% 10%", primary: "20 15% 10%", primaryFg: "48 96% 53%", secondary: "35 12% 92%", secondaryFg: "20 10% 25%", muted: "35 10% 93%", mutedFg: "20 8% 45%", accent: "48 80% 55%", border: "35 10% 86%", ring: "48 96% 53%" }),
  },
  {
    id: "kodama-light", name: "Kodama Grove", mode: "light",
    dots: ["#059669", "#ecfdf5", "#a7f3d0", "#6ee7b7"],
    vars: vars({ bg: "160 30% 97%", fg: "160 40% 8%", primary: "160 84% 39%", primaryFg: "0 0% 100%", secondary: "155 25% 92%", secondaryFg: "160 30% 20%", muted: "155 20% 93%", mutedFg: "160 12% 45%", accent: "155 50% 85%", border: "155 18% 87%", ring: "160 84% 39%" }),
  },
  {
    id: "minimal-light", name: "Modern Minimal", mode: "light",
    dots: ["#0a0a0a", "#fafafa", "#e5e5e5", "#737373"],
    vars: vars({ bg: "0 0% 98%", fg: "0 0% 4%", primary: "0 0% 4%", primaryFg: "0 0% 98%", secondary: "0 0% 94%", secondaryFg: "0 0% 15%", muted: "0 0% 94%", mutedFg: "0 0% 45%", accent: "0 0% 92%", border: "0 0% 88%", ring: "0 0% 4%" }),
  },
  {
    id: "nord-light", name: "Nord", mode: "light",
    dots: ["#5e81ac", "#eceff4", "#d8dee9", "#88c0d0"],
    vars: vars({ bg: "220 16% 92%", fg: "220 16% 22%", primary: "213 32% 52%", primaryFg: "0 0% 100%", secondary: "220 14% 85%", secondaryFg: "220 16% 28%", muted: "220 12% 87%", mutedFg: "220 10% 45%", accent: "193 43% 67%", border: "220 12% 82%", ring: "213 32% 52%" }),
  },
  {
    id: "ocean-light", name: "Ocean Breeze", mode: "light",
    dots: ["#0284c7", "#f0f9ff", "#e0f2fe", "#7dd3fc"],
    vars: vars({ bg: "200 40% 97%", fg: "200 50% 10%", primary: "200 80% 40%", primaryFg: "0 0% 100%", secondary: "198 30% 92%", secondaryFg: "200 35% 22%", muted: "198 22% 93%", mutedFg: "200 15% 45%", accent: "199 70% 85%", border: "198 18% 87%", ring: "200 80% 40%" }),
  },
  {
    id: "pastel-light", name: "Pastel Dream", mode: "light",
    dots: ["#c084fc", "#faf5ff", "#fda4af", "#fcd34d"],
    vars: vars({ bg: "280 40% 98%", fg: "280 20% 15%", primary: "270 60% 70%", primaryFg: "0 0% 100%", secondary: "340 40% 93%", secondaryFg: "280 20% 25%", muted: "280 20% 94%", mutedFg: "280 10% 50%", accent: "340 60% 80%", border: "280 22% 90%", ring: "270 60% 70%" }),
  },
  {
    id: "retro-light", name: "Retro Warm", mode: "light",
    dots: ["#b45309", "#fefce8", "#fed7aa", "#d97706"],
    vars: vars({ bg: "38 50% 97%", fg: "25 50% 12%", primary: "30 85% 40%", primaryFg: "45 90% 95%", secondary: "35 35% 91%", secondaryFg: "30 35% 22%", muted: "35 28% 93%", mutedFg: "30 18% 45%", accent: "30 70% 80%", border: "35 22% 86%", ring: "30 85% 40%" }),
  },
  {
    id: "rose-light", name: "Rose Garden", mode: "light",
    dots: ["#e11d48", "#fff1f2", "#fecdd3", "#fda4af"],
    vars: vars({ bg: "350 40% 98%", fg: "345 40% 10%", primary: "345 82% 50%", primaryFg: "0 0% 100%", secondary: "348 30% 93%", secondaryFg: "345 30% 22%", muted: "348 22% 94%", mutedFg: "345 12% 48%", accent: "350 55% 82%", border: "348 20% 88%", ring: "345 82% 50%" }),
  },
  {
    id: "sapphire-light", name: "Sapphire", mode: "light",
    dots: ["#1d4ed8", "#eff6ff", "#dbeafe", "#3b82f6"],
    vars: vars({ bg: "220 50% 98%", fg: "225 50% 10%", primary: "225 76% 48%", primaryFg: "0 0% 100%", secondary: "218 35% 93%", secondaryFg: "225 35% 22%", muted: "218 25% 94%", mutedFg: "220 15% 48%", accent: "217 70% 88%", border: "218 22% 88%", ring: "225 76% 48%" }),
  },
  {
    id: "solar-light", name: "Solar Flare", mode: "light",
    dots: ["#ea580c", "#fff7ed", "#fed7aa", "#fbbf24"],
    vars: vars({ bg: "30 50% 97%", fg: "20 60% 10%", primary: "20 90% 48%", primaryFg: "0 0% 100%", secondary: "30 35% 92%", secondaryFg: "20 40% 22%", muted: "30 25% 93%", mutedFg: "25 15% 48%", accent: "45 85% 60%", border: "30 20% 87%", ring: "20 90% 48%" }),
  },
  {
    id: "strawberry-light", name: "Strawberry Milk", mode: "light",
    dots: ["#fb7185", "#fff1f2", "#fecdd3", "#fda4af"],
    vars: vars({ bg: "350 60% 98%", fg: "348 30% 12%", primary: "350 65% 68%", primaryFg: "0 0% 100%", secondary: "348 40% 94%", secondaryFg: "348 25% 25%", muted: "348 30% 95%", mutedFg: "348 12% 50%", accent: "350 50% 85%", border: "348 28% 90%", ring: "350 65% 68%" }),
  },
  {
    id: "sunset-light", name: "Sunset Glow", mode: "light",
    dots: ["#dc2626", "#fef2f2", "#fecaca", "#f97316"],
    vars: vars({ bg: "15 40% 97%", fg: "10 45% 10%", primary: "0 72% 50%", primaryFg: "0 0% 100%", secondary: "15 30% 92%", secondaryFg: "10 30% 22%", muted: "15 22% 93%", mutedFg: "10 12% 48%", accent: "24 85% 55%", border: "15 18% 87%", ring: "0 72% 50%" }),
  },
  {
    id: "tropical-light", name: "Tropical", mode: "light",
    dots: ["#059669", "#ecfdf5", "#fef3c7", "#10b981"],
    vars: vars({ bg: "155 35% 97%", fg: "155 40% 8%", primary: "160 84% 39%", primaryFg: "0 0% 100%", secondary: "48 80% 90%", secondaryFg: "155 30% 20%", muted: "155 20% 93%", mutedFg: "155 12% 45%", accent: "45 85% 60%", border: "155 18% 87%", ring: "160 84% 39%" }),
  },
  {
    id: "winter-light", name: "Winter Frost", mode: "light",
    dots: ["#0ea5e9", "#f0f9ff", "#e0f2fe", "#38bdf8"],
    vars: vars({ bg: "200 60% 98%", fg: "200 40% 8%", primary: "198 80% 50%", primaryFg: "0 0% 100%", secondary: "198 40% 93%", secondaryFg: "200 30% 20%", muted: "200 25% 94%", mutedFg: "200 15% 48%", accent: "198 55% 88%", border: "198 22% 88%", ring: "198 80% 50%" }),
  },
  {
    id: "lavender-light", name: "Lavender Fields", mode: "light",
    dots: ["#8b5cf6", "#f5f3ff", "#ede9fe", "#c4b5fd"],
    vars: vars({ bg: "260 40% 98%", fg: "260 30% 12%", primary: "263 70% 55%", primaryFg: "0 0% 100%", secondary: "260 25% 93%", secondaryFg: "260 25% 25%", muted: "260 20% 94%", mutedFg: "260 12% 48%", accent: "255 50% 88%", border: "260 18% 88%", ring: "263 70% 55%" }),
  },
  {
    id: "mint-light", name: "Mint Fresh", mode: "light",
    dots: ["#14b8a6", "#f0fdfa", "#ccfbf1", "#5eead4"],
    vars: vars({ bg: "170 40% 97%", fg: "170 35% 8%", primary: "173 80% 40%", primaryFg: "0 0% 100%", secondary: "170 25% 92%", secondaryFg: "170 30% 20%", muted: "170 18% 93%", mutedFg: "170 12% 45%", accent: "170 50% 85%", border: "170 16% 87%", ring: "173 80% 40%" }),
  },
  {
    id: "cherry-light", name: "Cherry Blossom", mode: "light",
    dots: ["#db2777", "#fdf2f8", "#fbcfe8", "#f9a8d4"],
    vars: vars({ bg: "335 45% 98%", fg: "335 35% 10%", primary: "335 78% 50%", primaryFg: "0 0% 100%", secondary: "335 30% 93%", secondaryFg: "335 28% 22%", muted: "335 22% 94%", mutedFg: "335 12% 48%", accent: "335 55% 85%", border: "335 20% 88%", ring: "335 78% 50%" }),
  },
  {
    id: "honey-light", name: "Honey Gold", mode: "light",
    dots: ["#d97706", "#fffbeb", "#fef3c7", "#fbbf24"],
    vars: vars({ bg: "45 55% 97%", fg: "35 55% 10%", primary: "38 90% 50%", primaryFg: "0 0% 100%", secondary: "42 35% 91%", secondaryFg: "38 35% 22%", muted: "42 25% 93%", mutedFg: "38 15% 45%", accent: "45 80% 70%", border: "42 20% 86%", ring: "38 90% 50%" }),
  },
  {
    id: "slate-light", name: "Slate Clean", mode: "light",
    dots: ["#475569", "#f8fafc", "#e2e8f0", "#94a3b8"],
    vars: vars({ bg: "210 40% 98%", fg: "215 25% 25%", primary: "215 19% 35%", primaryFg: "0 0% 100%", secondary: "210 25% 93%", secondaryFg: "215 15% 30%", muted: "210 20% 94%", mutedFg: "215 12% 48%", accent: "210 22% 90%", border: "210 16% 87%", ring: "215 19% 35%" }),
  },
  {
    id: "forest-light", name: "Forest Moss", mode: "light",
    dots: ["#15803d", "#f0fdf4", "#bbf7d0", "#4ade80"],
    vars: vars({ bg: "140 35% 97%", fg: "140 40% 8%", primary: "142 70% 35%", primaryFg: "0 0% 100%", secondary: "140 25% 92%", secondaryFg: "142 30% 20%", muted: "140 18% 93%", mutedFg: "140 12% 45%", accent: "140 45% 82%", border: "140 16% 87%", ring: "142 70% 35%" }),
  },
  {
    id: "coral-light", name: "Coral Reef", mode: "light",
    dots: ["#f97316", "#fff7ed", "#fed7aa", "#fb923c"],
    vars: vars({ bg: "25 45% 97%", fg: "20 45% 10%", primary: "25 95% 53%", primaryFg: "0 0% 100%", secondary: "25 30% 92%", secondaryFg: "25 30% 22%", muted: "25 22% 93%", mutedFg: "25 12% 48%", accent: "20 70% 80%", border: "25 18% 87%", ring: "25 95% 53%" }),
  },
]

/* ============== DARK THEMES (29) ============== */
const darkThemes: ThemePreset[] = [
  {
    id: "default-dark", name: "Default", mode: "dark",
    dots: ["#fafafa", "#0a0a0a", "#171717", "#525252"],
    vars: vars({ bg: "0 0% 4%", fg: "0 0% 98%", primary: "0 0% 98%", primaryFg: "0 0% 4%", secondary: "0 0% 10%", secondaryFg: "0 0% 75%", muted: "0 0% 10%", mutedFg: "0 0% 48%", accent: "0 0% 12%", border: "0 0% 14%", ring: "0 0% 98%" }),
  },
  {
    id: "smartleader-dark", name: "Smartleader Minimal", mode: "dark",
    dots: ["#f59e0b", "#0c0a09", "#1c1917", "#57534e"],
    vars: vars({ bg: "30 15% 4%", fg: "40 20% 92%", primary: "38 92% 50%", primaryFg: "0 0% 5%", secondary: "30 12% 10%", secondaryFg: "35 15% 75%", muted: "30 10% 11%", mutedFg: "30 8% 48%", accent: "30 15% 14%", border: "30 10% 14%", ring: "38 92% 50%" }),
  },
  {
    id: "amethyst-dark", name: "Amethyst Haze", mode: "dark",
    dots: ["#a855f7", "#0f0520", "#1a0a30", "#7c3aed"],
    vars: vars({ bg: "270 60% 5%", fg: "270 20% 92%", primary: "270 70% 60%", primaryFg: "0 0% 100%", secondary: "270 35% 12%", secondaryFg: "270 15% 75%", muted: "270 28% 12%", mutedFg: "270 12% 50%", accent: "270 40% 18%", border: "270 22% 16%", ring: "270 70% 60%" }),
  },
  {
    id: "bold-tech-dark", name: "Bold Tech", mode: "dark",
    dots: ["#3b82f6", "#020617", "#0f172a", "#475569"],
    vars: vars({ bg: "222 47% 5%", fg: "210 40% 92%", primary: "217 91% 60%", primaryFg: "0 0% 100%", secondary: "217 33% 12%", secondaryFg: "215 20% 75%", muted: "217 28% 12%", mutedFg: "215 15% 50%", accent: "217 30% 16%", border: "217 20% 16%", ring: "217 91% 60%" }),
  },
  {
    id: "bubblegum-dark", name: "Bubblegum", mode: "dark",
    dots: ["#ec4899", "#1a0510", "#2d0a1e", "#be185d"],
    vars: vars({ bg: "330 40% 5%", fg: "330 15% 92%", primary: "330 80% 60%", primaryFg: "0 0% 100%", secondary: "330 25% 11%", secondaryFg: "330 12% 75%", muted: "330 20% 11%", mutedFg: "330 10% 48%", accent: "330 30% 16%", border: "330 18% 14%", ring: "330 80% 60%" }),
  },
  {
    id: "caffeine-dark", name: "Caffeine", mode: "dark",
    dots: ["#d97706", "#0c0a05", "#1c1710", "#78350f"],
    vars: vars({ bg: "30 30% 4%", fg: "38 25% 90%", primary: "38 90% 50%", primaryFg: "0 0% 5%", secondary: "30 18% 10%", secondaryFg: "35 15% 72%", muted: "30 15% 10%", mutedFg: "30 10% 48%", accent: "35 25% 15%", border: "30 14% 14%", ring: "38 90% 50%" }),
  },
  {
    id: "candyland-dark", name: "Candyland", mode: "dark",
    dots: ["#f9a8d4", "#1a0510", "#2d0a1e", "#a855f7"],
    vars: vars({ bg: "340 30% 5%", fg: "340 15% 90%", primary: "340 60% 75%", primaryFg: "340 30% 5%", secondary: "340 18% 10%", secondaryFg: "340 12% 72%", muted: "340 15% 10%", mutedFg: "340 8% 48%", accent: "185 40% 20%", border: "340 14% 14%", ring: "340 60% 75%" }),
  },
  {
    id: "claude-dark", name: "Claude", mode: "dark",
    dots: ["#f97316", "#0c0805", "#1c1510", "#78350f"],
    vars: vars({ bg: "25 30% 4%", fg: "25 20% 90%", primary: "24 80% 55%", primaryFg: "0 0% 100%", secondary: "25 18% 10%", secondaryFg: "25 12% 72%", muted: "25 15% 10%", mutedFg: "25 10% 48%", accent: "270 30% 18%", border: "25 14% 14%", ring: "24 80% 55%" }),
  },
  {
    id: "elegant-dark", name: "Elegant Luxury", mode: "dark",
    dots: ["#eab308", "#0c0a09", "#1c1917", "#57534e"],
    vars: vars({ bg: "20 15% 4%", fg: "40 15% 90%", primary: "48 96% 53%", primaryFg: "20 15% 4%", secondary: "20 10% 10%", secondaryFg: "35 10% 72%", muted: "20 8% 10%", mutedFg: "20 6% 48%", accent: "48 35% 15%", border: "20 8% 14%", ring: "48 96% 53%" }),
  },
  {
    id: "kodama-dark", name: "Kodama Grove", mode: "dark",
    dots: ["#34d399", "#021a0f", "#042f1e", "#059669"],
    vars: vars({ bg: "160 50% 4%", fg: "155 20% 92%", primary: "160 84% 50%", primaryFg: "160 50% 4%", secondary: "158 30% 10%", secondaryFg: "155 15% 72%", muted: "158 22% 10%", mutedFg: "155 12% 48%", accent: "155 40% 16%", border: "158 18% 14%", ring: "160 84% 50%" }),
  },
  {
    id: "minimal-dark", name: "Modern Minimal", mode: "dark",
    dots: ["#e5e5e5", "#0a0a0a", "#171717", "#525252"],
    vars: vars({ bg: "0 0% 4%", fg: "0 0% 90%", primary: "0 0% 90%", primaryFg: "0 0% 4%", secondary: "0 0% 10%", secondaryFg: "0 0% 72%", muted: "0 0% 10%", mutedFg: "0 0% 48%", accent: "0 0% 14%", border: "0 0% 14%", ring: "0 0% 90%" }),
  },
  {
    id: "nord-dark", name: "Nord", mode: "dark",
    dots: ["#88c0d0", "#2e3440", "#3b4252", "#4c566a"],
    vars: vars({ bg: "220 16% 18%", fg: "220 16% 92%", primary: "193 43% 67%", primaryFg: "220 16% 12%", secondary: "220 14% 22%", secondaryFg: "220 12% 72%", muted: "220 12% 22%", mutedFg: "220 10% 48%", accent: "213 25% 28%", border: "220 10% 26%", ring: "193 43% 67%" }),
  },
  {
    id: "ocean-dark", name: "Ocean Breeze", mode: "dark",
    dots: ["#38bdf8", "#030a14", "#0c1929", "#0284c7"],
    vars: vars({ bg: "200 60% 4%", fg: "198 25% 92%", primary: "198 80% 55%", primaryFg: "0 0% 100%", secondary: "200 35% 10%", secondaryFg: "198 18% 72%", muted: "200 28% 10%", mutedFg: "198 15% 48%", accent: "199 40% 16%", border: "200 22% 14%", ring: "198 80% 55%" }),
  },
  {
    id: "pastel-dark", name: "Pastel Dream", mode: "dark",
    dots: ["#c084fc", "#0f051a", "#1a0a2e", "#a855f7"],
    vars: vars({ bg: "280 45% 5%", fg: "275 18% 90%", primary: "270 60% 70%", primaryFg: "280 45% 5%", secondary: "280 25% 11%", secondaryFg: "275 15% 72%", muted: "280 20% 11%", mutedFg: "275 10% 48%", accent: "340 35% 18%", border: "280 18% 14%", ring: "270 60% 70%" }),
  },
  {
    id: "retro-dark", name: "Retro Warm", mode: "dark",
    dots: ["#fbbf24", "#0c0805", "#1c1510", "#b45309"],
    vars: vars({ bg: "30 25% 4%", fg: "35 22% 90%", primary: "38 90% 55%", primaryFg: "0 0% 5%", secondary: "30 15% 10%", secondaryFg: "35 12% 72%", muted: "30 12% 10%", mutedFg: "30 8% 48%", accent: "30 25% 15%", border: "30 12% 14%", ring: "38 90% 55%" }),
  },
  {
    id: "rose-dark", name: "Rose Garden", mode: "dark",
    dots: ["#fb7185", "#1a0508", "#2e0a12", "#e11d48"],
    vars: vars({ bg: "345 45% 4%", fg: "348 18% 92%", primary: "345 82% 58%", primaryFg: "0 0% 100%", secondary: "345 28% 10%", secondaryFg: "348 14% 72%", muted: "345 22% 10%", mutedFg: "345 10% 48%", accent: "350 35% 16%", border: "345 18% 14%", ring: "345 82% 58%" }),
  },
  {
    id: "sapphire-dark", name: "Sapphire", mode: "dark",
    dots: ["#3b82f6", "#020617", "#0f172a", "#1d4ed8"],
    vars: vars({ bg: "225 55% 5%", fg: "218 25% 92%", primary: "225 76% 55%", primaryFg: "0 0% 100%", secondary: "222 30% 12%", secondaryFg: "218 18% 72%", muted: "222 25% 12%", mutedFg: "218 14% 48%", accent: "220 35% 16%", border: "222 20% 15%", ring: "225 76% 55%" }),
  },
  {
    id: "solar-dark", name: "Solar Flare", mode: "dark",
    dots: ["#f97316", "#0c0502", "#1c1005", "#ea580c"],
    vars: vars({ bg: "20 40% 4%", fg: "25 22% 92%", primary: "20 90% 55%", primaryFg: "0 0% 100%", secondary: "20 25% 10%", secondaryFg: "25 15% 72%", muted: "20 20% 10%", mutedFg: "20 12% 48%", accent: "45 40% 16%", border: "20 16% 14%", ring: "20 90% 55%" }),
  },
  {
    id: "strawberry-dark", name: "Strawberry Milk", mode: "dark",
    dots: ["#fda4af", "#1a0508", "#2e0a12", "#fb7185"],
    vars: vars({ bg: "350 35% 4%", fg: "348 18% 92%", primary: "350 65% 68%", primaryFg: "350 35% 5%", secondary: "348 22% 10%", secondaryFg: "348 14% 72%", muted: "348 18% 10%", mutedFg: "348 10% 48%", accent: "350 30% 16%", border: "348 16% 14%", ring: "350 65% 68%" }),
  },
  {
    id: "sunset-dark", name: "Sunset Glow", mode: "dark",
    dots: ["#f97316", "#0c0502", "#1c0a05", "#dc2626"],
    vars: vars({ bg: "10 35% 4%", fg: "15 18% 92%", primary: "0 72% 55%", primaryFg: "0 0% 100%", secondary: "10 22% 10%", secondaryFg: "15 12% 72%", muted: "10 18% 10%", mutedFg: "10 10% 48%", accent: "24 40% 16%", border: "10 14% 14%", ring: "0 72% 55%" }),
  },
  {
    id: "tropical-dark", name: "Tropical", mode: "dark",
    dots: ["#10b981", "#021a0f", "#04260c", "#059669"],
    vars: vars({ bg: "155 45% 4%", fg: "150 18% 92%", primary: "160 84% 45%", primaryFg: "0 0% 100%", secondary: "155 28% 10%", secondaryFg: "150 14% 72%", muted: "155 22% 10%", mutedFg: "155 10% 48%", accent: "45 40% 16%", border: "155 16% 14%", ring: "160 84% 45%" }),
  },
  {
    id: "winter-dark", name: "Winter Frost", mode: "dark",
    dots: ["#38bdf8", "#020a14", "#0a1828", "#0ea5e9"],
    vars: vars({ bg: "200 55% 4%", fg: "198 20% 92%", primary: "198 80% 55%", primaryFg: "0 0% 100%", secondary: "200 30% 10%", secondaryFg: "198 15% 72%", muted: "200 22% 10%", mutedFg: "198 12% 48%", accent: "198 35% 16%", border: "200 18% 14%", ring: "198 80% 55%" }),
  },
  {
    id: "cosmic-dark", name: "Cosmic Night", mode: "dark",
    dots: ["#3b82f6", "#030312", "#0a0a2e", "#6366f1"],
    vars: vars({ bg: "230 40% 6%", fg: "215 25% 90%", primary: "217 91% 60%", primaryFg: "0 0% 100%", secondary: "230 30% 12%", secondaryFg: "215 20% 75%", muted: "230 25% 12%", mutedFg: "215 15% 50%", accent: "240 60% 65%", border: "230 20% 16%", ring: "217 91% 60%" }),
  },
  {
    id: "cyberpunk-dark", name: "Cyberpunk", mode: "dark",
    dots: ["#f472b6", "#0a0214", "#1a0528", "#22d3ee"],
    vars: vars({ bg: "280 30% 5%", fg: "300 15% 92%", primary: "330 80% 65%", primaryFg: "280 30% 5%", secondary: "280 25% 12%", secondaryFg: "300 10% 75%", muted: "280 20% 12%", mutedFg: "280 10% 50%", accent: "185 80% 55%", border: "280 18% 16%", ring: "330 80% 65%" }),
  },
  {
    id: "moonlight-dark", name: "Moonlight", mode: "dark",
    dots: ["#818cf8", "#020215", "#0a0a2e", "#4f46e5"],
    vars: vars({ bg: "240 50% 5%", fg: "230 30% 90%", primary: "240 70% 70%", primaryFg: "240 50% 5%", secondary: "240 35% 12%", secondaryFg: "230 25% 75%", muted: "240 30% 12%", mutedFg: "230 18% 50%", accent: "235 60% 85%", border: "240 25% 16%", ring: "240 70% 70%" }),
  },
  {
    id: "tokyo-dark", name: "Tokyo Night", mode: "dark",
    dots: ["#7aa2f7", "#1a1b26", "#24283b", "#565f89"],
    vars: vars({ bg: "235 22% 12%", fg: "225 30% 88%", primary: "222 80% 72%", primaryFg: "235 22% 10%", secondary: "235 18% 18%", secondaryFg: "225 25% 72%", muted: "235 15% 18%", mutedFg: "225 15% 48%", accent: "270 55% 75%", border: "235 14% 22%", ring: "222 80% 72%" }),
  },
  {
    id: "velvet-dark", name: "Velvet Dusk", mode: "dark",
    dots: ["#7c3aed", "#060218", "#0f0530", "#6d28d9"],
    vars: vars({ bg: "260 50% 5%", fg: "255 25% 90%", primary: "263 70% 55%", primaryFg: "0 0% 100%", secondary: "260 35% 12%", secondaryFg: "255 20% 75%", muted: "260 28% 12%", mutedFg: "255 15% 50%", accent: "260 50% 65%", border: "260 22% 16%", ring: "263 70% 55%" }),
  },
  {
    id: "slate-dark", name: "Slate", mode: "dark",
    dots: ["#f8fafc", "#0f172a", "#1e293b", "#475569"],
    vars: vars({ bg: "222 47% 11%", fg: "210 40% 98%", primary: "210 40% 98%", primaryFg: "222 47% 11%", secondary: "217 33% 17%", secondaryFg: "215 20% 75%", muted: "217 28% 17%", mutedFg: "215 20% 55%", accent: "215 28% 20%", border: "217 20% 20%", ring: "210 40% 98%" }),
  },
  {
    id: "catppuccin-dark", name: "Catppuccin", mode: "dark",
    dots: ["#89b4fa", "#1e1e2e", "#313244", "#585b70"],
    vars: vars({ bg: "240 21% 15%", fg: "226 64% 88%", primary: "217 92% 76%", primaryFg: "240 21% 12%", secondary: "240 18% 20%", secondaryFg: "226 50% 80%", muted: "240 15% 20%", mutedFg: "228 24% 60%", accent: "316 72% 86%", border: "240 14% 22%", ring: "217 92% 76%" }),
  },
]

export const themePresets: ThemePreset[] = [...lightThemes, ...darkThemes]
export const lightPresets: ThemePreset[] = lightThemes
export const darkPresets: ThemePreset[] = darkThemes

/** Generate a full theme from 4 seed hex colors */
export function generateThemeFromColors(
  primary: string,
  background: string,
  card: string,
  muted: string,
): Record<string, string> {
  const toHsl = (hex: string): string => {
    const r = parseInt(hex.slice(1, 3), 16) / 255
    const g = parseInt(hex.slice(3, 5), 16) / 255
    const b = parseInt(hex.slice(5, 7), 16) / 255
    const max = Math.max(r, g, b),
      min = Math.min(r, g, b)
    const l = (max + min) / 2
    if (max === min) return `0 0% ${Math.round(l * 100)}%`
    const d = max - min
    const s = l > 0.5 ? d / (2 - max - min) : d / (max - min)
    let h: number
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
    else if (max === g) h = ((b - r) / d + 2) / 6
    else h = ((r - g) / d + 4) / 6
    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`
  }

  const bgHsl = toHsl(background)
  const primaryHsl = toHsl(primary)
  const cardHsl = toHsl(card)
  const mutedHsl = toHsl(muted)

  const bgL = parseInt(bgHsl.split("% ").pop()?.replace("%", "") ?? "50")
  const isDark = bgL < 50
  const fgHsl = isDark ? `0 0% 95%` : `0 0% 4%`
  const mutedFgHsl = isDark ? `0 0% 55%` : `0 0% 45%`

  return vars({
    bg: bgHsl,
    fg: fgHsl,
    card: cardHsl,
    cardFg: fgHsl,
    primary: primaryHsl,
    primaryFg: isDark ? `0 0% 5%` : `0 0% 100%`,
    secondary: mutedHsl,
    secondaryFg: fgHsl,
    muted: mutedHsl,
    mutedFg: mutedFgHsl,
    accent: mutedHsl,
    accentFg: fgHsl,
    border: mutedHsl,
    input: mutedHsl,
    ring: primaryHsl,
    sidebarBg: bgHsl,
    sidebarFg: mutedFgHsl,
    sidebarPrimary: fgHsl,
    sidebarPrimaryFg: isDark ? fgHsl : `0 0% 100%`,
    sidebarAccent: mutedHsl,
    sidebarAccentFg: fgHsl,
    sidebarBorder: mutedHsl,
    sidebarRing: primaryHsl,
  })
}
