import { InspectorSection, InspectorHelp } from "../canvas/InspectorSection"
import { SectionCopyEditor } from "../canvas/SectionCopyEditor"
import type { AcademyDraft, PageConfig } from "@/lib/studio/studio-types"
import { ThumbnailPicker } from "../academy-create-wizard/steps/ThumbnailPicker"
import { HeroBackgroundPicker } from "../studio-setup/HeroBackgroundPicker"
import styles from "./academy-detail.module.css"
import { isTextHidden, setTextHidden } from "@/lib/studio/hidden-text"
import { academies } from '@/lib/academy-data'

/** Modelos prontos pra preencher a descrição · `{name}` vira o nome da academia. */
const DESCRIPTION_TEMPLATES: { id: string; label: string; text: string }[] = [
  {
    id: "lideranca",
    label: "Liderança",
    text: "Desenvolva líderes preparados para inspirar equipes, tomar decisões e gerar resultados sustentáveis.",
  },
  {
    id: "onboarding",
    label: "Onboarding",
    text: "Acelere a integração de novos colaboradores com cultura, processos e conteúdos essenciais dos primeiros dias.",
  },
  {
    id: "vendas",
    label: "Vendas",
    text: "Capacite o time comercial com técnicas práticas de negociação, relacionamento e alta performance em vendas.",
  },
  {
    id: "compliance",
    label: "Compliance",
    text: "Garanta conformidade e ética com treinamentos claros sobre políticas, riscos e boas práticas da organização.",
  },
  {
    id: "tech",
    label: "Tech & inovação",
    text: "Domine ferramentas digitais, inovação e transformação para acelerar a evolução do seu time.",
  },
  {
    id: "cultura",
    label: "Cultura",
    text: "Fortaleça cultura, engajamento e pertencimento com jornadas de aprendizagem alinhadas aos valores da empresa.",
  },
  {
    id: "custom",
    label: "Com nome",
    text: "{name}: conteúdos e trilhas selecionados para desenvolver competências e gerar impacto no dia a dia.",
  },
]

export interface AcademyPersonalizePanelProps {
  academy: AcademyDraft
  onPatch: (patch: Partial<AcademyDraft>) => void
}

function patchHero(
  academy: AcademyDraft,
  heroPatch: NonNullable<NonNullable<PageConfig["academyContent"]>["hero"]>,
): Partial<AcademyDraft> {
  const prevContent = academy.config.academyContent ?? {}
  const prevHero = prevContent.hero ?? {}
  return {
    config: {
      ...academy.config,
      academyContent: {
        ...prevContent,
        hero: { ...prevHero, ...heroPatch },
      },
    },
  }
}

/** Atualiza descrição do rascunho e do hero da prévia juntos. */
function patchDescription(
  academy: AcademyDraft,
  description: string,
): Partial<AcademyDraft> {
  return {
    description,
    ...patchHero(academy, { description }),
  }
}

export function AcademyPersonalizePanel({ academy, onPatch }: AcademyPersonalizePanelProps) {
  const hiddenKeys = academy.config.academyContent?.hiddenTextKeys
  const resolvedAcademy = academies.find((item) => item.id === academy.id || item.slug === academy.id)
  const description = academy.config.academyContent?.hero?.description ?? academy.description ?? resolvedAcademy?.description ?? ''
  function toggleText(key: string) {
    onPatch({ config: { ...academy.config, academyContent: { ...academy.config.academyContent, hiddenTextKeys: setTextHidden(hiddenKeys, key, !isTextHidden(hiddenKeys, key)) } } })
  }
  const heroBackground = academy.config.academyContent?.hero?.backgroundImage
  const defaultHeroBg =
    academy.thumbnail || "/images/hero-bg.jpg"

  return (
    <div>
      <SectionCopyEditor
        sectionLabel="Banner"
        titleLabel="Nome da academia"
        subtitleLabel="Descrição / subtítulo da academia"
        title={academy.config.academyContent?.hero?.title ?? academy.name} subtitle={description}
        titleHidden={isTextHidden(hiddenKeys, 'hero.title')}
        subtitleHidden={isTextHidden(hiddenKeys, 'hero.description')}
        onTitleChange={(value) => onPatch({ name: value, ...patchHero(academy, { title: value }) })}
        onSubtitleChange={(value) => onPatch(patchDescription(academy, value))}
        onTitleHiddenChange={() => toggleText('hero.title')}
        onSubtitleHiddenChange={() => toggleText('hero.description')}
      />
      <InspectorSection title="Imagens">
        <HeroBackgroundPicker compact label="Capa" value={heroBackground} defaultSrc={defaultHeroBg}
          onChange={(next) => onPatch(patchHero(academy, { backgroundImage: next ?? undefined }))} />
        <HeroBackgroundPicker compact label="Logo" value={academy.config.academyContent?.hero?.seriesLogoUrl} defaultSrc="/images/icon-logo.png"
          onChange={(value) => onPatch(patchHero(academy, { seriesLogoUrl: value ?? undefined }))} />
      </InspectorSection>
      <InspectorSection title="Modelos de descrição" defaultOpen={false}>
        <div className={styles.templateList} role="group" aria-label="Modelos de descrição">
          {DESCRIPTION_TEMPLATES.map((template) => {
            const resolved = template.text.replace(/\{name\}/g, academy.name.trim() || "Esta academia")
            const active = description.trim() === resolved.trim()
            return <button key={template.id} type="button" aria-pressed={active}
              className={active ? styles.templateChipActive : styles.templateChip}
              onClick={() => onPatch(patchDescription(academy, resolved))} title={resolved}>{template.label}</button>
          })}
        </div>
      </InspectorSection>
      <InspectorSection title="Capa do card" defaultOpen={false}>
        <ThumbnailPicker value={academy.thumbnail ?? ""} onChange={(thumbnail) => onPatch({ thumbnail })} />
      </InspectorSection>
      <InspectorHelp>As alterações ficam no rascunho até publicar. O ranking depende das avaliações dos alunos.</InspectorHelp>
    </div>
  )
}
