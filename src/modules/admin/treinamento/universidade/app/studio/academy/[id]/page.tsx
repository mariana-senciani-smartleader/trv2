
import { useEffect, useState, useCallback, useRef, startTransition } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { safeAdminReturn } from '@/lib/studio/learning-analytics'
import Link from "next/link"
import { StudioEditorToolbar } from "../../../../../../../../vendor/studio-editor-toolbar"
import "../../../../../../../../vendor/studio-editor-toolbar/style.css"
import { Check, Loader2 } from "lucide-react"
import {
  loadAcademy,
  saveAcademy,
  publishAcademy,
  loadVersions,
  restoreVersion,
  ensureUniversityExists,
  ensureAcademyFromCatalog,
  consumeUniversityMigrationFlag,
  UNIVERSITY_ID,
} from "@/lib/studio/studio-persistence"
import { generateBlockId, getBlockDefinition } from "@/lib/studio/block-registry"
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
import { BlockPanel } from "@/components/studio/canvas/block-panel"
import { CanvasArea } from "@/components/studio/canvas/canvas-area"
import { StudioRightPanel } from "@/components/studio/canvas/studio-right-panel"
import { UniversityCanvasEditor } from "@/components/studio/canvas/university-canvas-editor"
import { AcademyCanvasEditor } from "@/components/studio/canvas/academy-canvas-editor"
import { StudioSetupPanel } from "@/components/studio/studio-setup/StudioSetupPanel"
import type { LocateSectionRequest } from "@/components/studio/create-wizard/CreateWizardPreview"
import { PublishModal } from "@/components/studio/publish/publish-modal"
import { VersionHistory } from "@/components/studio/publish/version-history"
import { CourseEditorDrawer } from "@/components/studio/drawers/course-editor-drawer"
import { TrailEditorDrawer } from "@/components/studio/drawers/trail-editor-drawer"
import { countPublishChanges } from "@/lib/studio/publish-changelog"
import { hasUnpublishedChanges } from '@/lib/studio/publish-review'
import feedbackStyles from './page.module.css'

const STATUS_CONFIG: Record<AcademyStatus, { label: string; className: string }> = {
  draft: { label: "Rascunho", className: "bg-gray-500/20 text-gray-300" },
  approval: { label: "Em aprovação", className: "bg-yellow-500/20 text-yellow-300" },
  approved: { label: "Aprovada", className: "bg-blue-500/20 text-blue-300" },
  published: { label: "Publicada", className: "bg-emerald-500/20 text-emerald-300" },
  archived: { label: "Arquivada", className: "bg-red-500/20 text-red-300" },
}

type EditorSnapshot = {
  config: PageConfig
  identity: Pick<AcademyDraft, 'name' | 'description' | 'thumbnail' | 'audience'>
}

function editorSnapshot(draft: AcademyDraft): EditorSnapshot {
  return { config: draft.config, identity: { name: draft.name, description: draft.description, thumbnail: draft.thumbnail, audience: draft.audience } }
}

