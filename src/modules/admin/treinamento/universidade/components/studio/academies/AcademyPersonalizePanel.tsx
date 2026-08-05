import { Input, Select, type SelectOption } from "@smartleader/ui"
import type { AcademyDraft, AcademyStatus, PageConfig } from "@/lib/studio/studio-types"
import { ThumbnailPicker } from "../academy-create-wizard/steps/ThumbnailPicker"
import { HeroBackgroundPicker } from "../studio-setup/HeroBackgroundPicker"
import styles from "./academy-detail.module.css"

const STATUS_OPTIONS: SelectOption[] = [
  { value: "draft", label: "Rascunho" },
  { value: "approval", label: "Em aprovação" },
  { value: "approved", label: "Aprovada" },
  { value: "published", label: "Publicada" },
  { value: "archived", label: "Arquivada" },
]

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
  const showTopBadge = academy.config.academyContent?.hero?.showTopBadge !== false
  const topBadgeText = academy.config.academyContent?.hero?.topBadgeText ?? "TOP 10"
  const heroBackground = academy.config.academyContent?.hero?.backgroundImage
  const defaultHeroBg =
    academy.thumbnail || "/images/hero-bg.jpg"

  return (
    <div className={styles.field}>
      <p className={styles.panelHint}>
        Defina a identidade da academia. A prévia à direita usa o nome e o tema na hora.
      </p>

      <Input
        id="academy-name"
        label="Nome"
        value={academy.name}
        onChange={(e) => onPatch({ name: e.target.value })}
        placeholder="Ex.: Academia de Liderança"
      />

      <HeroBackgroundPicker
        label="Fundo do banner"
        hint="Capa do hero desta academia. Troque ou volte ao padrão."
        value={heroBackground}
        defaultSrc={defaultHeroBg}
        onChange={(next) =>
          onPatch(patchHero(academy, { backgroundImage: next ?? undefined }))
        }
      />

      <div>
        <label className={styles.fieldLabel} htmlFor="academy-description">
          Descrição
        </label>
        <p className={styles.templateHint}>Escolha um modelo e ajuste o texto depois.</p>
        <div className={styles.templateList} role="list" aria-label="Modelos de descrição">
          {DESCRIPTION_TEMPLATES.map((tpl) => {
            const resolved = tpl.text.replace(
              /\{name\}/g,
              academy.name.trim() || "Esta academia",
            )
            const active = (academy.description ?? "").trim() === resolved.trim()
            return (
              <button
                key={tpl.id}
                type="button"
                role="listitem"
                className={active ? styles.templateChipActive : styles.templateChip}
                onClick={() => onPatch(patchDescription(academy, resolved))}
                title={resolved}
              >
                {tpl.label}
              </button>
            )
          })}
        </div>
        <textarea
          id="academy-description"
          className={styles.textarea}
          value={academy.description ?? ""}
          onChange={(e) => onPatch(patchDescription(academy, e.target.value))}
          placeholder="Uma ou duas frases sobre o foco desta academia"
          rows={3}
        />
      </div>

      <Select
        id="academy-status"
        label="Status"
        options={STATUS_OPTIONS}
        value={academy.status}
        onChange={(v) => onPatch({ status: v as AcademyStatus })}
      />

      <div>
        <p className={styles.fieldLabel}>Thumbnail</p>
        <div className={styles.thumbnailNest} data-theme="light">
          <ThumbnailPicker
            value={academy.thumbnail ?? ""}
            onChange={(thumbnail) => onPatch({ thumbnail })}
          />
        </div>
      </div>

      <div className={styles.toggleRow}>
        <div className={styles.toggleCopy}>
          <span className={styles.toggleTitle}>Badge de ranking</span>
          <span className={styles.toggleDesc}>
            Destaque no banner da prévia. Edite o texto (ex.: TOP 10).
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={showTopBadge}
          aria-label="Ativar badge de ranking na academia"
          className={showTopBadge ? styles.switchOn : styles.switchOff}
          onClick={() => onPatch(patchHero(academy, { showTopBadge: !showTopBadge }))}
        >
          <span className={styles.switchThumb} />
        </button>
      </div>

      {showTopBadge ? (
        <Input
          id="academy-badge-text"
          label="Texto do badge"
          value={topBadgeText}
          onChange={(e) => onPatch(patchHero(academy, { topBadgeText: e.target.value }))}
          placeholder="TOP 10"
          maxLength={24}
        />
      ) : null}
    </div>
  )
}
