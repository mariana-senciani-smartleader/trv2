import { useCallback, useMemo, useState } from "react"
import { saveAcademy } from "@/lib/studio/studio-persistence"
import { getAcademyTemplates } from "@/lib/studio/studio-templates"
import { DEFAULT_AUDIENCE } from "@/lib/studio/academy-audience"
import type { AcademyAudience, AcademyDraft, PageConfig } from "@/lib/studio/studio-types"
import { ACADEMY_CREATE_STEPS, type AcademyCreateStepId } from "./academy-create-steps"
import { getAcademyBuildPlan } from "./academy-build-plan"
import type { BuildStatus } from "../create-wizard/steps/BuildingStep"

function academyTemplates() {
  return getAcademyTemplates().filter((t) => t.config.academyContent)
}

/** Aplica um template academy ao estado inicial do wizard (tema dark incluso). */
function configFromTemplate(tpl: NonNullable<ReturnType<typeof academyTemplates>[number]>): PageConfig {
  return {
    components: [],
    themeId: tpl.config.themeId ?? tpl.suggestedThemeId,
    academyContent: JSON.parse(
      JSON.stringify(tpl.config.academyContent ?? {}),
    ) as PageConfig["academyContent"],
    academyContents: tpl.config.academyContents
      ? JSON.parse(JSON.stringify(tpl.config.academyContents))
      : undefined,
    academyTrails: tpl.config.academyTrails
      ? JSON.parse(JSON.stringify(tpl.config.academyTrails))
      : undefined,
  }
}

function emptyConfig(): PageConfig {
  return { components: [], academyContent: {} }
}

export function useAcademyCreateWizardState() {
  const templates = useMemo(() => academyTemplates(), [])
  const defaultTpl = templates[0]

  const [draftId] = useState(() => `academy_${Date.now()}`)
  const [name, setName] = useState(() => defaultTpl?.name ?? "Nova academia")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState<AcademyDraft["status"]>("draft")
  const [thumbnail, setThumbnail] = useState(() => defaultTpl?.thumbnail ?? "")
  const [audience, setAudience] = useState<AcademyAudience>(DEFAULT_AUDIENCE)
  const [config, setConfig] = useState<PageConfig>(() =>
    defaultTpl ? configFromTemplate(defaultTpl) : emptyConfig(),
  )
  const [templateId, setTemplateId] = useState(() => defaultTpl?.id ?? "")
  const [stepId, setStepId] = useState<AcademyCreateStepId>("template")

  const [buildStatus, setBuildStatus] = useState<BuildStatus>("idle")
  const [builtIds, setBuiltIds] = useState<string[]>([])
  const [buildLogs, setBuildLogs] = useState<string[]>([])
  const [buildDurationMs, setBuildDurationMs] = useState<number | null>(null)

  const stepIndex = ACADEMY_CREATE_STEPS.findIndex((s) => s.id === stepId)
  const isLast = stepIndex === ACADEMY_CREATE_STEPS.length - 1
  const isFirst = stepIndex === 0
  const isBuilding = stepId === "building"

  const buildPlan = useMemo(() => getAcademyBuildPlan(config), [config])

  const progress = useMemo(() => {
    if (!isBuilding) return (stepIndex + 1) / ACADEMY_CREATE_STEPS.length
    const sectionProgress =
      buildPlan.length === 0 ? 1 : builtIds.length / buildPlan.length
    return 0.85 + sectionProgress * 0.15
  }, [isBuilding, stepIndex, buildPlan.length, builtIds.length])

  const selectTemplate = useCallback(
    (id: string) => {
      const tpl = templates.find((t) => t.id === id)
      if (!tpl) return
      setTemplateId(tpl.id)
      setConfig(configFromTemplate(tpl))
      setName(tpl.name)
      if (tpl.thumbnail) setThumbnail(tpl.thumbnail)
    },
    [templates],
  )

  const setThemeId = useCallback((themeId: string | null) => {
    setConfig((prev) => ({ ...prev, themeId: themeId ?? undefined }))
  }, [])

  const setAcademyContent = useCallback(
    (patch: Partial<NonNullable<PageConfig["academyContent"]>>) => {
      setConfig((prev) => ({
        ...prev,
        academyContent: { ...(prev.academyContent ?? {}), ...patch },
      }))
    },
    [],
  )

  const patchDraftMeta = useCallback((patch: Partial<AcademyDraft>) => {
    if (patch.name !== undefined) setName(patch.name)
    if (patch.description !== undefined) setDescription(patch.description ?? "")
    if (patch.status !== undefined) setStatus(patch.status)
    if (patch.thumbnail !== undefined) setThumbnail(patch.thumbnail ?? "")
    if (patch.audience !== undefined) setAudience(patch.audience)
    if (patch.config !== undefined) setConfig(patch.config)
  }, [])

  const draftView = useMemo<AcademyDraft>(
    () => ({
      id: draftId,
      name,
      description,
      status,
      thumbnail: thumbnail || undefined,
      audience,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      config,
    }),
    [draftId, name, description, status, thumbnail, audience, config],
  )

  const goNext = useCallback(() => {
    if (isLast) return
    setStepId(ACADEMY_CREATE_STEPS[stepIndex + 1]!.id)
  }, [isLast, stepIndex])

  const goBack = useCallback(() => {
    if (isFirst) return
    setStepId(ACADEMY_CREATE_STEPS[stepIndex - 1]!.id)
  }, [isFirst, stepIndex])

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

  const resetBuild = useCallback(() => {
    setBuildStatus("idle")
    setBuiltIds([])
    setBuildLogs([])
    setBuildDurationMs(null)
  }, [])

  const finish = useCallback((): AcademyDraft => {
    const now = new Date().toISOString()
    const full: AcademyDraft = {
      id: draftId,
      name: name.trim() || "Nova academia",
      description: description || undefined,
      status,
      thumbnail: thumbnail || undefined,
      audience,
      createdAt: now,
      updatedAt: now,
      config: {
        ...config,
        components: config.components ?? [],
      },
    }
    saveAcademy(full)
    return full
  }, [draftId, name, description, status, thumbnail, audience, config])

  const canContinue =
    stepId === "template"
      ? Boolean(templateId)
      : stepId === "identity"
        ? name.trim().length > 0
        : stepId === "building"
          ? buildStatus === "done"
          : true

  return {
    draftView,
    draftId,
    name,
    config,
    setConfig,
    templateId,
    templates,
    selectTemplate,
    setThemeId,
    setAcademyContent,
    patchDraftMeta,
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