export default function AcademyCanvasPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [zoomControlsTarget, setZoomControlsTarget] = useState<HTMLDivElement | null>(null)
  const id = params.id as string

  /**
   * Destino do botão voltar. `?from=<pageId>` é setado por quem abriu esta
   * academia (canvas da universidade, "Editar" das academias vinculadas,
   * Páginas), então a volta recai na página de origem em vez do hub. Sem
   * `from` válido, cai no hub como antes.
   */
  const backTarget = (() => {
    const adminReturn = safeAdminReturn(searchParams.get("returnTo"))
    if (adminReturn) return adminReturn
    if (searchParams.get("returnTo") === "academias") return "/studio?tab=academias"
    const from = searchParams.get("from")
    if (!from || from === id) return "/studio"
    if (!/^[\w-]+$/.test(from)) return "/studio"
    return `/studio/academy/${from}`
  })()
  const isUniversity = id === UNIVERSITY_ID
  /* Toda página que não é a Universidade é editada como academia (modo iniciante),
     seja do catálogo ou criada pelo admin. O branch genérico de blocos abaixo fica
     inalcançável (retirado). */
  const isAcademyPage = !isUniversity

  const [academy, setAcademy] = useState<AcademyDraft | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null)
  const [panelOpen, setPanelOpen] = useState(true)
  const [viewport, setViewport] = useState("desktop")
  const [undoState, setUndoState] = useState<UndoState<EditorSnapshot> | null>(null)
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "dirty" | "idle">("idle")
  const [saveError, setSaveError] = useState(false)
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
  const locateTokenRef = useRef(0)
  const [locateRequest, setLocateRequest] = useState<LocateSectionRequest | null>(null)
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null)

  const handleLocateSection = useCallback((sectionId: string) => {
    locateTokenRef.current += 1
    const next = { sectionId, token: locateTokenRef.current }
    startTransition(() => {
      setLocateRequest(next)
    })
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- troca de página (universidade/academia) zera o bloco em edição exclusiva
    setSelectedSectionId(null)
  }, [id])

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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado a partir de persistência externa (loadAcademy/ensureAcademyFromCatalog) no mount/troca de id; não é derivável em render
      setAcademy(loaded)
      setNameValue(loaded.name)
      setUndoState(createUndoState(editorSnapshot(loaded)))
      const loadedVersions = loadVersions(id)
      setVersions(loadedVersions)
      const lastPublished = loadedVersions.length > 0
        ? loadedVersions[loadedVersions.length - 1].config
        : null
      setLastPublishedConfig(lastPublished)
    }
    setLoading(false)
  }, [id])

  const config = undoState?.present.config ?? academy?.config ?? { components: [] }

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
      setSaveError(false)

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      saveTimerRef.current = setTimeout(() => {
        setSaveStatus("saving")
        try {
          saveAcademy(updated)
          setSaveStatus("saved")
          setSaveError(false)
          setTimeout(() => setSaveStatus((current) => current === 'saved' ? 'idle' : current), 2000)
        } catch {
          setSaveStatus('dirty')
          setSaveError(true)
        }
      }, 1500)
    },
    [academy]
  )

  const updateConfig = useCallback((newConfig: PageConfig) => {
    setUndoState((prev) => (prev ? pushState(prev, { ...prev.present, config: newConfig }) : prev))
    persistAcademy(newConfig)
  }, [persistAcademy])

  /* Adaptador pros painéis de config da academia (Personalizar/Conteúdos/
     Segmentação) embutidos no StudioSetupPanel. Casa com a assinatura
     `onPatch(Partial<AcademyDraft>)` que eles emitem, roteando alterações de
     `config` (conteúdos atrelados) pelo undo/preview e metadados
     (nome/status/audience/thumbnail) pelo persist debounced. */
  function handlePatchDraft(patch: Partial<AcademyDraft>) {
    if (!academy) return
    const updated = { ...academy, config, ...patch }
    setUndoState((previous) => previous ? pushState(previous, editorSnapshot(updated)) : previous)
    persistAcademy(updated.config, patch)
  }

  function handleUndo() {
    if (!undoState || !canUndo(undoState)) return
    const next = undo(undoState)
    setUndoState(next)
    persistAcademy(next.present.config, { name: next.present.identity.name, description: next.present.identity.description, thumbnail: next.present.identity.thumbnail, audience: next.present.identity.audience })
  }

  function handleRedo() {
    if (!undoState || !canRedo(undoState)) return
    const next = redo(undoState)
    setUndoState(next)
    persistAcademy(next.present.config, { name: next.present.identity.name, description: next.present.identity.description, thumbnail: next.present.identity.thumbnail, audience: next.present.identity.audience })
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
    if (!academy) return false
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    const updated = { ...academy, config, updatedAt: new Date().toISOString() }
    try { saveAcademy(updated) } catch {
      setSaveStatus('dirty')
      setSaveError(true)
      return false
    }
    setAcademy(updated)
    setSaveStatus("saved")
    setSaveError(false)
    setTimeout(() => setSaveStatus((current) => current === 'saved' ? 'idle' : current), 2000)
    return true
  }

  function handlePublish(changelog?: string) {
    if (!academy) return false
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    const updated: AcademyDraft = {
      ...academy,
      config,
      status: "published",
      publishedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    let newVersion: AcademyVersion
    try {
      newVersion = publishAcademy(updated, changelog)
    } catch (error) {
      setSaveStatus("dirty")
      setSaveError(true)
      setPublishToast({ message: error instanceof Error ? error.message : "Não foi possível publicar. O rascunho foi preservado." })
      return false
    }
    setVersions((prev) => [...prev, newVersion])
    setLastPublishedConfig(JSON.parse(JSON.stringify(config)))
    setAcademy({ ...updated, versions: [...versions, newVersion] })
    setSaveStatus("saved")
    const isFirstTime = versions.length === 0
    showPublishedToast(isFirstTime, academy.id)
    return true
  }

  function showPublishedToast(isFirstPublish: boolean, academyId: string) {
    if (publishToastTimerRef.current) clearTimeout(publishToastTimerRef.current)
    const isUniversity = academyId === "studio-university"
    setPublishToast({
      message: isFirstPublish
        ? isUniversity
          ? "Versão da universidade publicada no protótipo local."
          : "Versão local da academia criada."
        : "Nova versão local salva com sucesso.",
      cta: isFirstPublish && isUniversity
        ? {
            label: "Configurar acesso",
            onClick: () => router.push("/studio/access"),
          }
        : undefined,
    })
    publishToastTimerRef.current = setTimeout(() => setPublishToast(null), 6000)
  }

  function handleRestoreVersion(version: AcademyVersion) {
    if (!academy) return
    let restored: AcademyDraft | null
    try {
      restored = restoreVersion(academy.id, version.id)
    } catch {
      setSaveStatus("dirty")
      setPublishToast({ message: "Não foi possível restaurar a versão. O rascunho atual foi preservado." })
      return
    }
    if (!restored) return
    setAcademy(restored)
    setUndoState(createUndoState(editorSnapshot(restored)))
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
    handlePatchDraft({ name: nameValue.trim() })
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
    return countPublishChanges(current, baseline)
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
        <p className="text-lg text-gray-400">Página não encontrada</p>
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
  const unpublishedChanges = hasUnpublishedChanges(academy, versions.at(-1), config)

  return (
    <div
      className="flex flex-col flex-1 min-h-0 overflow-hidden bg-[#0a0a0f] text-gray-100"
      /* Chrome do studio (toolbar + rails) fica no dark fixo.
         Tema da página só entra no canvas (University/AcademyCanvasEditor). */
    >
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <StudioEditorToolbar
        previewControls={<div ref={setZoomControlsTarget} />}
        name={academy.name}
        editingName={editingName}
        nameValue={nameValue}
        statusLabel={unpublishedChanges ? 'Alterações não publicadas' : status.label}
        statusClassName={unpublishedChanges ? STATUS_CONFIG.draft.className : status.className}
        onNameChange={setNameValue}
        onNameSubmit={handleNameSubmit}
        onNameEditStart={() => { setNameValue(academy.name); setEditingName(true) }}
        onNameEditCancel={() => {
          setNameValue(academy.name)
          setEditingName(false)
        }}
        canUndo={Boolean(undoState && canUndo(undoState))}
        canRedo={Boolean(undoState && canRedo(undoState))}
        onUndo={handleUndo}
        onRedo={handleRedo}
        viewport={viewport as "desktop" | "tablet" | "mobile"}
        onViewportChange={setViewport}
        onHistory={() => setShowVersionHistory(true)}
        saveStatus={saveStatus}
        onPreview={() => {
          if (!handleSave()) return
          window.open(`/studio/preview/${id}`, "_blank", "noopener,noreferrer")
        }}
        onSave={handleSave}
        onPublish={() => setShowPublishModal(true)}
        showBack
        onBack={() => { if (handleSave()) router.push(backTarget) }}
      />

      {/* Main content: left panel | canvas | right panel */}
      {saveError && <div role="alert" className={feedbackStyles.saveError}>
        <span>Não foi possível salvar neste navegador. Reduza o tamanho das imagens ou tente novamente. Suas alterações continuam abertas no editor.</span>
        <button type="button" onClick={handleSave}>Tentar salvar</button>
      </div>}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {isUniversity ? (
          <>
            {/* Navegação à esquerda, canvas ao centro e inspetor contextual à direita. */}
            <StudioSetupPanel
              beforeNavigate={handleSave}
              scope="university"
              config={config}
              onUpdate={updateConfig}
              currentPageId={id}
              onLocateSection={handleLocateSection}
              selectedSectionId={selectedSectionId}
              onSelectedSectionIdChange={setSelectedSectionId}
            >
            <UniversityCanvasEditor
              zoomControlsTarget={zoomControlsTarget}
              config={config}
              onUpdate={updateConfig}
              viewport={viewport}
              locateRequest={locateRequest}
              selectedSectionId={selectedSectionId}
              onEditSection={setSelectedSectionId}
              onLocateSection={handleLocateSection}
            />
            </StudioSetupPanel>
          </>
        ) : isAcademyPage ? (
          <>
            {/* A academia usa o mesmo layout dividido da universidade. */}
            <StudioSetupPanel
              beforeNavigate={handleSave}
              scope="academy"
              config={config}
              onUpdate={updateConfig}
              academy={academy}
              onPatchDraft={handlePatchDraft}
              currentPageId={id}
              onLocateSection={handleLocateSection}
              selectedSectionId={selectedSectionId}
              onSelectedSectionIdChange={setSelectedSectionId}
            >
            <AcademyCanvasEditor
              zoomControlsTarget={zoomControlsTarget}
              academyId={id}
              config={config}
              onUpdate={updateConfig}
              viewport={viewport}
              fallbackName={academy.name}
              fallbackThumbnail={academy.thumbnail}
              fallbackDescription={academy.description}
              locateRequest={locateRequest}
              selectedSectionId={selectedSectionId}
              onEditSection={setSelectedSectionId}
              onLocateSection={handleLocateSection}
            />
            </StudioSetupPanel>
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
        pageId={academy.id}
        audience={academy.audience}
        onViewPublished={() => router.push(`/studio/preview/${academy.id}?view=published`)}
        componentCount={config.components.length}
        nextVersionNumber={versions.length + 1}
        isFirstPublish={versions.length === 0}
        currentConfig={config}
        lastPublishedConfig={lastPublishedConfig}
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
