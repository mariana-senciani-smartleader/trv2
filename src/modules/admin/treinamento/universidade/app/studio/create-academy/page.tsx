import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { Sparkles } from "lucide-react"
import { UniversityCreateShell } from "@/components/studio/create-wizard/UniversityCreateShell"
import { TemplateStep } from "@/components/studio/create-wizard/steps/TemplateStep"
import { BuildingStep } from "@/components/studio/create-wizard/steps/BuildingStep"
import type { LocateSectionRequest } from "@/components/studio/create-wizard/CreateWizardPreview"
import { AcademyContentsStep } from "@/components/studio/academy-create-wizard/steps/AcademyContentsStep"
import { AcademySegmentationStep } from "@/components/studio/academy-create-wizard/steps/AcademySegmentationStep"
import { ACADEMY_CREATE_STEPS } from "@/components/studio/academy-create-wizard/academy-create-steps"
import { useAcademyCreateWizardState } from "@/components/studio/academy-create-wizard/useAcademyCreateWizardState"
import { runAcademyBuild } from "@/components/studio/academy-create-wizard/academy-build-plan"
import { AcademyCreatePreview } from "@/components/studio/academy-create-wizard/AcademyCreatePreview"
import { AcademySectionsStep } from "@/components/studio/academy-create-wizard/steps/AcademySectionsStep"
import { AcademyIdentityStep } from "@/components/studio/academy-create-wizard/steps/AcademyIdentityStep"

/**
 * Wizard Criar Academia · mesmo shell do wizard da universidade, com foco em
 * personalizar, conteúdos, segmentação e composição da página da academia.
 */
