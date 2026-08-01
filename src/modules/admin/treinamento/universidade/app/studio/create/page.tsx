import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { Sparkles } from "lucide-react"
import { UniversityCreateShell } from "@/components/studio/create-wizard/UniversityCreateShell"
import {
  CreateWizardPreview,
  type LocateSectionRequest,
} from "@/components/studio/create-wizard/CreateWizardPreview"
import { useCreateWizardState } from "@/components/studio/create-wizard/useCreateWizardState"
import { runUniversityBuild } from "@/components/studio/create-wizard/build-plan"
import { TemplateStep } from "@/components/studio/create-wizard/steps/TemplateStep"
import { PaletteStep } from "@/components/studio/create-wizard/steps/PaletteStep"
import { SectionsStep } from "@/components/studio/create-wizard/steps/SectionsStep"
import { BuildingStep } from "@/components/studio/create-wizard/steps/BuildingStep"
import { CREATE_STEPS } from "@/components/studio/create-wizard/create-steps"
import { UNIVERSITY_ID } from "@/lib/studio/studio-persistence"

/**
 * Wizard Criar Universidade · split-pane (rail de steps + preview da one-page).
 * O botão final abre o passo de construção (estilo generating do onboarding).
 */
export default function StudioCreatePage() {
  const router = useRouter()
  const wizard = useCreateWizardState()
  const [toast, setToast] = useState<string | null>(null)
  const [locateRequest, setLocateRequest] = useState<LocateSectionRequest | null>(null)
  const locateTokenRef = useRef(0)
  const buildAbortRef = useRef<AbortController | null>(null)

  const handleLocateSection = useCallback((sectionId: string) => {
    locateTokenRef.current += 1
    setLocateRequest({ sectionId, token: locateTokenRef.current })
  }, [])

  const handleCancel = useCallback(() => {
    buildAbortRef.current?.abort()
    router.push("/studio")
  }, [router])

  /* Auto-inicia a construção ao entrar no step building. */
  useEffect(() => {
    if (wizard.stepId !== "building") return
    if (wizard.buildStatus === "done") return

    const controller = new AbortController()
    buildAbortRef.current?.abort()
    buildAbortRef.current = controller
    wizard.beginBuild()

    void (async () => {
      for await (const event of runUniversityBuild(wizard.buildPlan, controller.signal)) {
        if (controller.signal.aborted) return
        if (event.type === "log") wizard.appendBuildLog(event.message)
        if (event.type === "section") wizard.appendBuiltSection(event.id)
        if (event.type === "done") wizard.completeBuild(event.durationMs)
      }
    })()

    return () => {
      controller.abort()
    }
    // Só reage à entrada no step · plan/status ficam estáveis no begin
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wizard.stepId])

  const handleContinue = useCallback(() => {
    if (wizard.stepId === "sections") {
      wizard.goNext() // → building
      return
    }
    if (wizard.stepId === "building") {
      if (wizard.buildStatus !== "done") return
      wizard.finish()
      setToast("Universidade pronta. Vamos criar a primeira academia.")
      setTimeout(() => {
        router.push("/studio/create-academy")
      }, 450)
      return
    }
    wizard.goNext()
  }, [wizard, router])

  const handleOpenUniversity = useCallback(() => {
    if (wizard.stepId === "building" && wizard.buildStatus === "done") {
      wizard.finish()
    }
    router.push(`/studio/academy/${UNIVERSITY_ID}`)
  }, [wizard, router])

  const handleBack = useCallback(() => {
    if (wizard.isFirst) {
      handleCancel()
      return
    }
    if (wizard.stepId === "building" && wizard.buildStatus === "running") return
    if (wizard.stepId === "building") {
      wizard.resetBuild()
    }
    wizard.goBack()
  }, [wizard, handleCancel])

  let stepBody: ReactNode = null
  switch (wizard.stepId) {
    case "template":
      stepBody = (
        <TemplateStep
          templates={wizard.templates}
          selectedId={wizard.templateId}
          onSelect={wizard.selectTemplate}
        />
      )
      break
    case "palette":
      stepBody = (
        <PaletteStep
          themeId={wizard.config.themeId}
          onThemeChange={wizard.setThemeId}
          logoUrl={wizard.config.landing?.customLogoUrl}
          onLogoChange={(url) => wizard.setLanding({ customLogoUrl: url })}
          customizer={wizard.config.landing?.customizer}
          onCustomizerChange={wizard.setCustomizer}
        />
      )
      break
    case "sections":
      stepBody = (
        <SectionsStep
          landing={wizard.config.landing}
          onVisibilityChange={(next) => wizard.setLanding({ sectionVisibility: next })}
          onSectionOrderChange={(next) => wizard.setLanding({ sectionOrder: next })}
          onLocateSection={handleLocateSection}
        />
      )
      break
    case "building":
      stepBody = (
        <BuildingStep
          plan={wizard.buildPlan}
          builtIds={wizard.builtIds}
          logs={wizard.buildLogs}
          status={wizard.buildStatus}
          durationMs={wizard.buildDurationMs}
        />
      )
      break
  }

  const revealSectionIds =
    wizard.stepId === "building" && wizard.buildStatus !== "done"
      ? wizard.builtIds
      : null

  return (
    <>
      <UniversityCreateShell
        stepId={wizard.stepId}
        steps={CREATE_STEPS}
        progress={wizard.progress}
        canContinue={wizard.canContinue}
        isFirst={wizard.isFirst}
        isLast={wizard.isLast}
        continueLabel={
          wizard.stepId === "building" && wizard.buildStatus === "done"
            ? "Criar primeira academia"
            : undefined
        }
        hideBack={wizard.stepId === "building" && wizard.buildStatus === "running"}
        loading={wizard.stepId === "building" && wizard.buildStatus === "running"}
        onContinue={handleContinue}
        onBack={handleBack}
        onCancel={handleCancel}
        secondaryAction={
          wizard.stepId === "building" && wizard.buildStatus === "done"
            ? { label: "Abrir universidade", onClick: handleOpenUniversity }
            : undefined
        }
        railAriaLabel="Configuração da universidade"
        canvasAriaLabel="Prévia da universidade"
        preview={
          <CreateWizardPreview
            config={wizard.config}
            onUpdate={wizard.setConfig}
            revealSectionIds={revealSectionIds}
            locateRequest={locateRequest}
          />
        }
      >
        {stepBody}
      </UniversityCreateShell>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium shadow-2xl shadow-emerald-600/30"
        >
          <Sparkles className="h-4 w-4" />
          {toast}
        </div>
      ) : null}
    </>
  )
}
