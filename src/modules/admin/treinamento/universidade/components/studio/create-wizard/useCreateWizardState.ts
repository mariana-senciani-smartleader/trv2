import { useCallback, useMemo, useState } from "react"
import {
  ensureUniversityExists,
  saveAcademy,
  UNIVERSITY_ID,
} from "@/lib/studio/studio-persistence"
import { markWizardCompleted } from "@/components/studio/canvas/onboarding-state"
import { getUniversityTemplates } from "@/lib/studio/studio-templates"
import type { LandingCustomizerState } from "@/lib/landing-customizer"
import type { AcademyDraft, PageConfig } from "@/lib/studio/studio-types"
import { CREATE_STEPS, type CreateStepId } from "./create-steps"
import { getBuildPlan } from "./build-plan"
import type { BuildStatus } from "./steps/BuildingStep"

function cloneConfig(config: PageConfig): PageConfig {
  return JSON.parse(JSON.stringify(config)) as PageConfig
}

export function useCreateWizardState() {
  const [university] = useState<AcademyDraft>(() => ensureUniversityExists())
  const [config, setConfig] = useState<PageConfig>(() =>
    cloneConfig(ensureUniversityExists().config),
  )
  const [templateId, setTemplateId] = useState<string>("")
  const [stepId, setStepId] = useState<CreateStepId>("template")

  const [buildStatus, setBuildStatus] = useState<BuildStatus>("idle")
  const [builtIds, setBuiltIds] = useState<string[]>([])
  const [buildLogs, setBuildLogs] = useState<string[]>([])
  const [buildDurationMs, setBuildDurationMs] = useState<number | null>(null)

  const stepIndex = CREATE_STEPS.findIndex((s) => s.id === stepId)
  const isLast = stepIndex === CREATE_STEPS.length - 1
  const isFirst = stepIndex === 0
  const isBuilding = stepId === "building"

  const buildPlan = useMemo(() => getBuildPlan(config), [config])

  const progress = useMemo(() => {
    if (!isBuilding) return (stepIndex + 1) / CREATE_STEPS.length
    const sectionProgress =
      buildPlan.length === 0 ? 1 : builtIds.length / buildPlan.length
    // Steps 1–3 = 75% · building preenche o último quarto
    return 0.75 + sectionProgress * 0.25
  }, [isBuilding, stepIndex, buildPlan.length, builtIds.length])

  const templates = useMemo(() => getUniversityTemplates(), [])

  const selectTemplate = useCallback(
    (id: string) => {
      const tpl = templates.find((t) => t.id === id)
      if (!tpl) return
      setTemplateId(tpl.id)
      setConfig((prev) => {
        const themeId = tpl.config.themeId ?? tpl.suggestedThemeId ?? prev.themeId
        return {
          ...prev,
          themeId,
          landing: JSON.parse(JSON.stringify(tpl.config.landing ?? {})) as PageConfig["landing"],
        }
      })
    },
    [templates],
  )

  const setThemeId = useCallback((themeId: string | null) => {
    setConfig((prev) => ({ ...prev, themeId: themeId ?? undefined }))
  }, [])

  const setLanding = useCallback((patch: Partial<NonNullable<PageConfig["landing"]>>) => {
    setConfig((prev) => ({
      ...prev,
      landing: { ...(prev.landing ?? {}), ...patch },
    }))
  }, [])

  const setCustomizer = useCallback((patch: Partial<LandingCustomizerState>) => {
    setConfig((prev) => ({
      ...prev,
      landing: {
        ...(prev.landing ?? {}),
        customizer: { ...(prev.landing?.customizer ?? {}), ...patch },
      },
    }))
  }, [])

  const goNext = useCallback(() => {
    if (isLast) return
    setStepId(CREATE_STEPS[stepIndex + 1].id)
  }, [isLast, stepIndex])

  const goBack = useCallback(() => {
    if (isFirst) return
    // Não volta para building a meio · só sai daí quando done
    if (stepId === "building" && buildStatus === "running") return
    setStepId(CREATE_STEPS[stepIndex - 1].id)
  }, [isFirst, stepIndex, stepId, buildStatus])

  const resetBuild = useCallback(() => {
    setBuildStatus("idle")
    setBuiltIds([])
    setBuildLogs([])
    setBuildDurationMs(null)
  }, [])

  const beginBuild = useCallback(() => {
    setBuildStatus("running")
    setBuiltIds([])
    setBuildLogs([])
    setBuildDurationMs(null)
  }, [])

  const appendBuildLog = useCallback((message: string) => {
    setBuildLogs((prev) => [...prev, message])
  }, [])

  const appendBuiltSection = useCallback((id: string) => {
    setBuiltIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }, [])

  const completeBuild = useCallback((durationMs: number) => {
    setBuildStatus("done")
    setBuildDurationMs(durationMs)
  }, [])

  const finish = useCallback((): AcademyDraft => {
    const updated: AcademyDraft = {
      ...university,
      id: UNIVERSITY_ID,
      config: cloneConfig(config),
      updatedAt: new Date().toISOString(),
      status: "draft",
    }
    saveAcademy(updated)
    markWizardCompleted({
      hasTheme: Boolean(config.themeId),
      hasLogo: Boolean(config.landing?.customLogoUrl),
      hasCustomizer: Boolean(
        config.landing?.customizer &&
          Object.keys(config.landing.customizer).length > 0,
      ),
      hasSections: Boolean(
        (config.landing?.sectionOrder && config.landing.sectionOrder.length > 0) ||
          (config.landing?.sectionVisibility &&
            Object.keys(config.landing.sectionVisibility).length > 0),
      ),
    })
    return updated
  }, [university, config])

  const canContinue =
    stepId === "building" ? buildStatus === "done" : true

  return {
    university,
    config,
    setConfig,
    templateId,
    templates,
    selectTemplate,
    setThemeId,
    setLanding,
    setCustomizer,
    stepId,
    stepIndex,
    progress,
    isLast,
    isFirst,
    isBuilding,
    canContinue,
    goNext,
    goBack,
    finish,
    buildPlan,
    buildStatus,
    builtIds,
    buildLogs,
    buildDurationMs,
    beginBuild,
    appendBuildLog,
    appendBuiltSection,
    completeBuild,
    resetBuild,
  }
}

export type CreateWizardState = ReturnType<typeof useCreateWizardState>
