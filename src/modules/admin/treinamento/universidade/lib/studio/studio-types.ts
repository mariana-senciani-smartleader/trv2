import type { LandingCustomizerState } from "../landing-customizer"
import type { SegmentDimension } from "../../../../../../data/orgSegmentation"

export type BlockType =
  | "hero"
  | "course-carousel"
  | "trail-grid"
  | "academy-category-row"
  | "recommendations-row"
  | "search-bar"
  | "text-block"
  | "image-text"
  | "video-embed"
  | "cta-button"
  | "stats-bar"
  | "testimonials"
  | "ranking"
  | "separator"
  | "spacer"
  | "content-list"
  | "single-highlight"
  | "uc-promo"
  | "academy-showcase"
  | "featured-trail"
  | "alert-center"
  | "destaques-row"

export interface BlockDefinition {
  type: BlockType
  label: string
  icon: string
  description: string
  category: "layout" | "content" | "media" | "data"
  defaultProps: Record<string, unknown>
}

export interface PageBlock {
  id: string
  type: BlockType
  props: Record<string, unknown>
}

/** Configuração específica da página inicial da universidade.
 *
 * A universidade não usa o sistema de blocos do studio; ela renderiza o
 * componente `UniversityLanding` real em modo edit. Os overrides do usuário
 * (títulos de categoria, ordem dos cards, logo customizado) ficam aqui.
 */
export interface UniversityLandingState {
  /** Draft/published administration of learner catalog groups. */
  adminCategories?: import('./university-categories').UniversityCategory[]
  /** Logo customizado (data URL ou path). */
  customLogoUrl?: string | null
  /** Override do título principal do hero. Suporta \n para quebra de linha. */
  heroTitle?: string
  /** Override do subtítulo do hero. */
  heroSubtitle?: string
  /** Override dos 3 KPIs do hero (label + valor + ícone Lucide opcional).
   * `icon` é o nome PascalCase do componente Lucide (ex: "Trophy", "BookOpen").
   * Quando `undefined`, o hero usa o ícone default daquela posição. */
  heroStats?: { label: string; value: string; icon?: string }[]
  /** Override da imagem de fundo do hero (data URL ou path). */
  heroBackgroundImage?: string
  /** Override de títulos de categorias por categoryId. */
  categoryNames?: Record<string, string>
  /** Override de descrições de categorias por categoryId. */
  categoryDescs?: Record<string, string>
  /**
   * Ordem customizada dos cards dentro de cada categoria.
   * Cada entrada é uma lista de academy.id na ordem desejada.
   */
  orderedMap?: Record<string, string[]>
  /**
   * Overrides de textos arbitrários por chave estável (ex.:
   * "promo.h2", "showcase.title.line1"). Usado pelo `<EditableText>`
   * para substituir textos hardcoded das seções da landing.
   */
  textOverrides?: Record<string, string>
  /**
   * Overrides de imagens de conteúdos por chave estável (ex.:
   * "destaque.<contentId>"). Usado pelo `<EditableImage>` /
   * `useEditableImage` para substituir imagens hardcoded de cards da
   * landing (cards de "Conteúdos em Destaque", thumbnails, etc.).
   * Valores são tipicamente data URLs (upload via FileReader).
   */
  contentImageOverrides?: Record<string, string>
  /**
   * Overrides de ícones por chave estável (ex.: "promo.feature1.icon").
   * Usado pelo `<EditableIcon>` / `useEditableIcon` para substituir
   * ícones hardcoded das seções da landing por outros do Lucide. O
   * valor é o nome do componente Lucide (ex.: "Star", "Trophy").
   */
  iconOverrides?: Record<string, string>
  /**
   * Visibilidade de cada seção principal da landing por sectionId.
   * Quando undefined, a seção é visível por padrão. Quando false, escondida.
   */
  sectionVisibility?: Record<string, boolean>
  /**
   * Ordem customizada das seções da landing. Cada entrada é um sectionId.
   * Quando undefined, a sequência default da `UniversityLanding` é usada.
   * Seções com IDs desconhecidos são ignoradas; novas seções aparecem no fim.
   */
  sectionOrder?: string[]
  /**
   * Feature flags da landing. Quando uma flag está `false`, a feature
   * inteira (botão no hero, popover, linhas relacionadas) some da landing.
   * Quando `undefined` ou `true`, a feature aparece normalmente (default
   * é ligado).
   */
  featureFlags?: {
    /** "Recomendações do seu time": botão no hero + RecommendationsRow. */
    recommendations?: boolean
  }
  /**
   * IDs (em ordem) das trilhas exibidas no slide em destaque
   * (`FeaturedTrailCard`). Quando undefined, usa as 5 primeiras trilhas
   * de `learningTrails`. Permite ao admin escolher quantas trilhas e em
   * que ordem aparecem no slide.
   */
  featuredTrailIds?: string[]
  /**
   * IDs (em ordem) das trilhas do **grid** `learning-trails`. Bloco distinto
   * do carrossel em destaque · chave separada de propósito, senão editar um
   * altera o outro. Quando undefined, usa `learningTrails.slice(1)`.
   */
  gridTrailIds?: string[]
  /**
   * IDs (em ordem) das academias no showcase. Quando undefined, usa o
   * conjunto default de `SHOWCASE_ITEMS`. Permite adicionar/remover no
   * mesmo esquema das linhas de categoria.
   */
  showcaseAcademyIds?: string[]
  /**
   * IDs (em ordem) dos conteúdos em destaque. Quando undefined, usa os 10
   * primeiros do catálogo (`videoContents`).
   */
  featuredContentIds?: string[]
  /**
   * Chaves de texto ocultas (título/subtítulo do bloco). Ausente = visível.
   * Ex.: "academyDestaques.title", "row.category.recomendada.subtitle".
   */
  hiddenTextKeys?: string[]
  /** Paleta / fonte / cantos do customizer flutuante da landing. */
  customizer?: LandingCustomizerState
}