export default function StudioCreateAcademyPage() {
  const router = useRouter()
  const wizard = useAcademyCreateWizardState()
  const [toast, setToast] = useState<string | null>(null)
  const [locateRequest, setLocateRequest] = useState<LocateSectionRequest | null>(null)
  const [templateHighlight, setTemplateHighlight] = useState<{
    ids: string[]
    token: number
  } | null>(null)
  const locateTokenRef = useRef(0)
  const highlightTokenRef = useRef(0)
  const buildAbortRef = useRef<AbortController | null>(null)

  const handleLocateSection = useCallback((sectionId: string) => {
    locateTokenRef.current += 1
    setLocateRequest({ sectionId, token: locateTokenRef.current })
  }, [])

  const handleSelectTemplate = useCallback(
    (id: string) => {
      wizard.selectTemplate(id)
      if (id === "tpl-acad-completa") {
        highlightTokenRef.current += 1
        const token = highlightTokenRef.current
        // Extras vs essencial · highlight na prévia pra deixar o impacto óbvio.
        setTemplateHighlight({
          ids: ["trilhas-featured", "trilhas-grid", "continue-watching"],
          token,
        })
        window.setTimeout(() => {
          if (highlightTokenRef.current === token) setTemplateHighlight(null)
        }, 3200)
      } else {
        highlightTokenRef.current += 1
        setTemplateHighlight(null)
      }
    },
    [wizard],
  )

  const handleCancel = useCallback(() => {
    buildAbortRef.current?.abort()
    router.push("/studio?tab=academias")
  }, [router])

  useEffect(() => {
    if (wizard.stepId !== "building") return
    if (wizard.buildStatus === "done") return

    const controller = new AbortController()
    buildAbortRef.current?.abort()
    buildAbortRef.current = controller
    wizard.beginBuild()

    void (async () => {
      for await (const event of runAcademyBuild(wizard.buildPlan, controller.signal)) {
        if (controller.signal.aborted) return
        if (event.type === "log") wizard.appendBuildLog(event.message)
        if (event.type === "section") wizard.appendBuiltSection(event.id)
        if (event.type === "done") wizard.completeBuild(event.durationMs)
      }
    })()

    return () => {
      controller.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wizard.stepId])

  const handleContinue = useCallback(() => {
    if (wizard.stepId === "segmentation") {
      wizard.goNext()
      return
    }
    if (wizard.stepId === "building") {
      if (wizard.buildStatus !== "done") return
      const draft = wizard.finish()
      setToast(
        "Academia criada. No editor, organize as categorias dos conteúdos atrelados.",
      )
      setTimeout(() => {
        router.push(`/studio/academy/${draft.id}`)
      }, 450)
      return
    }
    wizard.goNext()
  }, [wizard, router])

  const handleBack = useCallback(() => {
    if (wizard.isFirst) {
      handleCancel()
      return
    }
    if (wizard.stepId === "building" && wizard.buildStatus === "running") return
    if (wizard.stepId === "building") wizard.resetBuild()
    wizard.goBack()
  }, [wizard, handleCancel])

  let stepBody: ReactNode = null
  switch (wizard.stepId) {
    case "template":
      stepBody = (
        <TemplateStep
          templates={wizard.templates}
          selectedId={wizard.templateId}
          onSelect={handleSelectTemplate}
        />
      )
      break
    case "identity":
      stepBody = (
        <AcademyIdentityStep
          name={wizard.draftView.name}
          description={wizard.draftView.description ?? ""}
          status={wizard.draftView.status}
          thumbnail={wizard.draftView.thumbnail ?? ""}
          themeId={wizard.config.themeId}
          showTopBadge={wizard.config.academyContent?.hero?.showTopBadge !== false}
          topBadgeText={wizard.config.academyContent?.hero?.topBadgeText ?? "TOP 10"}
          onNameChange={(name) => wizard.patchDraftMeta({ name })}
          onDescriptionChange={(description) => wizard.patchDraftMeta({ description })}
          onStatusChange={(status) => wizard.patchDraftMeta({ status })}
          onThumbnailChange={(thumbnail) => wizard.patchDraftMeta({ thumbnail })}
          onThemeChange={wizard.setThemeId}
          onShowTopBadgeChange={(showTopBadge) =>
            wizard.setAcademyContent({
              hero: {
                ...wizard.config.academyContent?.hero,
                showTopBadge,
              },
            })
          }
          onTopBadgeTextChange={(topBadgeText) =>
            wizard.setAcademyContent({
              hero: {
                ...wizard.config.academyContent?.hero,
                topBadgeText,
              },
            })
          }
        />
      )
      break
    case "contents":
      stepBody = (
        <AcademyContentsStep
          academy={wizard.draftView}
          onPatch={wizard.patchDraftMeta}
        />
      )
      break
    case "sections":
      stepBody = (
        <AcademySectionsStep
          academyContent={wizard.config.academyContent}
          attachedContentIds={(wizard.config.academyContents ?? []).map(
            (link) => link.contentId,
          )}
          onVisibilityChange={(next) => wizard.setAcademyContent({ sectionVisibility: next })}
          onSectionOrderChange={(next) => wizard.setAcademyContent({ sectionOrder: next })}
          onTextOverridesChange={(next) => wizard.setAcademyContent({ textOverrides: next })}
          onCategoryRowOrderChange={(next) =>
            wizard.setAcademyContent({ categoryRowOrder: next })
          }
          onCategoryRowVisibilityChange={(next) =>
            wizard.setAcademyContent({ categoryRowVisibility: next })
          }
          onLocateSection={handleLocateSection}
        />
      )
      break
    case "segmentation":
      stepBody = (
        <AcademySegmentationStep
          academy={wizard.draftView}
          onPatch={wizard.patchDraftMeta}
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
          tip="Construímos a academia com os conteúdos atrelados. No editor, organize as categorias (Explore por categoria) e refine títulos, ordem e visibilidade."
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
        steps={ACADEMY_CREATE_STEPS}
        progress={wizard.progress}
        canContinue={wizard.canContinue}
        isFirst={wizard.isFirst}
        isLast={wizard.isLast}
        hideBack={wizard.stepId === "building" && wizard.buildStatus === "running"}
        loading={wizard.stepId === "building" && wizard.buildStatus === "running"}
        onContinue={handleContinue}
        onBack={handleBack}
        onCancel={handleCancel}
        railAriaLabel="Configuração da academia"
        canvasAriaLabel="Prévia da academia"
        preview={
          <AcademyCreatePreview
            academyId={wizard.draftId}
            name={wizard.draftView.name}
            description={wizard.draftView.description}
            thumbnail={wizard.draftView.thumbnail}
            config={wizard.config}
            onUpdate={wizard.setConfig}
            revealSectionIds={revealSectionIds}
            locateRequest={locateRequest}
            highlightSectionIds={templateHighlight?.ids ?? null}
            highlightToken={templateHighlight?.token ?? 0}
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
