import type { BlockDefinition } from "./studio-types"

export const BLOCK_CATALOG: BlockDefinition[] = [
  // Layout — elementos da Universidade Corporativa
  { type: "hero", label: "Big Banner (Hero)", icon: "Image", description: "Banner de fundo com titulo, subtitulo e metricas editaveis", category: "layout", defaultProps: { backgroundImageUrl: "/images/university-hero.jpg", title: "Universidade Corporativa", subtitle: "Acesse todas as academias de desenvolvimento e capacitacao da organizacao. Escolha a sua trilha e comece a transformar sua carreira.", overlayEnabled: true, overlayColor: "#000000", overlayOpacity: 50, logoUrl: "/images/icon-logo.png", ctaText: "Explorar", ctaLink: "#", stats: [{ label: "Conteudos", value: "155" }, { label: "Inscritos", value: "42.5K" }, { label: "Satisfacao", value: "93%" }] } },
  { type: "stats-bar", label: "Metricas (Conteudo, Inscritos, Satisfacao)", icon: "BarChart3", description: "Barra de numeros como na landing", category: "layout", defaultProps: { stats: [{ label: "Conteudos", value: "155" }, { label: "Inscritos", value: "42.5K" }, { label: "Satisfacao", value: "93%" }] } },
  { type: "search-bar", label: "Barra de Pesquisa", icon: "Search", description: "Campo de busca estilo 'O que voce quer aprender hoje?'", category: "layout", defaultProps: { placeholder: "O que voce quer aprender hoje?", showShortcut: true } },
  { type: "recommendations-row", label: "Recomendacoes do seu time", icon: "Users", description: "Secao de conteudos indicados por colegas", category: "content", defaultProps: { title: "Recomendacoes do seu time", subtitle: "Conteudos indicados por colegas para o seu desenvolvimento" } },
  { type: "academy-category-row", label: "Linha de Academias (Categoria)", icon: "BookOpen", description: "Linha rolavel com cards de academias por categoria", category: "content", defaultProps: { title: "Academias em Destaque", description: "Explore as trilhas disponiveis", categoryId: "" } },
  { type: "separator", label: "Separador", icon: "Minus", description: "Linha horizontal decorativa", category: "layout", defaultProps: { style: "solid" } },
  { type: "spacer", label: "Espacador", icon: "MoveVertical", description: "Espacamento vertical ajustavel", category: "layout", defaultProps: { height: 48 } },
  // Content
  { type: "course-carousel", label: "Carrossel de Cursos", icon: "BookOpen", description: "Fila horizontal de cursos", category: "content", defaultProps: { title: "Feita para voce", description: "Academias recomendadas", layout: "carousel", source: "manual", courseIds: [] } },
  { type: "trail-grid", label: "Grade de Trilhas", icon: "Route", description: "Trilhas em formato de grade", category: "content", defaultProps: { title: "Trilhas de Aprendizagem", description: "Jornadas completas de desenvolvimento", columns: 3 } },
  { type: "content-list", label: "Lista de Conteudos", icon: "List", description: "Lista vertical com thumbnails", category: "content", defaultProps: { title: "Todos os Conteudos", maxItems: 10 } },
  { type: "single-highlight", label: "Destaque Unico", icon: "Star", description: "Card grande para destaque", category: "content", defaultProps: { title: "Conteudo em Destaque", contentId: "", ctaText: "Iniciar agora" } },
  // Media & Text
  { type: "text-block", label: "Texto Rico", icon: "Type", description: "Bloco de texto editavel", category: "media", defaultProps: { title: "Titulo da secao", content: "Conteudo de texto aqui.", alignment: "left", headingLevel: "h2" } },
  { type: "image-text", label: "Imagem + Texto", icon: "LayoutPanelLeft", description: "Layout lado a lado", category: "media", defaultProps: { imageUrl: "/images/university-hero.jpg", imagePosition: "left", title: "Titulo", content: "Descricao do conteudo." } },
  { type: "video-embed", label: "Video Embed", icon: "Play", description: "Incorporar video externo", category: "media", defaultProps: { videoUrl: "", title: "Video" } },
  { type: "cta-button", label: "Botao CTA", icon: "MousePointerClick", description: "Chamada para acao", category: "media", defaultProps: { text: "Comece agora", link: "#", variant: "primary", alignment: "center" } },
  // Data & Social
  { type: "testimonials", label: "Depoimentos", icon: "MessageSquareQuote", description: "Carrossel de depoimentos", category: "data", defaultProps: { title: "O que dizem nossos alunos", items: [{ name: "Ana Silva", role: "Gerente de RH", text: "Transformou a forma como desenvolvo minha equipe.", avatar: "AS" }, { name: "Carlos Mendes", role: "Coordenador", text: "Conteudos praticos e relevantes para o dia a dia.", avatar: "CM" }, { name: "Patricia Lima", role: "Analista", text: "A melhor plataforma de aprendizagem que ja usei.", avatar: "PL" }] } },
  { type: "ranking", label: "Top 10", icon: "Trophy", description: "Conteudos mais populares", category: "data", defaultProps: { title: "Mais Populares", maxItems: 10 } },
  // Universidade Corporativa — secoes especiais
  { type: "uc-promo", label: "Promo Universidade", icon: "Megaphone", description: "Banner promocional com estatisticas grandes da universidade", category: "layout", defaultProps: { title: "Sua jornada de desenvolvimento", subtitle: "Mais de 155 conteudos, 12 academias e 30 trilhas para a sua evolucao profissional.", ctaText: "Explorar tudo", ctaLink: "#", imageUrl: "/images/university-hero-person.jpg", stats: [{ label: "Conteudos", value: "155" }, { label: "Academias", value: "12" }, { label: "Trilhas", value: "30" }, { label: "Satisfacao", value: "93%" }] } },
  { type: "academy-showcase", label: "Showcase de Academias", icon: "Layers", description: "Carrossel grande com auto-play das academias em destaque", category: "content", defaultProps: { title: "Academias em destaque", subtitle: "Conheca todas as areas de aprendizado", autoplay: true, intervalMs: 5000 } },
  { type: "featured-trail", label: "Trilha em Destaque", icon: "Route", description: "Card grande de uma trilha de aprendizagem", category: "content", defaultProps: { trailId: "", title: "", description: "", ctaText: "Iniciar trilha" } },
  { type: "alert-center", label: "Central de Alertas", icon: "Bell", description: "Cursos atrasados, vencendo e pendentes (visivel quando usuario tem alertas)", category: "data", defaultProps: { title: "Voce tem pendencias", subtitle: "Resolva agora para manter seu compliance" } },
  { type: "destaques-row", label: "Linha de Destaques", icon: "Star", description: "Linha horizontal com conteudos em destaque (estilo academia)", category: "content", defaultProps: { title: "Em destaque", subtitle: "Os conteudos mais relevantes do momento" } },
]

export function getBlockDefinition(type: string): BlockDefinition | undefined {
  return BLOCK_CATALOG.find((b) => b.type === type)
}

export function getBlocksByCategory(category: string): BlockDefinition[] {
  return BLOCK_CATALOG.filter((b) => b.category === category)
}

export function generateBlockId(): string {
  return `blk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}
