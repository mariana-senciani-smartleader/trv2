import type { PageConfig } from "./studio-types"
import { generateBlockId } from "./block-registry"

export interface StudioTemplate {
  id: string
  name: string
  description: string
  category: string
  thumbnail: string
  config: PageConfig
  /** Marca o template como aplicável à página inicial da universidade. */
  scope?: "university" | "academy"
  /** Tags para filtros visuais. */
  tags?: string[]
  /** Tema sugerido (preset id). */
  suggestedThemeId?: string
}

function bid() { return generateBlockId() }

export const STUDIO_TEMPLATES: StudioTemplate[] = [
  {
    id: "tpl-univ-iniciante",
    name: "Início rápido",
    description: "Composição enxuta pra começar: hero com busca, conteúdos em destaque, linhas de academias e uma trilha em destaque.",
    category: "Universidade",
    scope: "university",
    tags: ["Recomendado", "Iniciante"],
    thumbnail: "/images/university-hero-person.png",
    suggestedThemeId: "smartleader-dark",
    config: {
      components: [],
      themeId: "smartleader-dark",
      landing: {
        // Composição por seções reais da UniversityLanding (a busca vive dentro
        // do hero). Ver lib/studio/landing-sections.ts · LANDING_SECTIONS.
        sectionOrder: [
          "hero",
          "academy-destaques",
          "category.comercial",
          "featured-trail",
          "category.tech-inovacao",
        ],
        sectionVisibility: {
          "category.recomendada": false,
          "uc-promo": false,
          "academy-showcase": false,
          "learning-trails": false,
        },
      },
    },
  },
  {
    id: "tpl-universidade",
    name: "Padrão Smartleader",
    description: "Layout original da landing: hero com pessoa, Feita para você, Promo UC, Showcase e linhas de academias por categoria.",
    category: "Universidade",
    scope: "university",
    tags: ["Recomendado", "Padrão"],
    thumbnail: "/images/university-hero-person.png",
    suggestedThemeId: "dark-violet",
    config: {
      components: [],
      // Vazio = defaults da UniversityLanding (categorias e textos originais).
      landing: {},
    },
  },
  {
    id: "tpl-univ-renamed",
    name: "Carreira que Transforma",
    description: "Mesma estrutura da landing, com títulos de seções repensados para enfatizar carreira e jornada.",
    category: "Universidade",
    scope: "university",
    tags: ["Carreira"],
    thumbnail: "/images/university-hero-person.png",
    suggestedThemeId: "dark-violet",
    config: {
      components: [],
      landing: {
        categoryNames: {
          "recomendada": "Para o seu próximo passo",
          "comercial": "Vendas e Relacionamento",
          "tech-inovacao": "Tecnologia & Futuro do Trabalho",
        },
        categoryDescs: {
          "recomendada": "Conteúdos selecionados para acelerar sua carreira agora",
          "comercial": "Conquiste clientes e supere metas com técnicas de alto desempenho",
          "tech-inovacao": "Domine IA, automação e ferramentas de ponta",
        },
      },
    },
  },
  {
    id: "tpl-univ-onboarding",
    name: "Boas-vindas (Onboarding)",
    description: "Mesma sequência da landing, com tom acolhedor para novos colaboradores e linguagem de boas-vindas.",
    category: "Universidade",
    scope: "university",
    tags: ["Onboarding", "Cultura"],
    thumbnail: "/images/academy-rh.jpg",
    suggestedThemeId: "light-emerald",
    config: {
      components: [],
      landing: {
        categoryNames: {
          "recomendada": "Para você começar",
          "comercial": "Atendimento ao cliente",
          "tech-inovacao": "Ferramentas que vamos usar",
        },
        categoryDescs: {
          "recomendada": "Os primeiros conteúdos para a sua jornada conosco",
          "comercial": "Como representamos a marca em cada interação",
          "tech-inovacao": "O kit digital do nosso dia a dia",
        },
      },
    },
  },
  {
    id: "tpl-univ-tech",
    name: "Tech & Inovação",
    description: "Versão da landing com foco em tecnologia, IA e transformação digital. Mesmas seções, copy técnica.",
    category: "Universidade",
    scope: "university",
    tags: ["Tech", "Moderno"],
    thumbnail: "/images/academy-tech.jpg",
    suggestedThemeId: "dark-cyan",
    config: {
      components: [],
      landing: {
        categoryNames: {
          "recomendada": "Hot agora em Tech",
          "comercial": "Comercial 4.0",
          "tech-inovacao": "Stack do futuro",
        },
        categoryDescs: {
          "recomendada": "Os conteúdos mais acessados nas últimas 24h",
          "comercial": "Tecnologia aplicada a vendas e CX",
          "tech-inovacao": "IA, automação, cloud e dados",
        },
      },
    },
  },
  {
    id: "tpl-univ-vibrant",
    name: "Engajamento Total",
    description: "Tom motivacional para times de alta performance. Renomeia categorias com linguagem de gamificação e conquista.",
    category: "Universidade",
    scope: "university",
    tags: ["Engajamento"],
    thumbnail: "/images/academy-performance.jpg",
    suggestedThemeId: "dark-fuchsia",
    config: {
      components: [],
      landing: {
        categoryNames: {
          "recomendada": "Suba de nível",
          "comercial": "Closers de elite",
          "tech-inovacao": "Toolkit dos top performers",
        },
        categoryDescs: {
          "recomendada": "Conteúdos selecionados para destravar sua próxima conquista",
          "comercial": "Técnicas de vendedores que batem meta todo mês",
          "tech-inovacao": "Ferramentas que separam quem entrega de quem promete",
        },
      },
    },
  },
  {
    id: "tpl-univ-education",
    name: "Educacional Completa",
    description: "Versão acadêmica do template, com tom institucional e descrições mais formais.",
    category: "Universidade",
    scope: "university",
    tags: ["Acadêmico"],
    thumbnail: "/images/university-hero.jpg",
    suggestedThemeId: "light-blue",
    config: {
      components: [],
      landing: {
        categoryNames: {
          "recomendada": "Trilhas recomendadas",
          "comercial": "Comercial e Varejo",
          "tech-inovacao": "Tecnologia e Inovação",
        },
        categoryDescs: {
          "recomendada": "Curadoria personalizada com base no seu perfil acadêmico",
          "comercial": "Conhecimentos aplicados de gestão comercial",
          "tech-inovacao": "Fundamentos e práticas para a transformação digital",
        },
      },
    },
  },
  {
    id: "tpl-acad-iniciante",
    name: "Academia essencial",
    description: "Página de academia enxuta: banner, abas, destaques, linhas por categoria, trilha em destaque e favoritos.",
    category: "Academia",
    scope: "academy",
    tags: ["Recomendado", "Iniciante"],
    thumbnail: "/images/academy-lideranca.jpg",
    suggestedThemeId: "bold-tech-light",
    config: {
      components: [],
      themeId: "bold-tech-light",
      // Composição por seções reais da página da academia (HeroSection).
      // Ver lib/studio/academy-sections.ts · ACADEMY_SECTIONS.
      academyContent: {
        hero: {
          backgroundImage: "/images/academy-lideranca.jpg",
          showTopBadge: true,
        },
        sectionOrder: ["hero", "tabs", "destaques", "category-rows", "trilhas-featured", "favoritos"],
        sectionVisibility: {
          "continue-watching": false,
          "trilhas-grid": false,
        },
      },
    },
  },
  {
    id: "tpl-acad-completa",
    name: "Academia completa",
    description:
      "Layout completo com primary roxo: trilhas em destaque no topo, carrossel, continue assistindo, categorias, grade e favoritos.",
    category: "Academia",
    scope: "academy",
    tags: ["Completo"],
    thumbnail: "/images/academy-alta-performance.jpg",
    suggestedThemeId: "amethyst-dark",
    config: {
      components: [],
      themeId: "amethyst-dark",
      academyContent: {
        hero: {
          backgroundImage: "/images/academy-alta-performance.jpg",
          showTopBadge: true,
          showSeriesBadge: true,
          seriesLabel: "Series",
          topBadgeText: "TOP 10",
        },
        tabs: {
          conteudoLabel: "Todos",
          conteudosLabel: "Conteúdos",
          trilhasLabel: "Trilhas",
          favoritosLabel: "Meus Favoritos",
        },
        textOverrides: {
          "trilhas-featured.title": "Trilha em destaque",
          "trilhas-featured.subtitle": "Comece pela jornada principal da academia",
          "destaques.title": "Em alta agora",
          "destaques.subtitle": "Carrossel com os conteúdos mais relevantes",
          "row.continue-watching.title": "Continue de onde parou",
          "row.continue-watching.subtitle": "Retome seus conteúdos em andamento",
          "category-rows.title": "Explore por categoria",
          "trilhas-grid.title": "Mais trilhas",
          "favoritos.title": "Meus Favoritos",
        },
        // Ordem distinta da essencial · trilhas sobem pra cima do carrossel.
        sectionOrder: [
          "hero",
          "tabs",
          "trilhas-featured",
          "trilhas-grid",
          "destaques",
          "continue-watching",
          "category-rows",
          "favoritos",
        ],
        sectionVisibility: {},
      },
    },
  },
  {
    id: "tpl-lideranca",
    name: "Academia de Lideranca",
    description: "Template completo para desenvolvimento de lideres com trilhas, cursos e metricas.",
    category: "Lideranca",
    scope: "academy",
    thumbnail: "/images/academy-lideranca.jpg",
    config: {
      components: [
        { id: bid(), type: "hero", props: { backgroundImageUrl: "/images/university-hero.jpg", title: "Academia de Lideranca", subtitle: "Desenvolva as competencias essenciais para liderar equipes de alta performance.", overlayEnabled: true, overlayColor: "#000000", overlayOpacity: 50, logoUrl: "/images/icon-logo.png", ctaText: "Comecar agora", ctaLink: "#" } },
        { id: bid(), type: "stats-bar", props: { stats: [{ label: "Cursos", value: "12" }, { label: "Horas", value: "48h" }, { label: "Inscritos", value: "2.3K" }] } },
        { id: bid(), type: "course-carousel", props: { title: "Cursos em Destaque", description: "Os conteudos mais acessados desta academia", layout: "carousel", source: "manual", courseIds: [] } },
        { id: bid(), type: "trail-grid", props: { title: "Trilhas de Desenvolvimento", description: "Jornadas completas para sua evolucao", columns: 3 } },
        { id: bid(), type: "testimonials", props: { title: "Depoimentos de Lideres", items: [{ name: "Roberto Dias", role: "Diretor de Operacoes", text: "Transformou minha visao sobre gestao de pessoas.", avatar: "RD" }, { name: "Marina Costa", role: "Gerente de Projetos", text: "Apliquei no dia seguinte o que aprendi aqui.", avatar: "MC" }] } },
        { id: bid(), type: "cta-button", props: { text: "Ver todos os cursos", link: "#", variant: "primary", alignment: "center" } },
      ],
    },
  },
  {
    id: "tpl-onboarding",
    name: "Onboarding de Colaboradores",
    description: "Estrutura para receber e integrar novos colaboradores na organizacao.",
    category: "Onboarding",
    scope: "academy",
    thumbnail: "/images/academy-rh.jpg",
    config: {
      components: [
        { id: bid(), type: "hero", props: { backgroundImageUrl: "/images/academy-rh.jpg", title: "Bem-vindo a Empresa!", subtitle: "Tudo que voce precisa saber para comecar sua jornada conosco.", overlayEnabled: true, overlayColor: "#000000", overlayOpacity: 60, logoUrl: "/images/icon-logo.png", ctaText: "Iniciar jornada", ctaLink: "#" } },
        { id: bid(), type: "text-block", props: { title: "Sua jornada comeca aqui", content: "Preparamos um programa completo para que voce se sinta em casa desde o primeiro dia. Explore os conteudos no seu ritmo.", alignment: "center", headingLevel: "h2" } },
        { id: bid(), type: "course-carousel", props: { title: "Primeiros Passos", description: "Comece por estes conteudos essenciais", layout: "carousel", source: "manual", courseIds: [] } },
        { id: bid(), type: "single-highlight", props: { title: "Cultura e Valores", contentId: "", ctaText: "Conhecer agora" } },
        { id: bid(), type: "stats-bar", props: { stats: [{ label: "Modulos", value: "8" }, { label: "Duracao", value: "16h" }, { label: "Conclusao", value: "95%" }] } },
      ],
    },
  },
  {
    id: "tpl-compliance",
    name: "Compliance e Regulatorio",
    description: "Academia focada em etica, governanca corporativa e conformidade regulatoria.",
    category: "Compliance",
    scope: "academy",
    thumbnail: "/images/academy-compliance.jpg",
    config: {
      components: [
        { id: bid(), type: "hero", props: { backgroundImageUrl: "/images/academy-compliance.jpg", title: "Compliance e Etica", subtitle: "Integridade e conformidade como base de tudo que fazemos.", overlayEnabled: true, overlayColor: "#1a1a2e", overlayOpacity: 70, logoUrl: "/images/icon-logo.png", ctaText: "Acessar", ctaLink: "#" } },
        { id: bid(), type: "course-carousel", props: { title: "Treinamentos Obrigatorios", description: "Conteudos que todos os colaboradores devem completar", layout: "carousel", source: "manual", courseIds: [] } },
        { id: bid(), type: "trail-grid", props: { title: "Trilhas de Conformidade", description: "Percursos formativos por area", columns: 2 } },
        { id: bid(), type: "ranking", props: { title: "Mais Completados", maxItems: 5 } },
      ],
    },
  },
  {
    id: "tpl-vendas",
    name: "Academia de Vendas",
    description: "Capacitacao completa para times comerciais e de vendas.",
    category: "Comercial",
    scope: "academy",
    thumbnail: "/images/academy-vendas.jpg",
    config: {
      components: [
        { id: bid(), type: "hero", props: { backgroundImageUrl: "/images/academy-vendas.jpg", title: "Academia de Vendas", subtitle: "Supere metas e conquiste clientes com tecnicas de alta performance.", overlayEnabled: true, overlayColor: "#000000", overlayOpacity: 50, logoUrl: "/images/icon-logo.png", ctaText: "Comecar", ctaLink: "#" } },
        { id: bid(), type: "stats-bar", props: { stats: [{ label: "Cursos", value: "15" }, { label: "Horas", value: "60h" }, { label: "Vendedores", value: "5.1K" }] } },
        { id: bid(), type: "course-carousel", props: { title: "Tecnicas de Vendas", description: "Do basico ao avancado", layout: "carousel", source: "manual", courseIds: [] } },
        { id: bid(), type: "image-text", props: { imageUrl: "/images/academy-vendas.jpg", imagePosition: "left", title: "Venda consultiva", content: "Aprenda a vender valor, nao preco. Domine a arte da venda consultiva." } },
        { id: bid(), type: "testimonials", props: { title: "Cases de Sucesso", items: [{ name: "Thais Monteiro", role: "Top Seller 2024", text: "Apliquei as tecnicas e tripliquei minhas vendas.", avatar: "TM" }] } },
      ],
    },
  },
  {
    id: "tpl-tech",
    name: "Tecnologia e Inovacao",
    description: "Hub de conteudos sobre transformacao digital, IA e ferramentas do futuro.",
    category: "Tecnologia",
    scope: "academy",
    thumbnail: "/images/academy-tech.jpg",
    config: {
      components: [
        { id: bid(), type: "hero", props: { backgroundImageUrl: "/images/academy-tech.jpg", title: "Tech & Inovacao", subtitle: "Domine as ferramentas do futuro e lidere a transformacao digital.", overlayEnabled: true, overlayColor: "#0a0a1a", overlayOpacity: 60, logoUrl: "/images/icon-logo.png", ctaText: "Explorar", ctaLink: "#" } },
        { id: bid(), type: "course-carousel", props: { title: "IA e Automacao", description: "Conteudos sobre inteligencia artificial aplicada", layout: "carousel", source: "manual", courseIds: [] } },
        { id: bid(), type: "trail-grid", props: { title: "Trilhas Tecnicas", description: "Do basico ao especialista", columns: 3 } },
        { id: bid(), type: "video-embed", props: { videoUrl: "", title: "Masterclass: O futuro do trabalho" } },
        { id: bid(), type: "ranking", props: { title: "Trending em Tech", maxItems: 5 } },
      ],
    },
  },
  {
    id: "tpl-cultura",
    name: "Cultura e Bem-estar",
    description: "Academia focada em cultura organizacional, diversidade e saude mental.",
    category: "Cultura",
    scope: "academy",
    thumbnail: "/images/academy-diversidade.jpg",
    config: {
      components: [
        { id: bid(), type: "hero", props: { backgroundImageUrl: "/images/academy-diversidade.jpg", title: "Cultura & Bem-estar", subtitle: "Construindo um ambiente onde todos prosperam.", overlayEnabled: true, overlayColor: "#1a0a2e", overlayOpacity: 50, logoUrl: "/images/icon-logo.png", ctaText: "Conhecer", ctaLink: "#" } },
        { id: bid(), type: "text-block", props: { title: "Nossos valores em acao", content: "Diversidade, inclusao e bem-estar sao mais do que palavras — sao praticas diarias que transformam nossa organizacao.", alignment: "center", headingLevel: "h2" } },
        { id: bid(), type: "course-carousel", props: { title: "Diversidade e Inclusao", description: "Construa equipes verdadeiramente diversas", layout: "carousel", source: "manual", courseIds: [] } },
        { id: bid(), type: "course-carousel", props: { title: "Saude Mental e Bem-estar", description: "Cuide de voce e da sua equipe", layout: "carousel", source: "manual", courseIds: [] } },
        { id: bid(), type: "testimonials", props: { title: "Vozes da nossa cultura", items: [{ name: "Gabriela Nunes", role: "Embaixadora D&I", text: "Aqui eu posso ser quem eu sou. Isso muda tudo.", avatar: "GN" }, { name: "Cristina Melo", role: "Psicologa Organizacional", text: "Os programas de bem-estar impactaram positivamente toda a equipe.", avatar: "CM" }] } },
      ],
    },
  },
]

/** Apenas templates aplicáveis à página inicial da universidade. */
export function getUniversityTemplates(): StudioTemplate[] {
  return STUDIO_TEMPLATES.filter((t) => t.scope === "university")
}

/** Templates de academia (exclui os de universidade). */
export function getAcademyTemplates(): StudioTemplate[] {
  return STUDIO_TEMPLATES.filter((t) => t.scope !== "university")
}

export function getTemplateById(id: string): StudioTemplate | undefined {
  return STUDIO_TEMPLATES.find((t) => t.id === id)
}