/**
 * Configuração específica da página interna de uma academia (Liderança,
 * Joias etc.). Espelha o padrão de `UniversityLandingState`, mas para o
 * componente `HeroSection` (página interna da academia). Os overrides
 * editáveis são genéricos por chave (textos, imagens) + estado estruturado
 * para o hero, abas e empty state de favoritos. Apenas usado quando o id
 * do studio corresponde a uma academia do catálogo.
 */
export interface AcademyContentState {
  /** Editorial highlights are opt-in. Undefined and [] never feature a record automatically. */
  featuredContentIds?: string[]
  featuredTrailIds?: string[]
  /** Undefined lists linked trails not featured above; [] intentionally hides the grid's items. */
  gridTrailIds?: string[]
  /** Undefined category selections derive from linked catalog categories; [] intentionally empties a row. */
  categoryContentIds?: Record<string, string[]>
  /** Estado do hero banner da página interna. */
  hero?: {
    /** Override da imagem de fundo (data URL ou path). */
    backgroundImage?: string
    /** Mostrar o badge "Series" + ícone à esquerda do título. */
    showSeriesBadge?: boolean
    /** Texto do badge "Series" (default: "Series"). */
    seriesLabel?: string
    seriesLogoUrl?: string
    /** Override do título principal. */
    title?: string
    /** Mostrar o badge "TOP 10". */
    showTopBadge?: boolean
    /** Texto do badge "TOP 10". */
    topBadgeText?: string
    /** Subtítulo ao lado do badge ("#1 entre seus colaboradores"). */
    topBadgeSubtitle?: string
    /** Override da descrição. */
    description?: string
    /** Mostrar o botão primário ("Play Right now"). */
    showPrimaryButton?: boolean
    /** Texto do botão primário. */
    primaryButtonText?: string
    primaryContentId?: string
    /** Mostrar o botão secundário ("More info"). */
    showSecondaryButton?: boolean
    /** Texto do botão secundário. */
    secondaryButtonText?: string
    secondaryContentId?: string
  }
  /** Labels customizados das abas Todos/Conteúdo / Conteúdos / Trilhas / Favoritos. */
  tabs?: {
    showScopeFilter?: boolean
    conteudoLabel?: string
    /** Aba Conteúdos (academia · ao lado de Trilhas). */
    conteudosLabel?: string
    trilhasLabel?: string
    favoritosLabel?: string
  }
  /** Empty state da aba Favoritos (quando não há favoritos). */
  favoritesEmpty?: {
    title?: string
    description?: string
  }
  /** Visibilidade de cada seção principal (sectionId -> bool). */
  sectionVisibility?: Record<string, boolean>
  /** Ordem customizada das seções (sectionId[]). */
  sectionOrder?: string[]
  /**
   * Overrides de textos arbitrários por chave estável (ex.:
   * "destaques.title", "row.category.lideranca.title"). Usado pelo
   * `<EditableText>` para substituir textos hardcoded.
   */
  textOverrides?: Record<string, string>
  /**
   * Overrides de imagens por chave estável (ex.: "trilha.t-1.thumbnail",
   * "content.c-1.image"). Valores tipicamente são data URLs.
   */
  contentImageOverrides?: Record<string, string>
  /**
   * Ordem customizada dos cards dentro de cada `ContentRow`. Cada chave é
   * o `rowKey` da linha (ex.: "continue-watching", "category.lideranca",
   * "favoritos") e o valor é um array de `content.id` na ordem desejada.
   * Cards novos (não presentes na ordem salva) aparecem no fim.
   */
  rowOrders?: Record<string, string[]>
  /**
   * Ordem das linhas de categoria dentro de `category-rows` (ids do catálogo).
   * Quando undefined, usa a ordem default de `courseCategories`.
   */
  categoryRowOrder?: string[]
  /**
   * Visibilidade por linha de categoria (`categoryId -> bool`).
   * Ausente/`undefined` = visível. `false` oculta a linha na prévia.
   */
  categoryRowVisibility?: Record<string, boolean>
  /**
   * Chaves de texto ocultas (título/subtítulo do bloco, labels de aba).
   * Ausente = visível.
   */
  hiddenTextKeys?: string[]
}

