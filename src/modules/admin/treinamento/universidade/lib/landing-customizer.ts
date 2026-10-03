import type { CSSProperties } from "react"

/** Estado persistido do customizer flutuante da landing (paleta, fonte, cantos). */
export interface LandingCustomizerState {
  /** HSL cru "H S% L%" da grade de cores (sem wrapper hsl()). */
  baseColor?: string
  /** Brilho 0–100; default 50. */
  colorBrightness?: number
  customFont?: string
  customRadius?: number
  themeMode?: "dark" | "light"
}

export const DEFAULT_CUSTOMIZER = {
  colorBrightness: 50,
  customRadius: 0.5,
  themeMode: "dark" as const,
}

export function computePrimaryColor(
  baseColor: string,
  colorBrightness: number = DEFAULT_CUSTOMIZER.colorBrightness,
): string {
  if (!baseColor) return ""
  const [h, s, lStr] = baseColor.split(" ")
  const baseL = parseInt(lStr, 10)
  if (Number.isNaN(baseL)) return ""
  const finalL =
    colorBrightness <= 50
      ? 15 + (baseL - 15) * (colorBrightness / 50)
      : baseL + (90 - baseL) * ((colorBrightness - 50) / 50)
  return `${h} ${s} ${Math.round(finalL)}%`
}

export const LIGHT_MODE_CSS_VARS: Record<string, string> = {
  "--background": "0 0% 98%",
  "--foreground": "210 29% 10%",
  "--card": "0 0% 100%",
  "--card-foreground": "210 29% 10%",
  "--popover": "0 0% 100%",
  "--popover-foreground": "210 29% 10%",
  "--primary": "24 90% 55%",
  "--primary-foreground": "0 0% 100%",
  "--secondary": "210 20% 90%",
  "--secondary-foreground": "210 20% 18%",
  "--muted": "210 20% 93%",
  "--muted-foreground": "210 10% 42%",
  "--accent": "210 20% 90%",
  "--accent-foreground": "210 29% 10%",
  "--destructive": "0 84.2% 60.2%",
  "--destructive-foreground": "0 0% 98%",
  "--border": "210 15% 84%",
  "--input": "210 15% 87%",
  "--ring": "24 90% 55%",
  "--sidebar-background": "0 0% 100%",
  "--sidebar-foreground": "210 10% 42%",
  "--sidebar-primary": "210 29% 10%",
  "--sidebar-primary-foreground": "0 0% 100%",
  "--sidebar-accent": "210 20% 95%",
  "--sidebar-accent-foreground": "210 29% 10%",
  "--sidebar-border": "210 15% 88%",
  "--sidebar-ring": "24 90% 55%",
}

export function buildLandingPageStyle(opts: {
  computedPrimary: string
  customRadius?: number
  customFont?: string
  themeMode?: "dark" | "light"
  /** Quando true, aplica vars de light mode no elemento (studio) em vez de html/body. */
  scopedLightMode?: boolean
}): CSSProperties {
  const {
    computedPrimary,
    customRadius = DEFAULT_CUSTOMIZER.customRadius,
    customFont = "",
    themeMode = DEFAULT_CUSTOMIZER.themeMode,
    scopedLightMode = false,
  } = opts

  const s: Record<string, string> = {}

  if (themeMode === "light" && scopedLightMode) {
    for (const [key, val] of Object.entries(LIGHT_MODE_CSS_VARS)) {
      s[key] =
        key === "--primary" || key === "--ring" || key === "--sidebar-ring"
          ? computedPrimary || val
          : val
    }
  } else if (computedPrimary) {
    s["--primary"] = computedPrimary
    s["--ring"] = computedPrimary
    s["--sidebar-ring"] = computedPrimary
  }

  s["--radius"] = `${customRadius}rem`
  for (const [token, factor] of Object.entries({ xs: 0.25, sm: 0.5, md: 1, lg: 1.5, xl: 2 })) {
    s[`--sl-radius-${token}`] = `${customRadius * factor}rem`
  }
  if (customFont) {
    s.fontFamily = `"${customFont}", sans-serif`
    s["--sl-font-family-body"] = s.fontFamily
    s["--sl-font-family-display"] = s.fontFamily
  }

  return s as CSSProperties
}

/** Mescla override de cor primária do customizer sobre vars de um tema preset. */
export function mergeCustomizerOntoThemeStyle(
  themeStyle: CSSProperties | undefined,
  customizer: LandingCustomizerState | undefined,
): CSSProperties | undefined {
  const computedPrimary = computePrimaryColor(
    customizer?.baseColor ?? "",
    customizer?.colorBrightness ?? DEFAULT_CUSTOMIZER.colorBrightness,
  )
  if (!computedPrimary && !themeStyle) return themeStyle
  return {
    ...(themeStyle ?? {}),
    ...(computedPrimary
      ? {
          "--primary": computedPrimary,
          "--ring": computedPrimary,
          "--sidebar-ring": computedPrimary,
        }
      : {}),
  } as CSSProperties
}
