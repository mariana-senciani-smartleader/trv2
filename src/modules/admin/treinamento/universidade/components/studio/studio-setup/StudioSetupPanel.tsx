import type { ReactNode } from "react"
import { useState } from "react"
import { LandingSectionsPanel } from "../canvas/landing-sections-panel"
import { AcademySectionsPanel } from "../canvas/academy-sections-panel"
import { PagesPanel } from "../canvas/pages-panel"
import { AcademyPersonalizePanel } from "../academies/AcademyPersonalizePanel"
import { AcademyContentsPanel } from "../academies/AcademyContentsPanel"
import { AcademySegmentationPanel } from "../academies/AcademySegmentationPanel"
import { UniversityIdentityPanel } from "./UniversityIdentityPanel"
import { StudioThemePicker } from "./StudioThemePicker"
import type { AcademyDraft, PageConfig } from "@/lib/studio/studio-types"
import styles from "./StudioSetupPanel.module.css"

type SetupScope = "university" | "academy"
type SetupTab = "design" | "paginas"

function SetupSection({
  title,
  hint,
  children,
}: {
  title: string
  hint?: string
  children: ReactNode
}) {
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      {hint ? <p className={styles.sectionHint}>{hint}</p> : null}
      <div className={styles.sectionBody}>{children}</div>
    </section>
  )
}

export interface StudioSetupPanelProps {
  /** "university" = página inicial; "academy" = página de uma academia. */
  scope: SetupScope
  config: PageConfig
  onUpdate: (config: PageConfig) => void
  /** Rascunho da academia · habilita Dados / Conteúdos / Segmentação.
   *  Só usado no escopo "academy". */
  academy?: AcademyDraft
  /** Patch de campos do rascunho (nome/status/audience/conteúdos). Recebe o
   *  mesmo formato que os painéis de detalhe emitem. Só usado no escopo
   *  "academy", junto com `academy`. */
  onPatchDraft?: (patch: Partial<AcademyDraft>) => void
  /** ID da página em edição · alimenta a aba Páginas. */
  currentPageId?: string
  /** Clique numa seção da lista · rola a prévia até o componente. */
  onLocateSection?: (sectionId: string) => void
}

/**
 * Painel de curadoria (pós-wizard) · abas Design | Páginas.
 * Seções flat (sem collapse) · Identidade / Componentes / Funcionalidades.
 */
export function StudioSetupPanel({
  scope,
  config,
  onUpdate,
  academy,
  onPatchDraft,
  currentPageId,
  onLocateSection,
}: StudioSetupPanelProps) {
  const isUniversity = scope === "university"
  const showAcademyConfig = !isUniversity && Boolean(academy) && Boolean(onPatchDraft)
  const [activeTab, setActiveTab] = useState<SetupTab>("design")

  const setLanding = (patch: Partial<NonNullable<PageConfig["landing"]>>) =>
    onUpdate({ ...config, landing: { ...(config.landing ?? {}), ...patch } })

  const setAcademy = (patch: Partial<NonNullable<PageConfig["academyContent"]>>) =>
    onUpdate({ ...config, academyContent: { ...(config.academyContent ?? {}), ...patch } })

  const recommendationsEnabled = config.landing?.featureFlags?.recommendations !== false

  const universityDesign = (
    <div className={styles.stack}>
      <SetupSection title="Identidade">
        <UniversityIdentityPanel config={config} onUpdate={onUpdate} />
      </SetupSection>

      <div className={styles.sectionFlush}>
        <LandingSectionsPanel
          sectionVisibility={config.landing?.sectionVisibility}
          sectionOrder={config.landing?.sectionOrder}
          categoryNames={config.landing?.categoryNames}
          onVisibilityChange={(next) => setLanding({ sectionVisibility: next })}
          onSectionOrderChange={(next) => setLanding({ sectionOrder: next })}
          onLocateSection={onLocateSection}
        />
      </div>

      <SetupSection
        title="Funcionalidades"
        hint="Liga ou desliga recursos da one-page."
      >
        <label className={styles.toggleRow}>
          <span className={styles.toggleText}>
            <span className={styles.toggleLabel}>Recomendações do seu time</span>
            <span className={styles.toggleDesc}>
              Mostra o botão no hero e a linha com indicações de colegas.
            </span>
          </span>
          <span
            className={[
              styles.switch,
              recommendationsEnabled ? styles.switchOn : styles.switchOff,
            ].join(" ")}
            role="switch"
            aria-checked={recommendationsEnabled}
          >
            <input
              type="checkbox"
              checked={recommendationsEnabled}
              onChange={(e) =>
                setLanding({
                  featureFlags: {
                    ...(config.landing?.featureFlags ?? {}),
                    recommendations: e.target.checked,
                  },
                })
              }
              className={styles.switchInput}
              aria-label="Recomendações do seu time"
            />
            <span
              className={[
                styles.switchThumb,
                recommendationsEnabled ? styles.switchThumbOn : styles.switchThumbOff,
              ].join(" ")}
            />
          </span>
        </label>
      </SetupSection>
    </div>
  )

  const academyDesign = (
    <div className={styles.stack}>
      {showAcademyConfig && academy && onPatchDraft ? (
        <>
          <SetupSection title="Dados">
            <AcademyPersonalizePanel academy={academy} onPatch={onPatchDraft} />
          </SetupSection>

          <SetupSection title="Conteúdos">
            <AcademyContentsPanel academy={academy} onPatch={onPatchDraft} />
          </SetupSection>
        </>
      ) : null}

      <SetupSection
        title="Seções da página"
        hint="Mostre, esconda ou reordene. O canvas à direita é a página ao vivo."
      >
        <AcademySectionsPanel
          sectionVisibility={config.academyContent?.sectionVisibility}
          sectionOrder={config.academyContent?.sectionOrder}
          onVisibilityChange={(next) => setAcademy({ sectionVisibility: next })}
          onSectionOrderChange={(next) => setAcademy({ sectionOrder: next })}
          onLocateSection={onLocateSection}
        />
      </SetupSection>

      {showAcademyConfig && academy && onPatchDraft ? (
        <SetupSection title="Segmentação">
          <AcademySegmentationPanel academy={academy} onPatch={onPatchDraft} />
        </SetupSection>
      ) : null}

      <SetupSection title="Identidade" hint="Tema da página desta academia.">
        <StudioThemePicker
          themeId={config.themeId}
          onThemeChange={(themeId) => onUpdate({ ...config, themeId })}
        />
      </SetupSection>
    </div>
  )

  return (
    <aside className={styles.panel} data-theme="dark" aria-label="Painel de design">
      <div className={styles.tablist} role="tablist" aria-label="Painel">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "design"}
          className={[styles.tab, activeTab === "design" ? styles.tabActive : ""]
            .filter(Boolean)
            .join(" ")}
          onClick={() => setActiveTab("design")}
        >
          Design
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "paginas"}
          className={[styles.tab, activeTab === "paginas" ? styles.tabActive : ""]
            .filter(Boolean)
            .join(" ")}
          onClick={() => setActiveTab("paginas")}
        >
          Páginas
        </button>
      </div>

      <div className={styles.content} role="tabpanel">
        {activeTab === "design"
          ? isUniversity
            ? universityDesign
            : academyDesign
          : <PagesPanel currentPageId={currentPageId} />}
      </div>
    </aside>
  )
}