/** Vínculo de um conteúdo do catálogo a uma academia (atrelar + visibilidade). */
export interface AcademyContentLink {
  contentId: string
  visible: boolean
}

/** Vínculo de uma trilha do catálogo a uma academia (atrelar + visibilidade). */
export interface AcademyTrailLink {
  trailId: string
  visible: boolean
}

export interface PageConfig {
  components: PageBlock[]
  /** ID do tema (theme preset) aplicado à página. */
  themeId?: string | null
  /** Estado da página inicial da universidade (somente quando id === UNIVERSITY_ID). */
  landing?: UniversityLandingState
  /** Estado da página interna de uma academia do catálogo (id === slug). */
  academyContent?: AcademyContentState
  /** Conteúdos atrelados à academia + sua visibilidade. undefined = ainda não
   *  editado (deriva do mock `getConteudos(academyId)` na primeira abertura). */
  academyContents?: AcademyContentLink[]
  /** Trilhas atreladas à academia + sua visibilidade. undefined = ainda não
   *  curado (HeroSection mantém o catálogo global de trilhas). */
  academyTrails?: AcademyTrailLink[]
}

export type AcademyStatus = "draft" | "approval" | "approved" | "published" | "archived"

/**
 * Segmentação de público de uma academia · define QUEM vê a academia.
 * `mode: 'all'` = todos os colaboradores elegíveis. `mode: 'segmented'` =
 * restringe pelos `filters` (Smart Filter organizacional · mesmas dimensões
 * do módulo Recrutamento). Cada chave é uma dimensão e o valor é a lista de
 * valores selecionados; dimensão ausente/vazia não filtra. Um colaborador é
 * elegível quando bate com pelo menos um valor de CADA dimensão preenchida
 * (AND entre dimensões, OR dentro da dimensão).
 */
export interface AcademyAudience {
  /** Explicitly unresolved audience on copies; unlike legacy undefined, grants no access. */
  configured?: boolean
  includedPersonIds?: string[]
  mode: "all" | "segmented"
  filters: Partial<Record<SegmentDimension, string[]>>
}

export interface AcademyDraft {
  deletedAt?: string
  versions?: AcademyVersion[]
  id: string
  name: string
  status: AcademyStatus
  createdAt: string
  updatedAt: string
  publishedAt?: string
  config: PageConfig
  thumbnail?: string
  /** Descrição curta da academia (exibida no gerenciamento). */
  description?: string
  /** Segmentação de público. undefined = visível pra todos (retrocompatível). */
  audience?: AcademyAudience
}

export interface AcademyVersion {
  identity?: Pick<AcademyDraft, 'name' | 'description' | 'thumbnail' | 'audience'>
  id: string
  academyId: string
  version: number
  config: PageConfig
  createdAt: string
  author: string
  changelog?: string
}

export interface UndoState<T = PageConfig> {
  past: T[]
  present: T
  future: T[]
}

/** Papel do usuário na universidade. */
export type MemberRole = "owner" | "admin" | "editor" | "instructor" | "learner"

export type MemberStatus = "active" | "invited" | "deactivated"

export interface Member {
  id: string
  email: string
  name?: string
  role: MemberRole
  status: MemberStatus
  invitedAt: string
  joinedAt?: string
  lastActiveAt?: string
  invitedBy?: string
  /** Iniciais derivadas do nome ou email para avatar. */
  initials?: string
}

export interface Invitation {
  id: string
  email: string
  role: MemberRole
  status: "pending" | "accepted" | "expired" | "revoked"
  token: string
  createdAt: string
  expiresAt: string
  invitedBy: string
  resentCount?: number
  lastResentAt?: string
}

export interface ShareLink {
  id: string
  token: string
  role: MemberRole
  createdAt: string
  expiresAt?: string
  enabled: boolean
  uses: number
  /** Limite máximo de usos. undefined = ilimitado. */
  maxUses?: number
  createdBy: string
}

export type AccessAuditAction =
  | "invited"
  | "accepted"
  | "role_changed"
  | "deactivated"
  | "reactivated"
  | "removed"
  | "link_created"
  | "link_revoked"
  | "invite_resent"

export interface AccessAuditEntry {
  id: string
  action: AccessAuditAction
  targetEmail?: string
  targetMemberId?: string
  performedBy: string
  details?: string
  createdAt: string
}
