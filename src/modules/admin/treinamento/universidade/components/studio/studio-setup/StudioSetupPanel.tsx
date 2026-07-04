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
 * Painel de configuração em modo iniciante · substitui o studio avançado tanto
 * na página inicial da Universidade quanto na página de cada academia. Na tela
 * unificada da academia reúne, num só accordion: Personalizar, Conteúdos e
 * Segmentação (config) + Template, Paleta e Ordenação de seções (aparência).
 * Na Universidade oferece só os 3 últimos. Só DS + tokens, sob
 * `data-theme="dark"` pra casar com o shell dark do Studio.
 */
export function StudioSetupPanel({ scope, config, onUpdate, academy, onPatchDraft }: StudioSetupPanelProps) {
  const isUniversity = scope === "university"
  const showAcademyConfig = !isUniversity && Boolean(academy) && Boolean(onPatchDraft)

  const templates = useMemo<StudioTemplate[]>(() => {
    if (isUniversity) return getUniversityTemplates()
    // Só templates de academia que definem a composição por seções (academyContent).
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
      setSelectedTemplateId(id)
      const tpl = templates.find((t) => t.id === id)
      if (tpl) applyTemplate(tpl)
    },
    [templates, applyTemplate],
  )

  const setLanding = (patch: Partial<NonNullable<PageConfig["landing"]>>) =>
    onUpdate({ ...config, landing: { ...(config.landing ?? {}), ...patch } })

  const setAcademy = (patch: Partial<NonNullable<PageConfig["academyContent"]>>) =>
    onUpdate({ ...config, academyContent: { ...(config.academyContent ?? {}), ...patch } })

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

      <CollapsibleSection title="Template" defaultOpen>
        <p className={styles.sectionHint}>Escolha um ponto de partida pronto.</p>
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

      <CollapsibleSection title="Paleta de cores">
        <p className={styles.sectionHint}>Aplica em toda a página.</p>
        <StudioThemePanel
          themeId={config.themeId ?? null}
          onThemeChange={(themeId) => onUpdate({ ...config, themeId })}
          lightPresets={light}
          darkPresets={dark}
        />
      </CollapsibleSection>

      <CollapsibleSection title="Ordenar seções" defaultOpen>
        <p className={styles.sectionHint}>Mostre, esconda ou reordene os blocos da página.</p>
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
    </aside>
  )
}
