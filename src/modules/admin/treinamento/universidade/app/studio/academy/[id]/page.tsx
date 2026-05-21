
import { useEffect, useState, useCallback, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  Save,
  Upload,
  Check,
  Loader2,
  Undo2,
  Redo2,
  History,
  CircleDot,
} from "lucide-react"
import {
  loadAcademy,
  saveAcademy,
  saveVersion,
  loadVersions,
  restoreVersion,
  ensureUniversityExists,
  ensureAcademyFromCatalog,
  consumeUniversityMigrationFlag,
  UNIVERSITY_ID,
} from "@/lib/studio/studio-persistence"
import { generateBlockId, getBlockDefinition, BLOCK_CATALOG } from "@/lib/studio/block-registry"
import { createUndoState, pushState, undo, redo, canUndo, canRedo } from "@/lib/studio/studio-undo"
import type {
  AcademyDraft,
  AcademyStatus,
  AcademyVersion,
  BlockType,
  PageBlock,
  PageConfig,
  UndoState,
} from "@/lib/studio/studio-types"
import { StudioHeader } from "@/components/studio/studio-header"
import { BlockPanel } from "@/components/studio/canvas/block-panel"
import { CanvasArea } from "@/components/studio/canvas/canvas-area"
import { StudioRightPanel } from "@/components/studio/canvas/studio-right-panel"
import { UniversityCanvasEditor } from "@/components/studio/canvas/university-canvas-editor"
import { AcademyCanvasEditor } from "@/components/studio/canvas/academy-canvas-editor"
import { academies as catalogAcademies } from "@/lib/academy-data"
import { PublishModal } from "@/components/studio/publish/publish-modal"
import { VersionHistory } from "@/components/studio/publish/version-history"
import { CourseEditorDrawer } from "@/components/studio/drawers/course-editor-drawer"
import { TrailEditorDrawer } from "@/components/studio/drawers/trail-editor-drawer"
import {
  OnboardingChecklist,
  markOnboardingStep,
} from "@/components/studio/canvas/onboarding-checklist"
import { themePresets } from "@/lib/theme-presets"

const STATUS_CONFIG: Record<AcademyStatus, { label: string; className: string }> = {
  draft: { label: "Rascunho", className: "bg-gray-500/20 text-gray-300" },
  approval: { label: "Em aprovação", className: "bg-yellow-500/20 text-yellow-300" },
  approved: { label: "Aprovada", className: "bg-blue-500/20 text-blue-300" },
  published: { label: "Publicada", className: "bg-emerald-500/20 text-emerald-300" },
  archived: { label: "Arquivada", className: "bg-red-500/20 text-red-300" },
}

