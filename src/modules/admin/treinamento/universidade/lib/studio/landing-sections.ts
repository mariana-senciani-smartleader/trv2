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
