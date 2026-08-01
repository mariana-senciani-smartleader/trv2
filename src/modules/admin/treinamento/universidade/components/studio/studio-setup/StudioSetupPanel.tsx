import { useCallback, useMemo, useState } from "react"
import { RadioGroup, StudioThemePanel, CollapsibleSection, type ThemePresetItem } from "@smartleader/ui"
import { LandingSectionsPanel } from "../canvas/landing-sections-panel"
import { AcademySectionsPanel } from "../canvas/academy-sections-panel"
import { AcademyPersonalizePanel } from "../academies/AcademyPersonalizePanel"
import { AcademyContentsPanel } from "../academies/AcademyContentsPanel"
import { AcademySegmentationPanel } from "../academies/AcademySegmentationPanel"
import {
  getUniversityTemplates,
  getAcademyTemplates,
  type StudioTemplate,
} from "@/lib/studio/studio-templates"
import { lightPresets, darkPresets } from "@/lib/theme-presets"
import type { AcademyDraft, PageConfig } from "@/lib/studio/studio-types"
import styles from "./StudioSetupPanel.module.css"

type SetupScope = "university" | "academy"

function toThemePresetItems(presets: typeof lightPresets): ThemePresetItem[] {
  return presets.map((t) => ({ id: t.id, name: t.name, mode: t.mode, dots: t.dots }))
}

export interface StudioSetupPanelProps {
  /** "university" = página inicial; "academy" = página de uma academia. */
  scope: SetupScope
  config: PageConfig
  onUpdate: (config: PageConfig) => void
  /** Rascunho da academia · habilita os collapses de config (Personalizar,
   *  Conteúdos, Segmentação) no topo. Só usado no escopo "academy". */
  academy?: AcademyDraft
  /** Patch de campos do rascunho (nome/status/audience/conteúdos). Recebe o
   *  mesmo formato que os painéis de detalhe emitem. Só usado no escopo
   *  "academy", junto com `academy`. */
  onPatchDraft?: (patch: Partial<AcademyDraft>) => void
}

/**
 * Painel de curadoria (pós-wizard).
 * Universidade: Seções → Identidade → Recomeçar de template (secundário, com confirm).
 * Academia: Personalizar/Conteúdos/Segmentação + mesma hierarquia de aparência.
 */
export function StudioSetupPanel({ scope, config, onUpdate, academy, onPatchDraft }: StudioSetupPanelProps) {
  const isUniversity = scope === "university"
  const showAcademyConfig = !isUniversity && Boolean(academy) && Boolean(onPatchDraft)

  const templates = useMemo<StudioTemplate[]>(() => {
    if (isUniversity) return getUniversityTemplates()
    return getAcademyTemplates().filter((t) => t.config.academyContent)
  }, [isUniversity])

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("")
  const light = useMemo(() => toThemePresetItems(lightPresets), [])
  const dark = useMemo(() => toThemePresetItems(darkPresets), [])

  const applyTemplate = useCallback(
    (tpl: StudioTemplate) => {
      const themeId = tpl.config.themeId ?? tpl.suggestedThemeId ?? config.themeId
      if (isUniversity) {
        onUpdate({
          ...config,
          themeId,
          landing: JSON.parse(JSON.stringify(tpl.config.landing ?? {})) as PageConfig["landing"],
        })
      } else {
        onUpdate({
          ...config,
          themeId,
          academyContent: JSON.parse(
            JSON.stringify(tpl.config.academyContent ?? config.academyContent ?? {}),
          ) as PageConfig["academyContent"],
        })
      }
    },
    [config, onUpdate, isUniversity],
  )

  const handleTemplateChange = useCallback(
    (id: string) => {
      const tpl = templates.find((t) => t.id === id)
      if (!tpl) return

      const ok = window.confirm(
        isUniversity
          ? `Recomeçar com “${tpl.name}”?\n\nIsso substitui a ordem das seções, textos e composição atuais da one-page. Logo e tema podem mudar. Esta ação não pode ser desfeita pelo atalho Desfazer se você salvar em seguida.`
          : `Aplicar o template “${tpl.name}”?\n\nIsso substitui a composição de seções desta academia.`,
      )
      if (!ok) return

      setSelectedTemplateId(id)
      applyTemplate(tpl)
    },
    [templates, applyTemplate, isUniversity],
  )

  const setLanding = (patch: Partial<NonNullable<PageConfig["landing"]>>) =>
    onUpdate({ ...config, landing: { ...(config.landing ?? {}), ...patch } })

  const setAcademy = (patch: Partial<NonNullable<PageConfig["academyContent"]>>) =>
    onUpdate({ ...config, academyContent: { ...(config.academyContent ?? {}), ...patch } })

  const appearanceSections = (
    <>
      <CollapsibleSection title="Seções da página" defaultOpen>
        <p className={styles.sectionHint}>
          Mostre, esconda ou reordene. O canvas à direita é a página ao vivo.
        </p>
        {isUniversity ? (
          <LandingSectionsPanel
            sectionVisibility={config.landing?.sectionVisibility}
            sectionOrder={config.landing?.sectionOrder}
            onVisibilityChange={(next) => setLanding({ sectionVisibility: next })}
            onSectionOrderChange={(next) => setLanding({ sectionOrder: next })}
            reorderOnly
          />
        ) : (
          <AcademySectionsPanel
            sectionVisibility={config.academyContent?.sectionVisibility}
            sectionOrder={config.academyContent?.sectionOrder}
            onVisibilityChange={(next) => setAcademy({ sectionVisibility: next })}
            onSectionOrderChange={(next) => setAcademy({ sectionOrder: next })}
          />
        )}
      </CollapsibleSection>

      <CollapsibleSection title="Identidade" defaultOpen={isUniversity}>
        <p className={styles.sectionHint}>
          Tema da página. Fonte e cantos ficam na barra flutuante do canvas.
        </p>
        <StudioThemePanel
          themeId={config.themeId ?? null}
          onThemeChange={(themeId) => onUpdate({ ...config, themeId })}
          lightPresets={light}
          darkPresets={dark}
        />
      </CollapsibleSection>

      <CollapsibleSection title="Recomeçar de um template">
        <p className={styles.sectionHint}>
          Substitui a composição atual. Use só se quiser um ponto de partida novo —
          não é o fluxo normal de edição.
        </p>
        <RadioGroup
          type="card"
          value={selectedTemplateId}
          onChange={handleTemplateChange}
          options={templates.map((t) => ({
            value: t.id,
            label: t.name,
            description: t.description,
          }))}
        />
      </CollapsibleSection>
    </>
  )

  return (
    <aside className={styles.panel} data-theme="dark" aria-label="Configuração">
      {showAcademyConfig && academy && onPatchDraft && (
        <>
          <CollapsibleSection title="Personalizar" defaultOpen>
            <AcademyPersonalizePanel academy={academy} onPatch={onPatchDraft} />
          </CollapsibleSection>

          <CollapsibleSection title="Conteúdos">
            <AcademyContentsPanel academy={academy} onPatch={onPatchDraft} />
          </CollapsibleSection>

          <CollapsibleSection title="Segmentação">
            <AcademySegmentationPanel academy={academy} onPatch={onPatchDraft} />
          </CollapsibleSection>
        </>
      )}

      {appearanceSections}
    </aside>
  )
}