export default function AcademyCanvasPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const isUniversity = id === UNIVERSITY_ID
  const isCatalogAcademy =
    !isUniversity &&
    catalogAcademies.some((a) => a.slug === id || a.id === id)

  const [academy, setAcademy] = useState<AcademyDraft | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null)
  const [panelOpen, setPanelOpen] = useState(true)
  const [viewport, setViewport] = useState("desktop")
  const [undoState, setUndoState] = useState<UndoState | null>(null)
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "dirty" | "idle">("idle")
  const [editingName, setEditingName] = useState(false)
  const [nameValue, setNameValue] = useState("")
  const [publishToast, setPublishToast] = useState<{ message: string; cta?: { label: string; onClick: () => void } } | null>(null)
  const [showPublishModal, setShowPublishModal] = useState(false)
  const [showVersionHistory, setShowVersionHistory] = useState(false)
  const [versions, setVersions] = useState<AcademyVersion[]>([])
  const [lastPublishedConfig, setLastPublishedConfig] = useState<PageConfig | null>(null)
  const [advancedEditBlockId, setAdvancedEditBlockId] = useState<string | null>(null)

  const nameInputRef = useRef<HTMLInputElement>(null)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const publishToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    let loaded = loadAcademy(id)
    if (id === UNIVERSITY_ID) {
      loaded = ensureUniversityExists()
      if (consumeUniversityMigrationFlag()) {
        // Mostra toast informativo na próxima tick para não competir com o load.
        setTimeout(() => {
          if (publishToastTimerRef.current) clearTimeout(publishToastTimerRef.current)
          setPublishToast({
            message:
              "Sua universidade foi migrada para o novo modo de edição. As versões antigas continuam acessíveis no histórico.",
          })
          publishToastTimerRef.current = setTimeout(() => setPublishToast(null), 7000)
        }, 200)
      }
    } else if (!loaded) {
      // Quando o usuário navega para uma academia do catálogo público
      // (ex.: /studio/academy/lideranca) pela primeira vez, criamos o draft
      // automaticamente a partir dos dados do catálogo.
      loaded = ensureAcademyFromCatalog(id)
    }
    if (loaded) {
      setAcademy(loaded)
      setNameValue(loaded.name)
      setUndoState(createUndoState(loaded.config))
      const loadedVersions = loadVersions(id)
      setVersions(loadedVersions)
      const lastPublished = loadedVersions.length > 0
        ? loadedVersions[loadedVersions.length - 1].config
        : null
      setLastPublishedConfig(lastPublished)
    }
    setLoading(false)
  }, [id])

  const config = undoState?.present ?? academy?.config ?? { components: [] }

  const persistAcademy = useCallback(
    (updatedConfig: PageConfig, draft?: Partial<AcademyDraft>) => {
      if (!academy) return
      const updated: AcademyDraft = {
        ...academy,
        ...draft,
        config: updatedConfig,
        updatedAt: new Date().toISOString(),
      }
      setAcademy(updated)
      setSaveStatus("dirty")

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      saveTimerRef.current = setTimeout(() => {
        setSaveStatus("saving")
        saveAcademy(updated)
        setSaveStatus("saved")
        setTimeout(() => setSaveStatus("idle"), 2000)
      }, 1500)
    },
    [academy]
  )

  function updateConfig(newConfig: PageConfig) {
    if (!undoState) return
    const next = pushState(undoState, newConfig)
    setUndoState(next)
    persistAcademy(newConfig)
  }

  function handleUndo() {
    if (!undoState || !canUndo(undoState)) return
    const next = undo(undoState)
    setUndoState(next)
    persistAcademy(next.present)
  }

  function handleRedo() {
    if (!undoState || !canRedo(undoState)) return
    const next = redo(undoState)
    setUndoState(next)
    persistAcademy(next.present)
  }

  function handleAddBlock(type: BlockType, index?: number) {
    const def = getBlockDefinition(type)
    if (!def) return
    const newBlock: PageBlock = {
      id: generateBlockId(),
      type,
      props: { ...def.defaultProps },
    }
    const components = [...config.components]
    if (index !== undefined) {
      components.splice(index, 0, newBlock)
    } else {
      components.push(newBlock)
    }
    updateConfig({ ...config, components })
    setSelectedBlockId(newBlock.id)
  }

  function handleDropBlock(type: BlockType, index: number) {
    handleAddBlock(type, index)
  }

  function handleRemoveBlock(blockId: string) {
    const components = config.components.filter((b) => b.id !== blockId)
    updateConfig({ ...config, components })
    if (selectedBlockId === blockId) setSelectedBlockId(null)
  }

  function handleMoveBlock(blockId: string, direction: "up" | "down") {
    const components = [...config.components]
    const idx = components.findIndex((b) => b.id === blockId)
    if (idx < 0) return
    const targetIdx = direction === "up" ? idx - 1 : idx + 1
    if (targetIdx < 0 || targetIdx >= components.length) return
    ;[components[idx], components[targetIdx]] = [components[targetIdx], components[idx]]
    updateConfig({ ...config, components })
  }

  function handleReorderBlock(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return
    const components = [...config.components]
    if (fromIndex < 0 || fromIndex >= components.length) return
    const [moved] = components.splice(fromIndex, 1)
    const adjustedTo = fromIndex < toIndex ? toIndex - 1 : toIndex
    components.splice(Math.max(0, Math.min(adjustedTo, components.length)), 0, moved)
    updateConfig({ ...config, components })
  }

  function handleDuplicateBlock(blockId: string) {
    const idx = config.components.findIndex((b) => b.id === blockId)
    if (idx < 0) return
    const original = config.components[idx]
    const copy: PageBlock = {
      id: generateBlockId(),
      type: original.type,
      props: JSON.parse(JSON.stringify(original.props)),
    }
    const components = [...config.components]
    components.splice(idx + 1, 0, copy)
    updateConfig({ ...config, components })
    setSelectedBlockId(copy.id)
  }

  function handleUpdateBlock(blockId: string, props: Record<string, unknown>) {
    const components = config.components.map((b) =>
      b.id === blockId ? { ...b, props } : b
    )
    updateConfig({ ...config, components })
  }

  function handleAdvancedEdit(blockId: string) {
    const block = config.components.find((b) => b.id === blockId)
    if (!block) return
    if (block.type === "course-carousel" || block.type === "trail-grid") {
      setAdvancedEditBlockId(blockId)
    } else {
      setSelectedBlockId(blockId)
    }
  }

  function handleSave() {
    if (!academy) return
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    const updated = { ...academy, config, updatedAt: new Date().toISOString() }
    saveAcademy(updated)
    setAcademy(updated)
    setSaveStatus("saved")
    setTimeout(() => setSaveStatus("idle"), 2000)
  }

  function handlePublish(changelog?: string) {
    if (!academy) return
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    const updated: AcademyDraft = {
      ...academy,
      config,
      status: "published",
      publishedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    saveAcademy(updated)
    const newVersion = saveVersion(academy.id, config, { changelog })
    setVersions((prev) => [...prev, newVersion])
    setLastPublishedConfig(JSON.parse(JSON.stringify(config)))
    setAcademy(updated)
    setSaveStatus("saved")
    const isFirstTime = versions.length === 0
    showPublishedToast(isFirstTime, academy.id)
  }

  function showPublishedToast(isFirstPublish: boolean, academyId: string) {
    if (publishToastTimerRef.current) clearTimeout(publishToastTimerRef.current)
    const isUniversity = academyId === "studio-university"
    setPublishToast({
      message: isFirstPublish
        ? isUniversity
          ? "Universidade publicada! Convide pessoas para acessar."
          : "Academia publicada com sucesso!"
        : "Nova versão publicada com sucesso!",
      cta: isFirstPublish && isUniversity
        ? {
            label: "Convidar pessoas",
            onClick: () => router.push(`/studio?tab=pessoas&invite=1`),
          }
        : undefined,
    })
    publishToastTimerRef.current = setTimeout(() => setPublishToast(null), 6000)
  }

  function handleRestoreVersion(version: AcademyVersion) {
    if (!academy) return
    const restored = restoreVersion(academy.id, version.id)
    if (!restored) return
    setAcademy(restored)
    setUndoState(createUndoState(restored.config))
    setSaveStatus("saved")
    setShowVersionHistory(false)
    setSelectedBlockId(null)
    if (publishToastTimerRef.current) clearTimeout(publishToastTimerRef.current)
    setPublishToast({
      message: `Versão v${version.version} restaurada como rascunho. Publique para ativar.`,
    })
    publishToastTimerRef.current = setTimeout(() => setPublishToast(null), 5000)
  }

  function handleNameSubmit() {
    setEditingName(false)
    if (!academy || !nameValue.trim()) {
      setNameValue(academy?.name ?? "")
      return
    }
    const updated = { ...academy, name: nameValue.trim(), config, updatedAt: new Date().toISOString() }
    setAcademy(updated)
    saveAcademy(updated)
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isMeta = e.metaKey || e.ctrlKey

      if (isMeta && e.key === "z" && !e.shiftKey) {
        e.preventDefault()
        handleUndo()
      }
      if (isMeta && e.key === "z" && e.shiftKey) {
        e.preventDefault()
        handleRedo()
      }
      if (isMeta && e.key === "s") {
        e.preventDefault()
        handleSave()
      }
      if (isMeta && e.key === "d" && selectedBlockId) {
        e.preventDefault()
        handleDuplicateBlock(selectedBlockId)
      }
      if (e.key === "Delete" && selectedBlockId && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault()
        handleRemoveBlock(selectedBlockId)
      }
      if (e.key === "Backspace" && selectedBlockId && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) {
        e.preventDefault()
        handleRemoveBlock(selectedBlockId)
      }
      if (e.key === "Escape") {
        setSelectedBlockId(null)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  })

  useEffect(() => {
    if (editingName && nameInputRef.current) {
      nameInputRef.current.focus()
      nameInputRef.current.select()
    }
  }, [editingName])

  useEffect(() => {
    function onBeforeUnload(e: BeforeUnloadEvent) {
      if (saveStatus === "dirty" || saveStatus === "saving") {
        e.preventDefault()
        e.returnValue = ""
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [saveStatus])

  function countConfigDifferences(current: PageConfig, baseline: PageConfig | null): number {
    if (!baseline) return current.components.length
    const baselineMap = new Map(baseline.components.map((b) => [b.id, JSON.stringify(b.props)]))
    const currentMap = new Map(current.components.map((b) => [b.id, JSON.stringify(b.props)]))
    let count = 0
    for (const [id, props] of currentMap) {
      const prev = baselineMap.get(id)
      if (prev === undefined) count++
      else if (prev !== props) count++
    }
    for (const id of baselineMap.keys()) {
      if (!currentMap.has(id)) count++
    }
    if ((baseline.themeId ?? null) !== (current.themeId ?? null)) count++
    return count
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
      </div>
    )
  }

  if (!academy) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-lg text-gray-400">Universidade não encontrada</p>
        <Link
          href="/studio"
          className="text-sm text-violet-400 hover:text-violet-300 transition-colors underline underline-offset-4"
        >
          Voltar ao Studio
        </Link>
      </div>
    )
  }

  const selectedBlock = selectedBlockId
    ? config.components.find((b) => b.id === selectedBlockId) ?? null
    : null
  const status = STATUS_CONFIG[academy.status]
  const theme = config.themeId ? themePresets.find((t) => t.id === config.themeId) : null
  const themeStyle = theme?.vars as React.CSSProperties | undefined

  return (
    <div
      className={`flex flex-col h-screen overflow-hidden ${themeStyle ? "bg-background text-foreground" : "bg-[#0a0a0f] text-gray-100"}`}
      style={themeStyle}
    >
      <StudioHeader compact />
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden pt-12">
      {/* Editor toolbar */}
      <header className="h-[58px] shrink-0 border-b border-border bg-background/80 backdrop-blur-sm flex items-center justify-between px-4 md:px-5">
        <div className="flex items-center gap-2 md:gap-3 min-w-0">
          <Link
            href="/studio"
            className="p-1.5 md:p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="flex items-center gap-2.5">
            {editingName ? (
              <input
                ref={nameInputRef}
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                onBlur={handleNameSubmit}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleNameSubmit()
                  if (e.key === "Escape") {
                    setNameValue(academy.name)
                    setEditingName(false)
                  }
                }}
                className="text-sm font-semibold text-foreground bg-muted border border-border rounded-lg px-2.5 py-1 focus:outline-none focus:border-primary w-56"
              />
            ) : (
              <button
                onClick={() => setEditingName(true)}
                className="text-sm font-semibold text-foreground hover:text-primary transition-colors truncate max-w-[200px]"
                title="Clique para editar o nome"
              >
                {academy.name}
              </button>
            )}
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${status.className}`}>
              {status.label}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 flex-shrink-0">
          <button
            onClick={handleUndo}
            disabled={!undoState || !canUndo(undoState)}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Desfazer (Ctrl+Z)"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={!undoState || !canRedo(undoState)}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Refazer (Ctrl+Shift+Z)"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          <div className="w-px h-8 bg-border mx-1" />

          {/* Viewport toggles */}
          <div className="flex items-center gap-0.5 bg-muted rounded-lg p-0.5">
            <button
              onClick={() => setViewport("desktop")}
              className={`p-1.5 rounded-md transition-colors ${viewport === "desktop" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              title="Desktop"
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewport("tablet")}
              className={`p-1.5 rounded-md transition-colors ${viewport === "tablet" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              title="Tablet"
            >
              <Tablet className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewport("mobile")}
              className={`p-1.5 rounded-md transition-colors ${viewport === "mobile" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              title="Mobile"
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={() => setShowVersionHistory(true)}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Histórico de versões"
            aria-label="Histórico de versões"
          >
            <History className="h-4 w-4" />
          </button>

          <div className="w-px h-8 bg-border mx-1" />

          {/* Save indicator */}
          {saveStatus === "dirty" && (
            <span
              className="flex items-center gap-1.5 text-xs text-amber-500 mr-2"
              aria-live="polite"
              title="Alterações não salvas"
            >
              <CircleDot className="h-3 w-3" />
              <span className="hidden md:inline">Alterações não salvas</span>
              <span className="md:hidden">Não salvo</span>
            </span>
          )}
          {saveStatus === "saving" && (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground mr-2" aria-live="polite">
              <Loader2 className="h-3 w-3 animate-spin" />
              Salvando...
            </span>
          )}
          {saveStatus === "saved" && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-500 mr-2" aria-live="polite">
              <Check className="h-3 w-3" />
              Salvo
            </span>
          )}

          <button
            onClick={() => {
              markOnboardingStep("previewOpened")
              window.open(`/studio/preview/${id}`, "_blank", "noopener,noreferrer")
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>

          <button
            onClick={handleSave}
            disabled={saveStatus !== "dirty" && saveStatus !== "saving"}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground bg-muted hover:bg-muted/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Save className="h-3.5 w-3.5" />
            Salvar
          </button>

          <button
            onClick={() => setShowPublishModal(true)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-primary-foreground bg-primary hover:opacity-90 transition-all shadow-lg"
          >
            <Upload className="h-3.5 w-3.5" />
            Publicar
          </button>
        </div>
      </header>

      {/* Main content: left panel | canvas | right panel */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {isUniversity ? (
          <>
            <UniversityCanvasEditor
              config={config}
              onUpdate={updateConfig}
              viewport={viewport}
            />

            <StudioRightPanel
              config={config}
              selectedBlockId={null}
              selectedBlock={null}
              onSelectBlock={setSelectedBlockId}
              onRemoveBlock={handleRemoveBlock}
              onAddBlock={handleAddBlock}
              onUpdateBlock={handleUpdateBlock}
              themeId={config.themeId ?? null}
              onThemeChange={(themeId) => updateConfig({ ...config, themeId })}
              landingMode
              onLandingVisibilityChange={(next) =>
                updateConfig({
                  ...config,
                  landing: { ...(config.landing ?? {}), sectionVisibility: next },
                })
              }
              onLandingOrderChange={(next) =>
                updateConfig({
                  ...config,
                  landing: { ...(config.landing ?? {}), sectionOrder: next },
                })
              }
              onLandingFeatureFlagsChange={(next) =>
                updateConfig({
                  ...config,
                  landing: { ...(config.landing ?? {}), featureFlags: next },
                })
              }
              currentPageId={id}
            />
          </>
        ) : isCatalogAcademy ? (
          <>
            <AcademyCanvasEditor
              academyId={id}
              config={config}
              onUpdate={updateConfig}
              viewport={viewport}
            />

            <StudioRightPanel
              config={config}
              selectedBlockId={null}
              selectedBlock={null}
              onSelectBlock={setSelectedBlockId}
              onRemoveBlock={handleRemoveBlock}
              onAddBlock={handleAddBlock}
              onUpdateBlock={handleUpdateBlock}
              themeId={config.themeId ?? null}
              onThemeChange={(themeId) => updateConfig({ ...config, themeId })}
              academyMode
              onAcademyVisibilityChange={(next) =>
                updateConfig({
                  ...config,
                  academyContent: {
                    ...(config.academyContent ?? {}),
                    sectionVisibility: next,
                  },
                })
              }
              onAcademyOrderChange={(next) =>
                updateConfig({
                  ...config,
                  academyContent: {
                    ...(config.academyContent ?? {}),
                    sectionOrder: next,
                  },
                })
              }
              currentPageId={id}
            />
          </>
        ) : (
          <>
            <BlockPanel
              collapsed={!panelOpen}
              onToggle={() => setPanelOpen(!panelOpen)}
              onAddBlock={handleAddBlock}
            />

            <CanvasArea
              config={config}
              selectedBlockId={selectedBlockId}
              onSelectBlock={setSelectedBlockId}
              onAddBlock={handleAddBlock}
              onRemoveBlock={handleRemoveBlock}
              onMoveBlock={handleMoveBlock}
              onDuplicateBlock={handleDuplicateBlock}
              onDropBlock={handleDropBlock}
              onUpdateBlock={handleUpdateBlock}
              onReorderBlock={handleReorderBlock}
              onEditAdvanced={handleAdvancedEdit}
              viewport={viewport}
            />

            <StudioRightPanel
              config={config}
              selectedBlockId={selectedBlockId}
              selectedBlock={selectedBlock ?? null}
              onSelectBlock={setSelectedBlockId}
              onRemoveBlock={handleRemoveBlock}
              onAddBlock={handleAddBlock}
              onUpdateBlock={handleUpdateBlock}
              themeId={config.themeId ?? null}
              onThemeChange={(themeId) => updateConfig({ ...config, themeId })}
              currentPageId={id}
            />
          </>
        )}
      </div>

      {/* Publish toast */}
      {publishToast && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium shadow-2xl shadow-emerald-600/30 animate-in slide-in-from-bottom-4 max-w-md"
          role="status"
          aria-live="polite"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span className="flex-1">{publishToast.message}</span>
          {publishToast.cta && (
            <button
              onClick={publishToast.cta.onClick}
              className="shrink-0 px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-semibold transition-colors"
            >
              {publishToast.cta.label}
            </button>
          )}
        </div>
      )}

      <OnboardingChecklist
        hasTheme={Boolean(config.themeId)}
        hasBlocks={config.components.length > 0}
        hasPublished={versions.length > 0}
      />

      <CourseEditorDrawer
        open={
          advancedEditBlockId !== null &&
          config.components.find((b) => b.id === advancedEditBlockId)?.type === "course-carousel"
        }
        onClose={() => setAdvancedEditBlockId(null)}
        block={config.components.find((b) => b.id === advancedEditBlockId) ?? null}
        onSave={(props) => {
          if (advancedEditBlockId) handleUpdateBlock(advancedEditBlockId, props)
        }}
      />

      <TrailEditorDrawer
        open={
          advancedEditBlockId !== null &&
          config.components.find((b) => b.id === advancedEditBlockId)?.type === "trail-grid"
        }
        onClose={() => setAdvancedEditBlockId(null)}
        block={config.components.find((b) => b.id === advancedEditBlockId) ?? null}
        onSave={(props) => {
          if (advancedEditBlockId) handleUpdateBlock(advancedEditBlockId, props)
        }}
      />

      <PublishModal
        open={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        onPublish={(changelog) => handlePublish(changelog)}
        academyName={academy.name}
        componentCount={config.components.length}
        nextVersionNumber={versions.length + 1}
        isFirstPublish={versions.length === 0}
        changedSinceLastPublish={countConfigDifferences(config, lastPublishedConfig)}
      />

      <VersionHistory
        open={showVersionHistory}
        onClose={() => setShowVersionHistory(false)}
        versions={versions}
        activeVersionId={versions.length > 0 ? versions[versions.length - 1].id : null}
        onRestore={handleRestoreVersion}
      />
      </div>
    </div>
  )
}
