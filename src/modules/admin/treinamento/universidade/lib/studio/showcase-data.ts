import { type Academy } from '../academy-data'
import { getAcademyLibrary } from './academy-library'

export const SHOWCASE_ITEMS = [
  {
    id: "lideranca",
    sidebarLabel: "Liderança",
    academyLabel: "ACADEMIA DE LIDERANÇA",
    name: "Liderança Estratégica",
    role: "Gestão e Alta Performance",
    image: "/images/academy-lideranca.jpg",
    tasks: ["Tomada de decisão estratégica", "Gestão de equipes de alta performance", "Comunicação executiva e influência"],
    stats: [
      { value: "12",   label: "conteúdos" },
      { value: "48h",  label: "carga horária" },
      { value: "2.3K", label: "inscritos ativos" },
    ],
    slug: "lideranca",
  },
  {
    id: "vendas",
    sidebarLabel: "Vendas",
    academyLabel: "ACADEMIA DE VENDAS",
    name: "Vendas Consultivas",
    role: "Prospecção e Fechamento",
    image: "/images/academy-vendas.jpg",
    tasks: ["Negociação e venda consultiva", "Prospecção e qualificação de leads", "Fechamento e gestão de pós-venda"],
    stats: [
      { value: "15",   label: "conteúdos" },
      { value: "60h",  label: "carga horária" },
      { value: "5.1K", label: "inscritos ativos" },
    ],
    slug: "vendedores",
  },
  {
    id: "tecnologia",
    sidebarLabel: "Tecnologia",
    academyLabel: "ACADEMIA DE TECNOLOGIA",
    name: "Inovação Digital",
    role: "IA e Transformação Digital",
    image: "/images/academy-tech.jpg",
    tasks: ["IA aplicada aos negócios", "Design thinking e prototipagem", "Transformação e cultura digital"],
    stats: [
      { value: "9",    label: "conteúdos" },
      { value: "36h",  label: "carga horária" },
      { value: "2.1K", label: "inscritos ativos" },
    ],
    slug: "inovacao",
  },
  {
    id: "pessoas",
    sidebarLabel: "Pessoas",
    academyLabel: "ACADEMIA DE PESSOAS",
    name: "Gestão de Talentos",
    role: "RH e Cultura Organizacional",
    image: "/images/academy-rh.jpg",
    tasks: ["Recrutamento e seleção de talentos", "Onboarding e retenção eficaz", "Gestão de desempenho e feedback"],
    stats: [
      { value: "13",   label: "conteúdos" },
      { value: "52h",  label: "carga horária" },
      { value: "2.8K", label: "inscritos ativos" },
    ],
    slug: "recursos-humanos",
  },
  {
    id: "financas",
    sidebarLabel: "Finanças",
    academyLabel: "ACADEMIA DE FINANÇAS",
    name: "Gestão Financeira",
    role: "Controladoria e Investimentos",
    image: "/images/academy-financas.jpg",
    tasks: ["KPIs, OKRs e métricas financeiras", "Orçamento e planejamento empresarial", "Análise de investimentos e DRE"],
    stats: [
      { value: "11",   label: "conteúdos" },
      { value: "44h",  label: "carga horária" },
      { value: "1.8K", label: "inscritos ativos" },
    ],
    slug: "financas",
  },
  {
    id: "comunicacao",
    sidebarLabel: "Comunicação",
    academyLabel: "ACADEMIA DE COMUNICAÇÃO",
    name: "Comunicação Estratégica",
    role: "Oratória e Storytelling",
    image: "/images/academy-comunicacao.jpg",
    tasks: ["Oratória e apresentações de impacto", "Storytelling corporativo", "Comunicação assertiva e influência"],
    stats: [
      { value: "7",    label: "conteúdos" },
      { value: "28h",  label: "carga horária" },
      { value: "4.5K", label: "inscritos ativos" },
    ],
    slug: "comunicacao",
  },
  {
    id: "marketing",
    sidebarLabel: "Marketing",
    academyLabel: "ACADEMIA DE MARKETING",
    name: "Marketing Digital",
    role: "Growth e Branding",
    image: "/images/academy-marketing.jpg",
    tasks: ["Marketing digital e SEO", "Branding e identidade de marca", "Growth hacking e analytics"],
    stats: [
      { value: "10",   label: "conteúdos" },
      { value: "40h",  label: "carga horária" },
      { value: "3.2K", label: "inscritos ativos" },
    ],
    slug: "marketing",
  },
]

function formatShowcaseCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`
  return String(n)
}

function academyToShowcaseSource(a: Academy): (typeof SHOWCASE_ITEMS)[number] {
  return {
    id: `academy:${a.id}`,
    sidebarLabel: a.name,
    academyLabel: `ACADEMIA DE ${a.name.toUpperCase()}`,
    name: a.name,
    role: a.shortDescription,
    image: a.thumbnail,
    tasks: a.tags.slice(0, 3),
    stats: [
      { value: String(a.courseCount), label: "conteúdos" },
      { value: `${a.totalHours}h`, label: "carga horária" },
      { value: formatShowcaseCount(a.enrolledCount), label: "inscritos ativos" },
    ],
    slug: a.slug,
  }
}

export function resolveShowcaseSource(
  id: string,
  library = getAcademyLibrary(),
): (typeof SHOWCASE_ITEMS)[number] | null {
  if (id.startsWith('academy:')) {
    const academy = library.find((item) => item.id === id.slice('academy:'.length))
    return academy ? academyToShowcaseSource(academy) : null
  }
  const fromCatalog = SHOWCASE_ITEMS.find((s) => s.id === id || s.slug === id)
  if (fromCatalog) {
    const academy = library.find((item) => item.slug === fromCatalog.slug)
    if (!academy) return null
    return { ...fromCatalog, image: academy.thumbnail }
  }
  const academy = library.find((a) => a.id === id || a.slug === id)
  return academy ? academyToShowcaseSource(academy) : null
}
