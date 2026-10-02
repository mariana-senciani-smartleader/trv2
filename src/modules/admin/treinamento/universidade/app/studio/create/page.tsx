import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { useRouter, useSearchParams } from "next/navigation"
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
import { CREATE_STEPS, UNIVERSITY_CREATE_INTRO, type CreateStepDefinition } from "@/components/studio/create-wizard/create-steps"
import { loadUniversity, saveVersion, UNIVERSITY_ID } from "@/lib/studio/studio-persistence"
import { safeAdminReturn } from '@/lib/studio/learning-analytics'

const RECONFIGURE_NOTICE =
  "Você está reconfigurando uma universidade existente. As alterações substituem a composição atual."

function stepsForMode(isReconfigure: boolean): CreateStepDefinition[] {
  if (!isReconfigure) return CREATE_STEPS
  return CREATE_STEPS.map((step) => {
    if (step.id === "template") {
      return {
        ...step,
        title: "Escolha um template",
        description:
          "Novo ponto de partida pra página que já existe. Você pode ajustar seções e identidade nos próximos passos.",
      }
    }
    if (step.id === "sections") {
      return {
        ...step,
        continueLabel: "Aplicar alterações",
      }
    }
    if (step.id === "building") {
      return {
        ...step,
        title: "Aplicando alterações",
        description:
          "Estamos atualizando a one-page. No fim você salva e publica.",
        continueLabel: "Salvar e publicar",
      }
    }
    return step
  })
}

/**
 * Wizard Criar / Reconfigurar Universidade · split-pane.
 * `?mode=reconfigure` · veio do hub editando univ existente.
 */
export default function StudioCreatePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isReconfigure = searchParams.get("mode") === "reconfigure"
  const [existingAtEntry] = useState(() => Boolean(loadUniversity()))
  const isTrial = searchParams.get('source') === 'discovery' && existingAtEntry
  const returnTo = safeAdminReturn(searchParams.get('returnTo')) ?? '/studio'
  const steps = useMemo(() => stepsForMode(isReconfigure), [isReconfigure])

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
    router.push(returnTo)
  }, [router, returnTo])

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
      if (isTrial) { router.push(returnTo); return }
      if (isReconfigure) {
        const published = wizard.finish({ publish: true })
        saveVersion(UNIVERSITY_ID, published.config, {
          changelog: "Reconfiguração via onboarding",
        })
        setToast("Alterações salvas e publicadas.")
        setTimeout(() => {
          router.push(`/studio/academy/${UNIVERSITY_ID}`)
        }, 450)
        return
      }
      wizard.finish()
      setToast("Universidade pronta. Vamos criar a primeira academia.")
      setTimeout(() => {
        router.push("/studio/create-academy")
      }, 450)
      return
    }
    wizard.goNext()
  }, [wizard, router, isReconfigure, isTrial, returnTo])

  const handleOpenUniversity = useCallback(() => {
    if (isTrial) {
      router.push(`/studio/academy/${UNIVERSITY_ID}?` + new URLSearchParams({ returnTo }))
      return
    }
    if (wizard.stepId === "building" && wizard.buildStatus === "done") {
      if (isReconfigure) {
        const published = wizard.finish({ publish: true })
        saveVersion(UNIVERSITY_ID, published.config, {
          changelog: "Reconfiguração via onboarding",
        })
      } else {
        wizard.finish()
      }
    }
    router.push(`/studio/academy/${UNIVERSITY_ID}`)
  }, [wizard, router, isReconfigure, isTrial, returnTo])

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
          tip={
            isTrial ? 'Esta prévia é uma demonstração. Sua universidade atual permanece intacta.' : isReconfigure
              ? "Salve e publique pra aplicar na página ao vivo, ou abra o editor pra revisar."
              : null
          }
        />
      )
      break
  }

  const revealSectionIds =
    wizard.stepId === "building" && wizard.buildStatus !== "done"
      ? wizard.builtIds
      : null

  const continueLabel =
    wizard.stepId === "building" && wizard.buildStatus === "done"
      ? isTrial ? 'Concluir teste' : isReconfigure
        ? "Salvar e publicar"
        : "Criar primeira academia"
      : wizard.stepId === "sections" && isReconfigure
        ? "Aplicar alterações"
        : undefined

  return (
    <>
      <UniversityCreateShell
        stepId={wizard.stepId}
        steps={steps}
        progress={wizard.progress}
        canContinue={wizard.canContinue}
        isFirst={wizard.isFirst}
        isLast={wizard.isLast}
        continueLabel={continueLabel}
        notice={isTrial ? 'Modo de teste: explore templates e personalize a prévia sem alterar sua universidade atual.' : isReconfigure ? RECONFIGURE_NOTICE : null}
        hideBack={wizard.stepId === "building" && wizard.buildStatus === "running"}
        loading={wizard.stepId === "building" && wizard.buildStatus === "running"}
        loadingLabel={isReconfigure ? "Aplicando…" : "Construindo…"}
        onContinue={handleContinue}
        onBack={handleBack}
        onCancel={handleCancel}
        secondaryAction={
          wizard.stepId === "building" && wizard.buildStatus === "done"
            ? {
                label: isTrial ? 'Abrir editor atual' : isReconfigure ? "Abrir editor" : "Abrir universidade",
                onClick: handleOpenUniversity,
              }
            : undefined
        }
        intro={isTrial || isReconfigure ? undefined : UNIVERSITY_CREATE_INTRO}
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
