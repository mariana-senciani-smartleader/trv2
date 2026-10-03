import { academyCategories } from "@/lib/academy-data"

/**
 * Lista canônica das seções da `UniversityLanding`.
 *
 * Fonte de verdade compartilhada entre:
 * - `components/university-landing.tsx` (renderização real)
 * - `components/studio/canvas/landing-sections-panel.tsx` (painel direito)
 *
 * Cada entrada representa uma seção que o usuário pode ocultar, reordenar
 * ou re-adicionar a partir do studio. A ordem do array reflete a ordem
 * vertical na página (Hero no topo).
 *
 * Seções marcadas como `pinned: true` (ex.: Hero) são ancoradas e:
 * - sempre aparecem primeiro na lista, antes das demais
 * - não podem ser ocultadas, removidas ou reordenadas pelo usuário
 */

export type LandingSectionIconName =
  | "Users"
  | "Megaphone"
  | "Layers"
  | "BookOpen"
  | "Star"
  | "Sparkles"
  | "Route"
  | "Bell"
  | "Search"

export interface LandingSectionInfo {
  /** ID estável usado em sectionVisibility, sectionOrder e EditableSection. */
  id: string
  /** Nome humano exibido no painel direito. */
  label: string
  /** Descrição curta (mostra no hover/galeria). */
  description: string
  /** Ícone do lucide-react para o thumbnail no painel. */
  iconName: LandingSectionIconName
  /**
   * Quando `true`, a seção fica ancorada no topo da página e o usuário não
   * pode ocultá-la, removê-la ou reordená-la (ex.: Hero/cabeçalho fixo).
   * O painel mostra um indicador visual ("Fixo") em vez dos controles.
   */
  pinned?: boolean
}

export const LANDING_SECTIONS: LandingSectionInfo[] = [
  {
    id: "hero",
    label: "Hero",
    description: "Banner principal: foto, título, subtítulo e KPIs",
    iconName: "Sparkles",
    pinned: true,
  },
  {
    id: "category.recomendada",
    label: "Feita para você",
    description: "Linha de academias recomendadas pelo perfil do usuário",
    iconName: "Sparkles",
  },
  {
    id: "uc-promo",
    label: "Promo: Plataforma de aprendizado",
    description: "Banner promocional com vídeo em loop e dois benefícios",
    iconName: "Megaphone",
  },
  {
    id: "academy-showcase",
    label: "Showcase: A academia certa",
    description: "Carrossel de academias com sidebar e card detalhado",
    iconName: "Layers",
  },
  {
    id: "category.comercial",
    label: "Comercial e Varejo",
    description: "Linha de academias da categoria Comercial",
    iconName: "BookOpen",
  },
  {
    id: "featured-trail",
    label: "Trilha em destaque",
    description: "Card grande de uma trilha de aprendizagem (Líderes que transformam)",
    iconName: "Route",
  },
  {
    id: "category.tech-inovacao",
    label: "Tecnologia e Inovação",
    description: "Linha de academias da categoria Tech",
    iconName: "BookOpen",
  },
  {
    id: "academy-destaques",
    label: "Conteúdos em destaque",
    description: "Linha horizontal de conteúdos selecionados",
    iconName: "Star",
  },
  {
    id: "learning-trails",
    label: "Trilhas de Aprendizado",
    description: "Grid de trilhas estruturadas com nível e duração",
    iconName: "Route",
  },
]

export function getSectionInfo(id: string): LandingSectionInfo | undefined {
  return LANDING_SECTIONS.find((s) => s.id === id)
}

function academyCategoryCopy(categoryId: string): {
  name: string
  description: string
} {
  const cat = academyCategories.find((c) => c.id === categoryId)
  return {
    name: cat?.name ?? categoryId,
    description: cat?.description ?? "",
  }
}

/** Campos de título/subtítulo editáveis no rail (espelhados na prévia). */
export interface LandingSectionCopyFields {
  titleKey: string
  subtitleKey: string
  defaultTitle: string
  defaultSubtitle: string
  /**
   * Rótulos do editor. Só definir quando "Título"/"Subtítulo" descreveriam
   * errado o campo · ex.: no showcase os dois campos são a linha 1 e a linha 2
   * de uma frase só, não um par título + subtítulo.
   */
  titleLabel?: string
  subtitleLabel?: string
  /** Quando true, título/subtítulo persistem em categoryNames/categoryDescs. */
  categoryId?: string
}

const recomendadaCopy = academyCategoryCopy("recomendada")
const comercialCopy = academyCategoryCopy("comercial")
const techCopy = academyCategoryCopy("tech-inovacao")

export const LANDING_SECTION_COPY: Partial<
  Record<string, LandingSectionCopyFields>
> = {
  hero: {
    titleKey: "hero.title",
    subtitleKey: "hero.subtitle",
    defaultTitle: "Universidade Corporativa",
    defaultSubtitle:
      "Acesse todas as academias de desenvolvimento e capacitação da organização. Escolha a sua trilha e comece a transformar sua carreira.",
  },
  "category.recomendada": {
    titleKey: "row.category.recomendada.title",
    subtitleKey: "row.category.recomendada.subtitle",
    defaultTitle: recomendadaCopy.name,
    defaultSubtitle: recomendadaCopy.description,
    categoryId: "recomendada",
  },
  "uc-promo": {
    titleKey: "promo.h2",
    subtitleKey: "promo.description",
    defaultTitle: "A plataforma de aprendizado corporativo",
    defaultSubtitle:
      "Conteúdos premium disponíveis em qualquer hora e dispositivo para toda a sua equipe.",
  },
  "academy-showcase": {
    titleKey: "showcase.title.line1",
    subtitleKey: "showcase.title.line2",
    defaultTitle: "A academia certa",
    defaultSubtitle: "para cada habilidade da sua carreira",
    titleLabel: "Título · linha 1",
    subtitleLabel: "Título · linha 2",
  },
  "category.comercial": {
    titleKey: "row.category.comercial.title",
    subtitleKey: "row.category.comercial.subtitle",
    defaultTitle: comercialCopy.name,
    defaultSubtitle: comercialCopy.description,
    categoryId: "comercial",
  },
  "featured-trail": {
    titleKey: "featured-trail.sectionTitle",
    subtitleKey: "featured-trail.sectionSubtitle",
    defaultTitle: "Trilha em destaque",
    defaultSubtitle: "A jornada principal para começar agora",
  },
  "category.tech-inovacao": {
    titleKey: "row.category.tech-inovacao.title",
    subtitleKey: "row.category.tech-inovacao.subtitle",
    defaultTitle: techCopy.name,
    defaultSubtitle: techCopy.description,
    categoryId: "tech-inovacao",
  },
  "academy-destaques": {
    titleKey: "academyDestaques.title",
    subtitleKey: "academyDestaques.subtitle",
    defaultTitle: "Conteúdos em Destaque",
    defaultSubtitle: "Conteúdos em destaque selecionados para você",
  },
  "learning-trails": {
    titleKey: "learningTrails.title",
    subtitleKey: "learningTrails.subtitle",
    defaultTitle: "Trilhas de Aprendizado",
    defaultSubtitle: "Percursos estruturados para sua evolução",
  },
}

export function getLandingSectionCopy(
  id: string,
): LandingSectionCopyFields | undefined {
  return LANDING_SECTION_COPY[id]
}
