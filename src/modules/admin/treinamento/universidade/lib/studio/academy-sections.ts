/**
 * Lista canônica das seções da página interna de uma academia (renderizada
 * pelo componente `HeroSection`).
 *
 * Fonte de verdade compartilhada entre:
 * - `components/hero-section.tsx` (renderização real)
 * - `components/studio/canvas/academy-sections-panel.tsx` (painel direito do studio)
 *
 * A ordem do array reflete a ordem vertical default na página (Hero/banner
 * sempre no topo). Seções `pinned: true` são ancoradas: sempre aparecem
 * primeiro, não podem ser ocultadas, removidas ou reordenadas pelo usuário.
 */

export type AcademySectionIconName =
  | "Sparkles"
  | "LayoutPanelLeft"
  | "Star"
  | "Play"
  | "BookOpen"
  | "Route"
  | "LayoutGrid"
  | "Heart"

export interface AcademySectionInfo {
  /** ID estável usado em sectionVisibility, sectionOrder e EditableSection. */
  id: string
  /** Nome humano exibido no painel direito. */
  label: string
  /** Descrição curta (mostra no hover/galeria). */
  description: string
  /** Ícone do lucide-react para o thumbnail no painel. */
  iconName: AcademySectionIconName
  /**
   * Quando `true`, a seção fica ancorada no topo da página e o usuário não
   * pode ocultá-la, removê-la ou reordená-la.
   */
  pinned?: boolean
}

export const ACADEMY_SECTIONS: AcademySectionInfo[] = [
  {
    id: "hero",
    label: "Banner",
    description: "Cabeçalho com foto de fundo, título, descrição e botões",
    iconName: "Sparkles",
    pinned: true,
  },
  {
    id: "tabs",
    label: "Abas",
    description: "Navegação entre Todos, Conteúdos, Trilhas e Meus Favoritos",
    iconName: "LayoutPanelLeft",
    /**
     * Ancorada sob o banner · a página da academia é tabbed; as abas não
     * entram na reordenação vertical das seções de conteúdo.
     */
    pinned: true,
  },
  {
    id: "destaques",
    label: "Destaques (carrossel)",
    description: "Carrossel horizontal com auto-scroll de conteúdos em destaque",
    iconName: "Star",
  },
  {
    id: "continue-watching",
    label: "Continue sua jornada",
    description: "Linha de conteúdos em andamento do usuário",
    iconName: "Play",
  },
  {
    id: "category-rows",
    label: "Linhas por categoria",
    description: "Linhas horizontais agrupando conteúdos por categoria",
    iconName: "BookOpen",
  },
  {
    id: "trilhas-featured",
    label: "Trilha em destaque",
    description: "Card grande com a trilha principal da academia",
    iconName: "Route",
  },
  {
    id: "trilhas-grid",
    label: "Grid de trilhas",
    description: "Grade de cards com as demais trilhas disponíveis",
    iconName: "LayoutGrid",
  },
  {
    id: "favoritos",
    label: "Meus favoritos",
    description: "Conteúdos favoritados pelo usuário (ou empty state)",
    iconName: "Heart",
  },
]

export function getAcademySectionInfo(id: string): AcademySectionInfo | undefined {
  return ACADEMY_SECTIONS.find((s) => s.id === id)
}

/**
 * Campos de título/subtítulo editáveis no wizard (e espelhados na prévia via
 * `academyContent.textOverrides`). Seções sem entrada (ex.: abas) mantêm o
 * rótulo/descrição do catálogo — não há um único título na página.
 */
export interface AcademySectionCopyFields {
  titleKey: string
  subtitleKey: string
  defaultTitle: string
  defaultSubtitle: string
}

export const ACADEMY_SECTION_COPY: Partial<
  Record<string, AcademySectionCopyFields>
> = {
  tabs: {
    titleKey: "tabs.conteudo",
    subtitleKey: "tabs.trilhas",
    defaultTitle: "Todos",
    defaultSubtitle: "Trilhas",
  },
  hero: {
    titleKey: "hero.title",
    subtitleKey: "hero.description",
    defaultTitle: "",
    defaultSubtitle: "",
  },
  destaques: {
    titleKey: "destaques.title",
    subtitleKey: "destaques.subtitle",
    defaultTitle: "Destaques",
    defaultSubtitle: "Conteúdos em destaque selecionados para você",
  },
  "continue-watching": {
    titleKey: "row.continue-watching.title",
    subtitleKey: "row.continue-watching.subtitle",
    defaultTitle: "Continue sua Jornada",
    defaultSubtitle: "Retome de onde parou",
  },
  "category-rows": {
    titleKey: "category-rows.title",
    subtitleKey: "category-rows.subtitle",
    defaultTitle: "Explore por categoria",
    defaultSubtitle: "Linhas horizontais agrupando conteúdos por categoria",
  },
  "trilhas-featured": {
    titleKey: "trilhas-featured.title",
    subtitleKey: "trilhas-featured.subtitle",
    defaultTitle: "Trilha em destaque",
    defaultSubtitle: "A principal jornada de aprendizado da academia",
  },
  "trilhas-grid": {
    titleKey: "trilhas-grid.title",
    subtitleKey: "trilhas-grid.subtitle",
    defaultTitle: "Outras trilhas",
    defaultSubtitle: "Explore as demais trilhas disponíveis",
  },
  favoritos: {
    titleKey: "favoritos.title",
    subtitleKey: "favoritos.subtitle",
    defaultTitle: "Meus Favoritos",
    defaultSubtitle:
      "Conteúdos que você marcou com o coração aparecem aqui.",
  },
}

export function getAcademySectionCopy(
  id: string,
): AcademySectionCopyFields | undefined {
  return ACADEMY_SECTION_COPY[id]
}
