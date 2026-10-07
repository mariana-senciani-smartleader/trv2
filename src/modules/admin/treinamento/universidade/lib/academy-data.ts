export interface Academy {
  id: string
  slug: string
  name: string
  shortDescription: string
  description: string
  thumbnail: string
  courseCount: number
  totalHours: number
  enrolledCount: number
  color: string
  icon: string
  tags: string[]
  category: string
  /** Conteúdo obrigatório pela empresa — exibe badge dedicada no card. */
  isMandatory?: boolean
}

export interface AcademyCategory {
  id: string
  name: string
  description: string
}

export const academyCategories: AcademyCategory[] = [
  { id: "recomendada", name: "Feita para voce", description: "Academias recomendadas com base no seu perfil e historico" },
  { id: "lideranca-gestao", name: "Academia de Lideranca e Gestao", description: "Desenvolva habilidades de lider e gestor" },
  { id: "comercial", name: "Academia de Comercial e Varejo", description: "Vendas, atendimento e experiencia do cliente" },
  { id: "tech-inovacao", name: "Academia de Tecnologia e Inovacao", description: "Transformacao digital e ferramentas do futuro" },
  { id: "pessoas-cultura", name: "Academia de Pessoas e Cultura", description: "RH, diversidade e bem-estar" },
  { id: "operacoes", name: "Academia de Operacoes e Processos", description: "Logistica, compliance e eficiencia" },
  { id: "continue", name: "Continue aprendendo", description: "Retome de onde voce parou" },
]

export const academies: Academy[] = [
  {
    id: "1",
    slug: "lideranca",
    name: "Lideranca",
    shortDescription: "Inspire equipes e transforme resultados",
    description: "Desenvolva as competencias essenciais de lideranca para inspirar equipes, tomar decisoes estrategicas e construir uma cultura de alto desempenho.",
    thumbnail: "/images/academy-lideranca.jpg",
    courseCount: 12,
    totalHours: 48,
    enrolledCount: 2340,
    color: "from-amber-500/80 to-orange-600/80",
    icon: "Crown",
    tags: ["lideranca", "gestao", "estrategia"],
    category: "lideranca-gestao",
  },
  {
    id: "2",
    slug: "joias",
    name: "Joias",
    shortDescription: "Excelencia no mercado de luxo",
    description: "Domine as tecnicas de venda consultiva, gemologia basica e atendimento premium para o segmento de joias e acessorios de luxo.",
    thumbnail: "/images/academy-joias.jpg",
    courseCount: 8,
    totalHours: 32,
    enrolledCount: 890,
    color: "from-yellow-500/80 to-amber-600/80",
    icon: "Gem",
    tags: ["joias", "luxo", "venda consultiva"],
    category: "comercial",
  },
  {
    id: "3",
    slug: "vendedores",
    name: "Vendedores",
    shortDescription: "Supere metas e conquiste clientes",
    description: "Programa completo de capacitacao em vendas: prospecao, negociacao, fechamento e pos-venda para vendedores de alta performance.",
    thumbnail: "/images/academy-vendas.jpg",
    courseCount: 15,
    totalHours: 60,
    enrolledCount: 5120,
    color: "from-emerald-500/80 to-green-600/80",
    icon: "TrendingUp",
    tags: ["vendas", "negociacao", "prospecao"],
    category: "comercial",
  },
  {
    id: "4",
    slug: "performance",
    name: "Performance",
    shortDescription: "Maximize resultados com dados",
    description: "Aprenda a definir KPIs, OKRs e metricas de performance para acompanhar, medir e acelerar os resultados individuais e da equipe.",
    thumbnail: "/images/academy-performance.jpg",
    courseCount: 10,
    totalHours: 40,
    enrolledCount: 3200,
    color: "from-blue-500/80 to-indigo-600/80",
    icon: "Gauge",
    tags: ["performance", "KPIs", "OKRs"],
    category: "lideranca-gestao",
  },
  {
    id: "5",
    slug: "inovacao",
    name: "Inovacao",
    shortDescription: "Lidere a transformacao digital",
    description: "Explore tecnologias emergentes, design thinking e metodologias de inovacao para transformar o mercado e criar vantagem competitiva.",
    thumbnail: "/images/academy-inovacao.jpg",
    courseCount: 9,
    totalHours: 36,
    enrolledCount: 2100,
    color: "from-violet-500/80 to-purple-600/80",
    icon: "Lightbulb",
    tags: ["inovacao", "transformacao digital", "design thinking"],
    category: "tech-inovacao",
  },
  {
    id: "6",
    slug: "comunicacao",
    name: "Comunicacao",
    shortDescription: "Comunique com impacto e clareza",
    description: "Aprenda oratoria, storytelling corporativo e comunicacao estrategica para engajar audiencias e influenciar decisoes.",
    thumbnail: "/images/academy-comunicacao.jpg",
    courseCount: 7,
    totalHours: 28,
    enrolledCount: 4500,
    color: "from-cyan-500/80 to-teal-600/80",
    icon: "MessageCircle",
    tags: ["comunicacao", "oratoria", "storytelling"],
    category: "lideranca-gestao",
  },
  {
    id: "7",
    slug: "financas",
    name: "Financas",
    shortDescription: "Domine a gestao financeira",
    description: "Fundamentos de financas corporativas, analise de investimentos, orcamento e planejamento financeiro para gestores nao-financeiros.",
    thumbnail: "/images/academy-financas.jpg",
    courseCount: 11,
    totalHours: 44,
    enrolledCount: 1800,
    color: "from-green-500/80 to-emerald-600/80",
    icon: "DollarSign",
    tags: ["financas", "orcamento", "investimentos"],
    category: "operacoes",
  },
  {
    id: "8",
    slug: "recursos-humanos",
    name: "RH",
    shortDescription: "Gestao estrategica de pessoas",
    description: "Recrutamento, onboarding, desenvolvimento, retencao e gestao de talentos com as melhores praticas de recursos humanos modernos.",
    thumbnail: "/images/academy-rh.jpg",
    courseCount: 13,
    totalHours: 52,
    enrolledCount: 2800,
    color: "from-pink-500/80 to-rose-600/80",
    icon: "Users",
    tags: ["RH", "recrutamento", "gestao de talentos"],
    category: "pessoas-cultura",
  },
  {
    id: "9",
    slug: "marketing",
    name: "Marketing",
    shortDescription: "Estrategias que geram resultado",
    description: "Marketing digital, branding, growth hacking, content marketing e analytics para profissionais que buscam resultados mensuraveis.",
    thumbnail: "/images/academy-marketing.jpg",
    courseCount: 14,
    totalHours: 56,
    enrolledCount: 3900,
    color: "from-fuchsia-500/80 to-pink-600/80",
    icon: "Megaphone",
    tags: ["marketing", "digital", "branding"],
    category: "comercial",
  },
  {
    id: "10",
    slug: "tecnologia",
    name: "Tecnologia",
    shortDescription: "Domine as ferramentas do futuro",
    description: "Fundamentos de programacao, cloud computing, ciberseguranca e IA aplicada para profissionais que precisam entender tecnologia.",
    thumbnail: "/images/academy-tech.jpg",
    courseCount: 16,
    totalHours: 64,
    enrolledCount: 4200,
    color: "from-sky-500/80 to-blue-600/80",
    icon: "Code",
    tags: ["tecnologia", "programacao", "IA"],
    category: "tech-inovacao",
  },
  {
    id: "11",
    slug: "diversidade",
    name: "Diversidade",
    shortDescription: "Inclusao que gera inovacao",
    description: "Vieses inconscientes, lideranca inclusiva, equidade e pertencimento para construir organizacoes verdadeiramente diversas.",
    thumbnail: "/images/academy-diversidade.jpg",
    courseCount: 6,
    totalHours: 24,
    enrolledCount: 3100,
    color: "from-orange-500/80 to-red-600/80",
    icon: "Heart",
    tags: ["diversidade", "inclusao", "equidade"],
    category: "pessoas-cultura",
  },
  {
    id: "12",
    slug: "saude-bem-estar",
    name: "Bem-estar",
    shortDescription: "Saude mental e produtividade",
    description: "Prevencao de burnout, gestao de estresse, mindfulness e qualidade de vida para equipes mais saudaveis e produtivas.",
    thumbnail: "/images/academy-saude.jpg",
    courseCount: 8,
    totalHours: 32,
    enrolledCount: 5600,
    color: "from-lime-500/80 to-green-600/80",
    icon: "HeartPulse",
    tags: ["saude", "bem-estar", "mindfulness"],
    category: "pessoas-cultura",
  },
  {
    id: "13",
    slug: "atendimento",
    name: "Atendimento",
    shortDescription: "Experiencia do cliente excepcional",
    description: "Customer success, atendimento omnichannel, gestao de reclamacoes e encantamento do cliente para elevar o NPS da organizacao.",
    thumbnail: "/images/academy-atendimento.jpg",
    courseCount: 9,
    totalHours: 36,
    enrolledCount: 4800,
    color: "from-teal-500/80 to-cyan-600/80",
    icon: "Headphones",
    tags: ["atendimento", "customer success", "NPS"],
    category: "comercial",
  },
  {
    id: "14",
    slug: "logistica",
    name: "Logistica",
    shortDescription: "Eficiencia na cadeia de valor",
    description: "Supply chain management, gestao de estoques, logistica reversa e otimizacao de processos para uma operacao eficiente.",
    thumbnail: "/images/academy-logistica.jpg",
    courseCount: 7,
    totalHours: 28,
    enrolledCount: 1500,
    color: "from-amber-500/80 to-yellow-600/80",
    icon: "Truck",
    tags: ["logistica", "supply chain", "operacoes"],
    category: "operacoes",
  },
  {
    id: "15",
    slug: "compliance",
    name: "Compliance",
    shortDescription: "Etica e governanca corporativa",
    description: "LGPD, etica empresarial, governanca corporativa, prevencao a fraudes e conformidade regulatoria para uma empresa integra.",
    thumbnail: "/images/academy-compliance.jpg",
    courseCount: 10,
    totalHours: 40,
    enrolledCount: 2600,
    color: "from-slate-500/80 to-gray-600/80",
    icon: "Shield",
    tags: ["compliance", "etica", "LGPD"],
    category: "operacoes",
  },
]

/**
 * Mock da home: trilhas/academias obrigatórias (prioridade na página principal).
 * `category: "obrigatorio-home"` não entra em getAcademiesByCategory — só nesta seção.
 */
export const mandatoryHomeAcademies: Academy[] = [
  {
    id: "mandatory-home-lgpd",
    slug: "compliance",
    name: "Compliance & LGPD",
    shortDescription: "Obrigatório: privacidade, ética e governança",
    description:
      "Programa corporativo obrigatório: LGPD, código de ética, prevenção a fraudes e trilhas de governança alinhadas ao compliance da empresa.",
    thumbnail: "/images/academy-compliance.jpg",
    courseCount: 10,
    totalHours: 40,
    enrolledCount: 2600,
    color: "from-slate-500/80 to-gray-600/80",
    icon: "Shield",
    tags: ["compliance", "LGPD", "obrigatorio"],
    category: "obrigatorio-home",
    isMandatory: true,
  },
  {
    id: "mandatory-home-seg-info",
    slug: "tecnologia",
    name: "Segurança da informação",
    shortDescription: "Obrigatório: proteção de dados e boas práticas",
    description:
      "Capacitação mandatória em phishing, senhas, classificação de dados, uso seguro de nuvem e incidentes — baseline de segurança para todos.",
    thumbnail: "/images/academy-tech.jpg",
    courseCount: 16,
    totalHours: 64,
    enrolledCount: 4200,
    color: "from-sky-500/80 to-blue-600/80",
    icon: "Shield",
    tags: ["seguranca", "dados", "obrigatorio"],
    category: "obrigatorio-home",
    isMandatory: true,
  },
  {
    id: "mandatory-home-div",
    slug: "diversidade",
    name: "Diversidade e inclusão",
    shortDescription: "Obrigatório: cultura inclusiva no trabalho",
    description:
      "Trilha obrigatória sobre vieses inconscientes, equidade, acessibilidade e comportamento respeitoso — requisito de RH e cultura organizacional.",
    thumbnail: "/images/academy-diversidade.jpg",
    courseCount: 6,
    totalHours: 24,
    enrolledCount: 3100,
    color: "from-orange-500/80 to-red-600/80",
    icon: "Heart",
    tags: ["diversidade", "inclusao", "obrigatorio"],
    category: "obrigatorio-home",
    isMandatory: true,
  },
]

// Helper: get academies by category -- always returns enough to fill a wide row
export function getAcademiesByCategory(categoryId: string): Academy[] {
  const MIN_ROW_SIZE = 7

  if (categoryId === "recomendada") {
    // Mix from several categories so "Feita para você" doesn't repeat the same cards as "Academia de Liderança e Gestão"
    return [academies[1], academies[2], academies[4], academies[5], academies[7], academies[9], academies[10]]
  }
  if (categoryId === "continue") {
    return [academies[0], academies[2], academies[7], academies[4], academies[10]]
  }

  const primary = academies.filter((a) => a.category === categoryId)
  if (primary.length >= MIN_ROW_SIZE) return primary

  // Pad with items from other categories to fill the row
  const usedIds = new Set(primary.map((a) => a.id))
  const fillers = academies.filter((a) => !usedIds.has(a.id))
  const padded = [...primary]
  for (let i = 0; padded.length < MIN_ROW_SIZE && i < fillers.length; i++) {
    padded.push(fillers[i])
  }
  return padded
}

// ─── Alife Nino: company-specific overrides ───

export const alifeCategories: AcademyCategory[] = [
  { id: "recomendada", name: "Feita para voce", description: "Academias recomendadas com base no seu perfil e historico" },
  { id: "lideranca-gestao", name: "Academia de Gestao de Restaurantes e Hospitalidade", description: "Desenvolva habilidades de gestao para bares e restaurantes" },
  { id: "comercial", name: "Academia de Vendas e Experiencia do Cliente", description: "Atendimento, vendas e encantamento do cliente" },
  { id: "tech-inovacao", name: "Academia de Inovacao e Tecnologia na Gastronomia", description: "Transformacao digital e ferramentas para o setor gastronomico" },
  { id: "pessoas-cultura", name: "Academia de Pessoas, Cultura e Bem-estar", description: "Gestao de equipes, diversidade e saude no trabalho" },
  { id: "operacoes", name: "Academia de Operacoes, Seguranca Alimentar e Processos", description: "Logistica, compliance e boas praticas alimentares" },
  { id: "continue", name: "Continue aprendendo", description: "Retome de onde voce parou" },
]

export const alifeAcademies: Academy[] = [
  { id: "a1", slug: "gestao-restaurantes", name: "Gestao de Restaurantes", shortDescription: "Lidere equipes e operacoes com excelencia", description: "Desenvolva as competencias essenciais de gestao para liderar equipes, coordenar operacoes e construir uma cultura de excelencia em bares e restaurantes.", thumbnail: "/images/academy-gestao-restaurantes.jpg", courseCount: 12, totalHours: 48, enrolledCount: 2340, color: "from-amber-500/80 to-orange-600/80", icon: "Crown", tags: ["gestao", "restaurantes", "hospitalidade"], category: "lideranca-gestao" },
  { id: "a2", slug: "culinaria-italiana", name: "Culinaria Italiana", shortDescription: "Domine as tecnicas classicas da cozinha italiana", description: "Aprenda as tecnicas tradicionais da culinaria italiana: massas frescas, molhos classicos, antipasti e sobremesas que encantam paladares.", thumbnail: "/images/academy-culinaria-italiana.jpg", courseCount: 8, totalHours: 32, enrolledCount: 890, color: "from-yellow-500/80 to-amber-600/80", icon: "Gem", tags: ["culinaria", "italiana", "gastronomia"], category: "comercial" },
  { id: "a3", slug: "atendimento-vendas", name: "Atendimento e Vendas", shortDescription: "Tecnicas de upselling e excelencia no salao", description: "Programa completo de capacitacao em atendimento e vendas: upselling, sugestao de harmonizacoes, fechamento de conta e pos-experiencia para times de salao.", thumbnail: "/images/academy-atendimento-vendas.jpg", courseCount: 15, totalHours: 60, enrolledCount: 5120, color: "from-emerald-500/80 to-green-600/80", icon: "TrendingUp", tags: ["atendimento", "vendas", "upselling"], category: "comercial" },
  { id: "a4", slug: "alta-performance", name: "Alta Performance na Cozinha", shortDescription: "Maximize a eficiencia e qualidade dos pratos", description: "Aprenda a otimizar fluxos de trabalho na cozinha, definir padroes de qualidade, gerenciar mise en place e acelerar a producao sem perder excelencia.", thumbnail: "/images/academy-alta-performance.jpg", courseCount: 10, totalHours: 40, enrolledCount: 3200, color: "from-blue-500/80 to-indigo-600/80", icon: "Gauge", tags: ["performance", "cozinha", "eficiencia"], category: "lideranca-gestao" },
  { id: "a5", slug: "inovacao-gastronomica", name: "Inovacao Gastronomica", shortDescription: "Tendencias e criatividade na culinaria", description: "Explore tendencias gastronomicas, gastronomia molecular, novas tecnicas de coccao e apresentacao criativa para surpreender e inovar no menu.", thumbnail: "/images/academy-inovacao-gastronomica.jpg", courseCount: 9, totalHours: 36, enrolledCount: 2100, color: "from-violet-500/80 to-purple-600/80", icon: "Lightbulb", tags: ["inovacao", "gastronomia", "criatividade"], category: "tech-inovacao" },
  { id: "a6", slug: "comunicacao-hospitalidade", name: "Comunicacao e Hospitalidade", shortDescription: "Comunique com empatia e encante o cliente", description: "Aprenda comunicacao assertiva, linguagem corporal, gestao de conflitos e tecnicas de hospitalidade para criar experiencias memoraveis.", thumbnail: "/images/academy-comunicacao-hospitalidade.jpg", courseCount: 7, totalHours: 28, enrolledCount: 4500, color: "from-cyan-500/80 to-teal-600/80", icon: "MessageCircle", tags: ["comunicacao", "hospitalidade", "atendimento"], category: "lideranca-gestao" },
  { id: "a7", slug: "gestao-financeira", name: "Gestao Financeira", shortDescription: "Controle de custos e rentabilidade no food service", description: "Fundamentos de gestao financeira para restaurantes: CMV, precificacao de cardapio, controle de custos, fluxo de caixa e rentabilidade no food service.", thumbnail: "/images/academy-gestao-financeira.jpg", courseCount: 11, totalHours: 44, enrolledCount: 1800, color: "from-green-500/80 to-emerald-600/80", icon: "DollarSign", tags: ["financas", "custos", "food service"], category: "operacoes" },
  { id: "a8", slug: "gestao-pessoas-ab", name: "Gestao de Pessoas em A&B", shortDescription: "Recrutamento, retencao e desenvolvimento de talentos", description: "Recrutamento, onboarding, desenvolvimento, retencao e gestao de talentos com as melhores praticas para equipes de alimentos e bebidas.", thumbnail: "/images/academy-gestao-pessoas.jpg", courseCount: 13, totalHours: 52, enrolledCount: 2800, color: "from-pink-500/80 to-rose-600/80", icon: "Users", tags: ["gestao de pessoas", "A&B", "talentos"], category: "pessoas-cultura" },
  { id: "a9", slug: "marketing-restaurantes", name: "Marketing para Restaurantes", shortDescription: "Estrategias digitais que lotam mesas", description: "Marketing digital para restaurantes: fotografia de comida, redes sociais, influenciadores, Google Meu Negocio e estrategias que lotam mesas.", thumbnail: "/images/academy-marketing-restaurantes.jpg", courseCount: 14, totalHours: 56, enrolledCount: 3900, color: "from-fuchsia-500/80 to-pink-600/80", icon: "Megaphone", tags: ["marketing", "restaurantes", "digital"], category: "comercial" },
  { id: "a10", slug: "tecnologia-gastronomia", name: "Tecnologia para Gastronomia", shortDescription: "Domine as ferramentas digitais do setor", description: "Sistemas de gestao, PDV, delivery apps, reservas online, IA aplicada e ferramentas digitais essenciais para o setor gastronomico moderno.", thumbnail: "/images/academy-tech-gastronomia.jpg", courseCount: 16, totalHours: 64, enrolledCount: 4200, color: "from-sky-500/80 to-blue-600/80", icon: "Code", tags: ["tecnologia", "gastronomia", "digital"], category: "tech-inovacao" },
  { id: "a11", slug: "diversidade-inclusao", name: "Diversidade e Inclusao", shortDescription: "Construa equipes diversas e inovadoras", description: "Vieses inconscientes, lideranca inclusiva, equidade e pertencimento para construir equipes de cozinha e salao verdadeiramente diversas e criativas.", thumbnail: "/images/academy-diversidade-inclusao.jpg", courseCount: 6, totalHours: 24, enrolledCount: 3100, color: "from-orange-500/80 to-red-600/80", icon: "Heart", tags: ["diversidade", "inclusao", "equidade"], category: "pessoas-cultura" },
  { id: "a12", slug: "bem-estar-saude", name: "Bem-estar e Saude no Trabalho", shortDescription: "Saude fisica e mental para equipes de A&B", description: "Prevencao de burnout, gestao de estresse, ergonomia na cozinha e qualidade de vida para equipes de alimentos e bebidas mais saudaveis e produtivas.", thumbnail: "/images/academy-bem-estar-trabalho.jpg", courseCount: 8, totalHours: 32, enrolledCount: 5600, color: "from-lime-500/80 to-green-600/80", icon: "HeartPulse", tags: ["saude", "bem-estar", "A&B"], category: "pessoas-cultura" },
  { id: "a13", slug: "experiencia-cliente", name: "Experiencia do Cliente", shortDescription: "Crie momentos inesqueciveis para cada cliente", description: "Jornada do cliente, gestao de reclamacoes, encantamento e momentos especiais para elevar a experiencia gastronomica e fidelizar clientes.", thumbnail: "/images/academy-experiencia-cliente.jpg", courseCount: 9, totalHours: 36, enrolledCount: 4800, color: "from-teal-500/80 to-cyan-600/80", icon: "Headphones", tags: ["experiencia", "cliente", "encantamento"], category: "comercial" },
  { id: "a14", slug: "estoque-fornecedores", name: "Gestao de Estoque e Fornecedores", shortDescription: "Eficiencia na cadeia de suprimentos alimentares", description: "Gestao de estoques, relacionamento com fornecedores, controle de validade, FIFO e otimizacao da cadeia de suprimentos para restaurantes.", thumbnail: "/images/academy-estoque-fornecedores.jpg", courseCount: 7, totalHours: 28, enrolledCount: 1500, color: "from-amber-500/80 to-yellow-600/80", icon: "Truck", tags: ["estoque", "fornecedores", "suprimentos"], category: "operacoes" },
  { id: "a15", slug: "seguranca-alimentar", name: "Seguranca Alimentar", shortDescription: "HACCP, boas praticas e legislacao sanitaria", description: "HACCP, boas praticas de manipulacao, legislacao sanitaria ANVISA, controle de temperatura e higiene para garantir a seguranca dos alimentos.", thumbnail: "/images/academy-seguranca-alimentar.jpg", courseCount: 10, totalHours: 40, enrolledCount: 2600, color: "from-slate-500/80 to-gray-600/80", icon: "Shield", tags: ["seguranca alimentar", "HACCP", "ANVISA"], category: "operacoes" },
]

export function getAlifeAcademiesByCategory(categoryId: string): Academy[] {
  const MIN_ROW_SIZE = 7
  if (categoryId === "recomendada") {
    return [alifeAcademies[0], alifeAcademies[3], alifeAcademies[5], alifeAcademies[9], alifeAcademies[4], alifeAcademies[8], alifeAcademies[11]]
  }
  if (categoryId === "continue") {
    return [alifeAcademies[0], alifeAcademies[2], alifeAcademies[7], alifeAcademies[4], alifeAcademies[10]]
  }
  const primary = alifeAcademies.filter((a) => a.category === categoryId)
  if (primary.length >= MIN_ROW_SIZE) return primary
  const usedIds = new Set(primary.map((a) => a.id))
  const fillers = alifeAcademies.filter((a) => !usedIds.has(a.id))
  const padded = [...primary]
  for (let i = 0; padded.length < MIN_ROW_SIZE && i < fillers.length; i++) {
    padded.push(fillers[i])
  }
  return padded
}

// ─── Alvarez & Marsal: company-specific overrides ───

export const amCategories: AcademyCategory[] = [
  { id: "recomendada", name: "Feita para voce", description: "Trilhas recomendadas com base no seu perfil e area de atuacao" },
  { id: "lideranca-gestao", name: "Academia de Lideranca e Gestao Executiva", description: "Desenvolva habilidades de lideranca para cenarios de alta complexidade" },
  { id: "comercial", name: "Academia de Corporate Performance e Transacoes", description: "Reestruturacao, turnaround e performance corporativa" },
  { id: "tech-inovacao", name: "Academia de Digital e Tecnologia", description: "IA, transformacao digital e inovacao aplicada a consultoria" },
  { id: "pessoas-cultura", name: "Academia de Pessoas, Cultura e Desenvolvimento", description: "Gestao de talentos, diversidade e bem-estar" },
  { id: "operacoes", name: "Academia de Regulatorio, Compliance e Risco", description: "Governanca, compliance, disputas e investigacoes" },
  { id: "continue", name: "Continue aprendendo", description: "Retome de onde voce parou" },
]

export const amAcademies: Academy[] = [
  { id: "am1", slug: "restructuring-turnaround", name: "Reestruturacao e Turnaround", shortDescription: "Lidere transformacoes em cenarios criticos", description: "Desenvolva competencias em reestruturacao financeira, turnaround operacional e gestao de crises para reverter cenarios de distress corporativo.", thumbnail: "/images/academy-lideranca.jpg", courseCount: 14, totalHours: 56, enrolledCount: 3200, color: "from-blue-700/80 to-indigo-800/80", icon: "Crown", tags: ["reestruturacao", "turnaround", "gestao de crise"], category: "comercial" },
  { id: "am2", slug: "corporate-performance", name: "Performance Corporativa", shortDescription: "Maximize resultados e valor empresarial", description: "Corporate Performance Improvement: diagnostico, otimizacao de custos, EBITDA enhancement e aceleracao de resultados em grandes corporacoes.", thumbnail: "/images/academy-performance.jpg", courseCount: 12, totalHours: 48, enrolledCount: 2800, color: "from-slate-600/80 to-gray-700/80", icon: "Gauge", tags: ["CPI", "EBITDA", "otimizacao"], category: "comercial" },
  { id: "am3", slug: "transactions-advisory", name: "Transacoes e M&A", shortDescription: "Due diligence e assessoria em transacoes", description: "Due diligence financeira, modelagem de transacoes, integracao pos-aquisicao (PMI) e assessoria em fusoes e aquisicoes para criacao de valor.", thumbnail: "/images/academy-financas.jpg", courseCount: 10, totalHours: 40, enrolledCount: 2100, color: "from-emerald-600/80 to-teal-700/80", icon: "TrendingUp", tags: ["M&A", "due diligence", "PMI"], category: "comercial" },
  { id: "am4", slug: "executive-leadership", name: "Lideranca Executiva", shortDescription: "Lideranca de alto impacto em consultoria", description: "Desenvolva habilidades de lideranca executiva: tomada de decisao sob pressao, gestao de stakeholders, comunicacao de impacto e governanca corporativa.", thumbnail: "/images/academy-comunicacao.jpg", courseCount: 11, totalHours: 44, enrolledCount: 3500, color: "from-amber-600/80 to-orange-700/80", icon: "Crown", tags: ["lideranca", "executivo", "governanca"], category: "lideranca-gestao" },
  { id: "am5", slug: "digital-transformation", name: "Transformacao Digital", shortDescription: "IA, dados e inovacao aplicada", description: "Estrategias de transformacao digital, IA aplicada a negocios, analytics avancado, automacao e inovacao tecnologica para consultores e gestores.", thumbnail: "/images/academy-inovacao.jpg", courseCount: 13, totalHours: 52, enrolledCount: 4100, color: "from-cyan-600/80 to-blue-700/80", icon: "Lightbulb", tags: ["digital", "IA", "transformacao"], category: "tech-inovacao" },
  { id: "am6", slug: "disputes-investigations", name: "Disputas e Investigacoes", shortDescription: "Pericia, compliance e investigacoes corporativas", description: "Disputes and Investigations: pericia contabil e financeira, compliance anticorrupcao, forensic accounting e gestao de litigios complexos.", thumbnail: "/images/academy-compliance.jpg", courseCount: 9, totalHours: 36, enrolledCount: 1900, color: "from-red-600/80 to-rose-700/80", icon: "Shield", tags: ["disputas", "investigacoes", "compliance"], category: "operacoes" },
  { id: "am7", slug: "regulatory-risk", name: "Regulatorio e Risco", shortDescription: "Navegue ambientes regulatorios complexos", description: "Regulatory & Risk Advisory: gestao de riscos, conformidade regulatoria, LGPD, sancoes internacionais e politicas de seguranca nacional.", thumbnail: "/images/academy-compliance.jpg", courseCount: 8, totalHours: 32, enrolledCount: 2400, color: "from-violet-600/80 to-purple-700/80", icon: "Shield", tags: ["regulatorio", "risco", "LGPD"], category: "operacoes" },
  { id: "am8", slug: "private-equity", name: "Private Equity", shortDescription: "Criacao de valor em portfolios PE", description: "Servicos de Private Equity: value creation plans, operational due diligence, portfolio company optimization e exit readiness.", thumbnail: "/images/academy-vendas.jpg", courseCount: 10, totalHours: 40, enrolledCount: 2600, color: "from-green-600/80 to-emerald-700/80", icon: "DollarSign", tags: ["private equity", "PE", "value creation"], category: "comercial" },
  { id: "am9", slug: "talent-culture", name: "Talentos e Cultura", shortDescription: "Gestao estrategica de capital humano", description: "Recrutamento de alto nivel, desenvolvimento de lideranca, gestao de talentos, diversidade e construcao de cultura organizacional de alta performance.", thumbnail: "/images/academy-rh.jpg", courseCount: 11, totalHours: 44, enrolledCount: 3000, color: "from-pink-600/80 to-rose-700/80", icon: "Users", tags: ["talentos", "cultura", "RH"], category: "pessoas-cultura" },
  { id: "am10", slug: "data-analytics", name: "Data & Analytics", shortDescription: "Decisoes baseadas em dados e IA", description: "Business intelligence, data science aplicada, dashboards executivos, machine learning e analytics avancado para suportar decisoes estrategicas.", thumbnail: "/images/academy-tech.jpg", courseCount: 15, totalHours: 60, enrolledCount: 3800, color: "from-sky-600/80 to-blue-700/80", icon: "Code", tags: ["data", "analytics", "IA"], category: "tech-inovacao" },
  { id: "am11", slug: "esg-sustainability", name: "ESG e Sustentabilidade", shortDescription: "Estrategias ambientais e de governanca", description: "Environmental, Social and Governance: estrategias de sustentabilidade, relatorios ESG, descarbonizacao e responsabilidade corporativa.", thumbnail: "/images/academy-diversidade.jpg", courseCount: 7, totalHours: 28, enrolledCount: 2200, color: "from-lime-600/80 to-green-700/80", icon: "Heart", tags: ["ESG", "sustentabilidade", "governanca"], category: "pessoas-cultura" },
  { id: "am12", slug: "financial-services", name: "Servicos Financeiros", shortDescription: "Consultoria para o setor financeiro", description: "Regulacao bancaria, gestao de riscos financeiros, fintech, compliance financeiro e transformacao do setor de servicos financeiros.", thumbnail: "/images/academy-financas.jpg", courseCount: 12, totalHours: 48, enrolledCount: 2900, color: "from-indigo-600/80 to-blue-700/80", icon: "DollarSign", tags: ["financeiro", "bancos", "fintech"], category: "lideranca-gestao" },
  { id: "am13", slug: "healthcare-advisory", name: "Healthcare e Life Sciences", shortDescription: "Consultoria para saude e farma", description: "Estrategia hospitalar, eficiencia operacional em saude, regulacao farmaceutica e transformacao do setor de healthcare.", thumbnail: "/images/academy-saude.jpg", courseCount: 9, totalHours: 36, enrolledCount: 1700, color: "from-teal-600/80 to-cyan-700/80", icon: "HeartPulse", tags: ["healthcare", "saude", "farma"], category: "lideranca-gestao" },
  { id: "am14", slug: "supply-chain", name: "Supply Chain e Operacoes", shortDescription: "Eficiencia e resiliencia na cadeia de valor", description: "Supply chain management, otimizacao logistica, procurement estrategico e operational excellence para organizacoes de grande porte.", thumbnail: "/images/academy-logistica.jpg", courseCount: 8, totalHours: 32, enrolledCount: 1600, color: "from-amber-600/80 to-yellow-700/80", icon: "Truck", tags: ["supply chain", "logistica", "operacoes"], category: "operacoes" },
  { id: "am15", slug: "communication-influence", name: "Comunicacao e Influencia", shortDescription: "Apresentacoes executivas e storytelling", description: "Comunicacao executiva, storytelling para consultores, apresentacoes de impacto, gestao de stakeholders e influencia em ambientes corporativos.", thumbnail: "/images/academy-comunicacao.jpg", courseCount: 7, totalHours: 28, enrolledCount: 4000, color: "from-fuchsia-600/80 to-pink-700/80", icon: "MessageCircle", tags: ["comunicacao", "apresentacoes", "influencia"], category: "pessoas-cultura" },
]

export function getAmAcademiesByCategory(categoryId: string): Academy[] {
  const MIN_ROW_SIZE = 7
  if (categoryId === "recomendada") {
    return [amAcademies[0], amAcademies[3], amAcademies[4], amAcademies[7], amAcademies[9], amAcademies[1], amAcademies[5]]
  }
  if (categoryId === "continue") {
    return [amAcademies[0], amAcademies[2], amAcademies[8], amAcademies[4], amAcademies[10]]
  }
  const primary = amAcademies.filter((a) => a.category === categoryId)
  if (primary.length >= MIN_ROW_SIZE) return primary
  const usedIds = new Set(primary.map((a) => a.id))
  const fillers = amAcademies.filter((a) => !usedIds.has(a.id))
  const padded = [...primary]
  for (let i = 0; padded.length < MIN_ROW_SIZE && i < fillers.length; i++) {
    padded.push(fillers[i])
  }
  return padded
}

// Company definitions
export interface Company {
  id: string
  name: string
  theme: string
  heroImage?: string
  logoText: string
  logoStyle?: string
  logoImage?: string
}

export const companies: Company[] = [
  { id: "smartleader", name: "Smartleader", theme: "default", logoText: "Smartleader", logoStyle: "font-bold text-foreground" },
  { id: "alife", name: "Alife", theme: "alife", heroImage: "/images/alife-hero.jpg", logoText: "ALIFE NINO", logoStyle: "font-light tracking-[0.15em] uppercase text-[#C9A96E]" },
  { id: "vivara", name: "Vivara", theme: "vivara", heroImage: "/images/vivara-hero.png", logoText: "VIVARA", logoStyle: "font-light tracking-[0.2em] uppercase text-foreground" },
  { id: "estapar", name: "Estapar", theme: "estapar", heroImage: "/images/estapar-hero.jpg", logoText: "ESTAPAR", logoStyle: "font-bold tracking-[0.15em] uppercase text-[#1A1A1A]", logoImage: "/images/estapar-logo.png" },
  { id: "consigaz", name: "Consigaz", theme: "consigaz", heroImage: "/images/consigaz-hero.jpg", logoText: "CONSIGAZ", logoStyle: "font-bold tracking-[0.08em] uppercase text-[#001B69]", logoImage: "/images/consigaz-logo.png" },
  { id: "aviva", name: "Aviva", theme: "aviva", heroImage: "/images/aviva-hero.jpg", logoText: "Aviva", logoStyle: "font-bold text-[#1E464D]", logoImage: "/images/aviva-logo.svg" },
  { id: "semparar", name: "Sem Parar", theme: "semparar", heroImage: "/images/semparar-hero.jpg", logoText: "SEM PARAR", logoStyle: "font-extrabold tracking-tight uppercase text-[#D60B52]", logoImage: "/images/semparar-logo.png" },
  { id: "amcor", name: "Amcor", theme: "amcor", heroImage: "/images/ancor-hero.jpg", logoText: "amcor", logoStyle: "font-bold lowercase text-[#00205B]", logoImage: "/images/amcor-logo.png" },
  { id: "torra-torra", name: "Torra Torra", theme: "torra", heroImage: "/images/torra-hero.jpg", logoText: "TORRA", logoStyle: "font-extrabold tracking-tight uppercase text-[#F05A22]", logoImage: "/images/torra-logo.png" },
  { id: "alvarez-marsal", name: "Alvarez & Marsal", theme: "am", heroImage: "/images/am-hero.jpg", logoText: "A&M", logoStyle: "font-bold tracking-tight text-[#002855]", logoImage: "/images/am-logo.png" },
  { id: "milkymoo", name: "Milky Moo", theme: "milkymoo", heroImage: "/images/milkymoo-hero.jpg", logoText: "MILKY MOO", logoStyle: "font-extrabold tracking-tight uppercase text-[#E91E8C]", logoImage: "/images/milkymoo-logo.png" },
  { id: "thyssenkrupp", name: "thyssenkrupp", theme: "thyssen", heroImage: "/images/thyssen-hero.jpg", logoText: "thyssenkrupp", logoStyle: "font-bold lowercase text-[#00A0E1]", logoImage: "/images/thyssen-logo.png" },
]

// ─── thyssenkrupp ───
export const thyssenCategories: AcademyCategory[] = [
  { id: "recomendada", name: "Feita para voce", description: "Trilhas recomendadas com base no seu perfil" },
  { id: "lideranca-gestao", name: "Academia de Lideranca e Gestao Industrial", description: "Lideranca para engenharia e tecnologia" },
  { id: "comercial", name: "Academia de Engenharia e Producao", description: "Siderurgia, automotivo, naval" },
  { id: "tech-inovacao", name: "Academia de Inovacao e Industria 4.0", description: "Automacao, IA, transformacao digital" },
  { id: "pessoas-cultura", name: "Academia de Pessoas e Sustentabilidade", description: "Talentos, seguranca industrial, ESG" },
  { id: "operacoes", name: "Academia de Operacoes e Compliance", description: "Supply chain, qualidade, compliance" },
  { id: "continue", name: "Continue aprendendo", description: "Retome de onde voce parou" },
]
export const thyssenAcademies: Academy[] = [
  { id: "tk1", slug: "engenharia-industrial", name: "Engenharia Industrial", shortDescription: "Fundamentos e excelencia em engenharia", description: "Processos de fabricacao, materiais e projetos industriais.", thumbnail: "/images/thyssen-thumb-1.jpg", courseCount: 14, totalHours: 56, enrolledCount: 3200, color: "from-blue-600/80 to-cyan-700/80", icon: "Crown", tags: ["engenharia", "industrial"], category: "comercial" },
  { id: "tk2", slug: "siderurgia", name: "Siderurgia e Metalurgia", shortDescription: "Ciencia do aco e dos metais", description: "Processos siderurgicos e metalurgia.", thumbnail: "/images/thyssen-thumb-2.jpg", courseCount: 12, totalHours: 48, enrolledCount: 2800, color: "from-amber-600/80 to-orange-700/80", icon: "Gem", tags: ["siderurgia", "aco"], category: "comercial" },
  { id: "tk3", slug: "automotivo", name: "Tecnologia Automotiva", shortDescription: "Veiculos do futuro", description: "Componentes automotivos e BILSTEIN.", thumbnail: "/images/thyssen-thumb-3.jpg", courseCount: 10, totalHours: 40, enrolledCount: 2100, color: "from-slate-600/80 to-gray-700/80", icon: "TrendingUp", tags: ["automotivo"], category: "comercial" },
  { id: "tk4", slug: "naval", name: "Construcao Naval", shortDescription: "Engenharia naval", description: "Fragatas e engenharia maritima.", thumbnail: "/images/thyssen-thumb-4.jpg", courseCount: 9, totalHours: 36, enrolledCount: 1500, color: "from-sky-600/80 to-blue-700/80", icon: "Gauge", tags: ["naval"], category: "comercial" },
  { id: "tk5", slug: "hidrogenio", name: "Hidrogenio Verde", shortDescription: "Descarbonizacao e energia limpa", description: "Eletrolise e transicao energetica.", thumbnail: "/images/thyssen-thumb-5.jpg", courseCount: 11, totalHours: 44, enrolledCount: 3500, color: "from-green-600/80 to-emerald-700/80", icon: "Lightbulb", tags: ["hidrogenio verde"], category: "tech-inovacao" },
  { id: "tk6", slug: "seguranca", name: "Seguranca Industrial", shortDescription: "Proteja vidas e operacoes", description: "NR-12, NR-13 e gestao de riscos.", thumbnail: "/images/thyssen-thumb-6.jpg", courseCount: 13, totalHours: 52, enrolledCount: 4800, color: "from-red-600/80 to-rose-700/80", icon: "Shield", tags: ["seguranca"], category: "pessoas-cultura" },
  { id: "tk7", slug: "lideranca-industria", name: "Lideranca na Industria", shortDescription: "Lidere equipes industriais", description: "Lideranca situacional e gestao.", thumbnail: "/images/thyssen-thumb-7.jpg", courseCount: 12, totalHours: 48, enrolledCount: 3800, color: "from-indigo-600/80 to-blue-700/80", icon: "Crown", tags: ["lideranca"], category: "lideranca-gestao" },
  { id: "tk8", slug: "projetos", name: "Gestao de Projetos", shortDescription: "Projetos complexos", description: "PMI e projetos EPC.", thumbnail: "/images/thyssen-thumb-8.jpg", courseCount: 10, totalHours: 40, enrolledCount: 2600, color: "from-violet-600/80 to-purple-700/80", icon: "Gauge", tags: ["projetos"], category: "lideranca-gestao" },
  { id: "tk9", slug: "industria40", name: "Automacao e Industria 4.0", shortDescription: "Smart factory", description: "IoT industrial e robotica.", thumbnail: "/images/thyssen-thumb-9.jpg", courseCount: 15, totalHours: 60, enrolledCount: 4200, color: "from-cyan-600/80 to-teal-700/80", icon: "Code", tags: ["automacao", "IoT"], category: "tech-inovacao" },
  { id: "tk10", slug: "supply-chain", name: "Cadeia de Suprimentos", shortDescription: "Logistica global", description: "Supply chain industrial.", thumbnail: "/images/thyssen-thumb-10.jpg", courseCount: 8, totalHours: 32, enrolledCount: 1900, color: "from-amber-600/80 to-yellow-700/80", icon: "Truck", tags: ["supply chain"], category: "operacoes" },
  { id: "tk11", slug: "qualidade", name: "Qualidade e Melhoria", shortDescription: "Six Sigma e Lean", description: "Lean Manufacturing e ISO 9001.", thumbnail: "/images/thyssen-thumb-11.jpg", courseCount: 11, totalHours: 44, enrolledCount: 3100, color: "from-emerald-600/80 to-green-700/80", icon: "Gauge", tags: ["qualidade", "Lean"], category: "operacoes" },
  { id: "tk12", slug: "energia", name: "Energia e Descarbonizacao", shortDescription: "Transicao energetica", description: "Eficiencia energetica e ESG.", thumbnail: "/images/thyssen-thumb-12.jpg", courseCount: 9, totalHours: 36, enrolledCount: 2400, color: "from-lime-600/80 to-green-700/80", icon: "HeartPulse", tags: ["energia", "ESG"], category: "pessoas-cultura" },
  { id: "tk13", slug: "compliance", name: "Compliance e Etica", shortDescription: "Governanca e conformidade", description: "Compliance industrial e LGPD.", thumbnail: "/images/thyssen-thumb-13.jpg", courseCount: 10, totalHours: 40, enrolledCount: 2700, color: "from-slate-600/80 to-gray-700/80", icon: "Shield", tags: ["compliance"], category: "operacoes" },
  { id: "tk14", slug: "pessoas", name: "Gestao de Pessoas", shortDescription: "Recrutamento e retencao", description: "Talentos na industria.", thumbnail: "/images/thyssen-thumb-14.jpg", courseCount: 12, totalHours: 48, enrolledCount: 3300, color: "from-pink-600/80 to-rose-700/80", icon: "Users", tags: ["pessoas"], category: "pessoas-cultura" },
  { id: "tk15", slug: "inovacao-digital", name: "Inovacao Digital", shortDescription: "Tecnologias emergentes", description: "IA, AR e transformacao digital.", thumbnail: "/images/thyssen-thumb-15.jpg", courseCount: 13, totalHours: 52, enrolledCount: 3600, color: "from-fuchsia-600/80 to-pink-700/80", icon: "Lightbulb", tags: ["inovacao", "IA"], category: "tech-inovacao" },
]
export function getThyssenAcademiesByCategory(categoryId: string): Academy[] {
  const MIN = 7
  if (categoryId === "recomendada") return [thyssenAcademies[0], thyssenAcademies[6], thyssenAcademies[4], thyssenAcademies[8], thyssenAcademies[3], thyssenAcademies[1], thyssenAcademies[11]]
  if (categoryId === "continue") return [thyssenAcademies[0], thyssenAcademies[4], thyssenAcademies[7], thyssenAcademies[5], thyssenAcademies[10]]
  const primary = thyssenAcademies.filter((a) => a.category === categoryId)
  if (primary.length >= MIN) return primary
  const usedIds = new Set(primary.map((a) => a.id))
  const fillers = thyssenAcademies.filter((a) => !usedIds.has(a.id))
  const padded = [...primary]
  for (let i = 0; padded.length < MIN && i < fillers.length; i++) padded.push(fillers[i])
  return padded
}

// ─── Company-specific thumbnail overrides ───
// Maps company theme → array of thumbnail URLs to cycle through on default academies

const vivaraThumbs = [
  "/images/vivara-thumb-1.jpg",
  "/images/vivara-thumb-2.jpg",
  "/images/vivara-thumb-3.jpg",
  "/images/vivara-thumb-4.jpg",
  "/images/vivara-thumb-5.jpg",
  "/images/vivara-thumb-6.jpg",
  "/images/vivara-thumb-7.jpg",
  "/images/vivara-thumb-8.jpg",
  "/images/vivara-thumb-9.jpg",
  "/images/vivara-thumb-10.jpg",
  "/images/vivara-thumb-11.jpg",
  "/images/vivara-thumb-12.jpg",
  "/images/vivara-thumb-13.jpg",
  "/images/vivara-thumb-14.jpg",
  "/images/vivara-thumb-15.jpg",
]

const estaparThumbs = [
  "/images/estapar-thumb-1.jpg",
  "/images/estapar-thumb-2.jpg",
  "/images/estapar-thumb-3.jpg",
  "/images/estapar-thumb-4.jpg",
  "/images/estapar-thumb-5.jpg",
  "/images/estapar-thumb-6.jpg",
  "/images/estapar-thumb-7.jpg",
  "/images/estapar-thumb-8.jpg",
  "/images/estapar-thumb-9.jpg",
  "/images/estapar-thumb-10.jpg",
  "/images/estapar-thumb-11.jpg",
  "/images/estapar-thumb-12.jpg",
  "/images/estapar-thumb-13.jpg",
  "/images/estapar-thumb-14.jpg",
  "/images/estapar-thumb-15.jpg",
]

const consigazThumbs = [
  "/images/consigaz-thumb-1.jpg",
  "/images/consigaz-thumb-2.jpg",
  "/images/consigaz-thumb-3.jpg",
  "/images/consigaz-thumb-4.jpg",
  "/images/consigaz-thumb-5.jpg",
  "/images/consigaz-thumb-6.jpg",
  "/images/consigaz-thumb-7.jpg",
  "/images/consigaz-thumb-8.jpg",
  "/images/consigaz-thumb-9.jpg",
  "/images/consigaz-thumb-10.jpg",
  "/images/consigaz-thumb-11.jpg",
  "/images/consigaz-thumb-12.jpg",
  "/images/consigaz-thumb-13.jpg",
  "/images/consigaz-thumb-14.jpg",
  "/images/consigaz-thumb-15.jpg",
]

const avivaThumbs = [
  "/images/aviva-thumb-1.jpg",
  "/images/aviva-thumb-2.jpg",
  "/images/aviva-thumb-3.jpg",
  "/images/aviva-thumb-4.jpg",
  "/images/aviva-thumb-5.jpg",
  "/images/aviva-thumb-6.jpg",
  "/images/aviva-thumb-7.jpg",
  "/images/aviva-thumb-8.jpg",
  "/images/aviva-thumb-9.jpg",
  "/images/aviva-thumb-10.jpg",
  "/images/aviva-thumb-11.jpg",
  "/images/aviva-thumb-12.jpg",
  "/images/aviva-thumb-13.jpg",
  "/images/aviva-thumb-14.jpg",
  "/images/aviva-thumb-15.jpg",
]

const semPararThumbs = [
  "/images/semparar-thumb-1.jpg",
  "/images/semparar-thumb-2.jpg",
  "/images/semparar-thumb-3.jpg",
  "/images/semparar-thumb-4.jpg",
  "/images/semparar-thumb-5.jpg",
  "/images/semparar-thumb-6.jpg",
  "/images/semparar-thumb-7.jpg",
  "/images/semparar-thumb-8.jpg",
  "/images/semparar-thumb-9.jpg",
  "/images/semparar-thumb-10.jpg",
  "/images/semparar-thumb-11.jpg",
  "/images/semparar-thumb-12.jpg",
  "/images/semparar-thumb-13.jpg",
  "/images/semparar-thumb-14.jpg",
  "/images/semparar-thumb-15.jpg",
]

const amcorThumbs = [
  "/images/amcor-thumb-1.jpg",
  "/images/amcor-thumb-2.jpg",
  "/images/amcor-thumb-3.jpg",
  "/images/amcor-thumb-4.jpg",
  "/images/amcor-thumb-5.jpg",
  "/images/amcor-thumb-6.jpg",
  "/images/amcor-thumb-7.jpg",
  "/images/amcor-thumb-8.jpg",
  "/images/amcor-thumb-9.jpg",
  "/images/amcor-thumb-10.jpg",
  "/images/amcor-thumb-11.jpg",
  "/images/amcor-thumb-12.jpg",
  "/images/amcor-thumb-13.jpg",
  "/images/amcor-thumb-14.jpg",
  "/images/amcor-thumb-15.jpg",
]

const torraThumbs = [
  "/images/torra-thumb-1.jpg",
  "/images/torra-thumb-2.jpg",
  "/images/torra-thumb-3.jpg",
  "/images/torra-thumb-4.jpg",
  "/images/torra-thumb-5.jpg",
  "/images/torra-thumb-6.jpg",
  "/images/torra-thumb-7.jpg",
  "/images/torra-thumb-8.jpg",
  "/images/torra-thumb-9.jpg",
  "/images/torra-thumb-10.jpg",
  "/images/torra-thumb-11.jpg",
  "/images/torra-thumb-12.jpg",
  "/images/torra-thumb-13.jpg",
  "/images/torra-thumb-14.jpg",
  "/images/torra-thumb-15.jpg",
]

const amThumbs = [
  "/images/am-thumb-1.jpg",
  "/images/am-thumb-2.jpg",
  "/images/am-thumb-3.jpg",
  "/images/am-thumb-4.jpg",
  "/images/am-thumb-5.jpg",
  "/images/am-thumb-6.jpg",
  "/images/am-thumb-7.jpg",
  "/images/am-thumb-8.jpg",
  "/images/am-thumb-9.jpg",
  "/images/am-thumb-10.jpg",
  "/images/am-thumb-11.jpg",
  "/images/am-thumb-12.jpg",
  "/images/am-thumb-13.jpg",
  "/images/am-thumb-14.jpg",
  "/images/am-thumb-15.jpg",
]

// ─── Milky Moo: company-specific overrides ───

export const milkymooCategories: AcademyCategory[] = [
  { id: "recomendada", name: "Feita para voce", description: "Trilhas recomendadas com base no seu perfil" },
  { id: "lideranca-gestao", name: "Academia de Gestao de Franquias e Lideranca", description: "Desenvolva habilidades de gestao para franquias e lojas" },
  { id: "comercial", name: "Academia de Vendas e Atendimento ao Cliente", description: "Encantar clientes e vender milkshakes inesqueciveis" },
  { id: "tech-inovacao", name: "Academia de Marketing e Inovacao", description: "Marketing digital, branding e tendencias do mercado" },
  { id: "pessoas-cultura", name: "Academia de Pessoas, Cultura e Bem-estar", description: "Gestao de equipes, cultura Milky Moo e saude no trabalho" },
  { id: "operacoes", name: "Academia de Operacoes, Qualidade e Processos", description: "Padrao de qualidade, higiene e eficiencia operacional" },
  { id: "continue", name: "Continue aprendendo", description: "Retome de onde voce parou" },
]

export const milkymooAcademies: Academy[] = [
  { id: "mm1", slug: "gestao-franquias", name: "Gestao de Franquias", shortDescription: "Lidere sua franquia Milky Moo com excelencia", description: "Desenvolva competencias de gestao para administrar sua franquia Milky Moo: controle financeiro, indicadores, gestao de equipe e padrao de marca.", thumbnail: "/images/milkymoo-thumb-1.jpg", courseCount: 12, totalHours: 48, enrolledCount: 3400, color: "from-pink-500/80 to-rose-600/80", icon: "Crown", tags: ["gestao", "franquias", "lideranca"], category: "lideranca-gestao" },
  { id: "mm2", slug: "milkshakes-classicos", name: "Milkshakes Classicos", shortDescription: "Domine as receitas icônicas da Milky Moo", description: "Aprenda o preparo perfeito de cada milkshake do cardapio: Pintadinha, Mimosa, Malhada e todas as receitas que encantam o Brasil.", thumbnail: "/images/milkymoo-thumb-2.jpg", courseCount: 10, totalHours: 40, enrolledCount: 5600, color: "from-fuchsia-500/80 to-pink-600/80", icon: "Gem", tags: ["milkshakes", "receitas", "preparo"], category: "comercial" },
  { id: "mm3", slug: "atendimento-encantador", name: "Atendimento Encantador", shortDescription: "Crie experiencias memoraveis para cada cliente", description: "Tecnicas de atendimento, upselling, sugestao de sabores, gestao de filas e encantamento do cliente no balcao e no delivery.", thumbnail: "/images/milkymoo-thumb-3.jpg", courseCount: 14, totalHours: 56, enrolledCount: 4800, color: "from-rose-500/80 to-pink-600/80", icon: "TrendingUp", tags: ["atendimento", "vendas", "experiencia"], category: "comercial" },
  { id: "mm4", slug: "operacao-loja", name: "Operacao de Loja", shortDescription: "Eficiencia e padrao em cada detalhe", description: "Gestao operacional da loja: abertura, fechamento, controle de estoque, pedidos, temperatura, higiene e padrao Milky Moo de qualidade.", thumbnail: "/images/milkymoo-thumb-4.jpg", courseCount: 11, totalHours: 44, enrolledCount: 3900, color: "from-amber-500/80 to-orange-600/80", icon: "Gauge", tags: ["operacao", "loja", "qualidade"], category: "operacoes" },
  { id: "mm5", slug: "marketing-digital", name: "Marketing Digital", shortDescription: "Atraia clientes com conteudo irresistivel", description: "Estrategias de marketing digital para franquias: Instagram, TikTok, fotografia de produtos, influenciadores locais e campanhas sazonais.", thumbnail: "/images/milkymoo-thumb-5.jpg", courseCount: 9, totalHours: 36, enrolledCount: 2700, color: "from-violet-500/80 to-purple-600/80", icon: "Megaphone", tags: ["marketing", "digital", "redes sociais"], category: "tech-inovacao" },
  { id: "mm6", slug: "cultura-milkymoo", name: "Cultura Milky Moo", shortDescription: "Viva o DNA da marca mais divertida do Brasil", description: "Imersao na cultura Milky Moo: historia da marca, valores, proposito, tom de voz, identidade visual e como ser um embaixador da marca.", thumbnail: "/images/milkymoo-thumb-6.jpg", courseCount: 6, totalHours: 24, enrolledCount: 6200, color: "from-pink-500/80 to-fuchsia-600/80", icon: "Heart", tags: ["cultura", "marca", "proposito"], category: "pessoas-cultura" },
  { id: "mm7", slug: "gestao-financeira", name: "Gestao Financeira", shortDescription: "Controle de custos e rentabilidade da franquia", description: "CMV de milkshakes, precificacao, controle de desperdicio, fluxo de caixa, DRE simplificado e rentabilidade para franqueados.", thumbnail: "/images/milkymoo-thumb-7.jpg", courseCount: 10, totalHours: 40, enrolledCount: 2100, color: "from-emerald-500/80 to-green-600/80", icon: "DollarSign", tags: ["financas", "CMV", "rentabilidade"], category: "operacoes" },
  { id: "mm8", slug: "gestao-pessoas", name: "Gestao de Pessoas", shortDescription: "Recrute, treine e retenha talentos", description: "Recrutamento para varejo alimentar, onboarding, treinamento de equipe, escalas, feedback e retencao de colaboradores em franquias.", thumbnail: "/images/milkymoo-thumb-8.jpg", courseCount: 12, totalHours: 48, enrolledCount: 3300, color: "from-cyan-500/80 to-teal-600/80", icon: "Users", tags: ["pessoas", "recrutamento", "treinamento"], category: "pessoas-cultura" },
  { id: "mm9", slug: "novos-produtos", name: "Lancamentos e Inovacao", shortDescription: "Tendencias e novidades no cardapio", description: "Como criar e lancar novos sabores, edicoes limitadas, collabs, tendencias de sobremesas e inovacao no mercado de milkshakes e sorvetes.", thumbnail: "/images/milkymoo-thumb-9.jpg", courseCount: 8, totalHours: 32, enrolledCount: 2400, color: "from-yellow-500/80 to-amber-600/80", icon: "Lightbulb", tags: ["inovacao", "produtos", "tendencias"], category: "tech-inovacao" },
  { id: "mm10", slug: "delivery-apps", name: "Delivery e Apps", shortDescription: "Domine o mundo do delivery de milkshakes", description: "iFood, Rappi, Uber Eats: gestao de cardapio, embalagens, tempos de preparo, avaliacoes, fotos e estrategias para maximizar vendas no delivery.", thumbnail: "/images/milkymoo-thumb-10.jpg", courseCount: 7, totalHours: 28, enrolledCount: 3100, color: "from-sky-500/80 to-blue-600/80", icon: "Code", tags: ["delivery", "apps", "iFood"], category: "tech-inovacao" },
  { id: "mm11", slug: "seguranca-alimentar", name: "Seguranca Alimentar", shortDescription: "Higiene, boas praticas e legislacao", description: "Boas praticas de manipulacao de alimentos, ANVISA, controle de temperatura, validade de insumos e higiene para milkshakes seguros.", thumbnail: "/images/milkymoo-thumb-11.jpg", courseCount: 9, totalHours: 36, enrolledCount: 4500, color: "from-green-500/80 to-emerald-600/80", icon: "Shield", tags: ["seguranca alimentar", "higiene", "ANVISA"], category: "operacoes" },
  { id: "mm12", slug: "bem-estar", name: "Bem-estar no Trabalho", shortDescription: "Saude e qualidade de vida da equipe", description: "Ergonomia no balcao, prevencao de lesoes, gestao de estresse em horarios de pico e qualidade de vida para equipes de varejo alimentar.", thumbnail: "/images/milkymoo-thumb-12.jpg", courseCount: 6, totalHours: 24, enrolledCount: 2800, color: "from-lime-500/80 to-green-600/80", icon: "HeartPulse", tags: ["bem-estar", "saude", "ergonomia"], category: "pessoas-cultura" },
  { id: "mm13", slug: "experiencia-cliente", name: "Experiencia do Cliente", shortDescription: "Do balcao ao delivery, encante sempre", description: "Jornada do cliente Milky Moo, NPS, gestao de avaliacoes, reclamacoes, momentos WOW e como criar fãs apaixonados pela marca.", thumbnail: "/images/milkymoo-thumb-13.jpg", courseCount: 8, totalHours: 32, enrolledCount: 3700, color: "from-teal-500/80 to-cyan-600/80", icon: "Headphones", tags: ["experiencia", "cliente", "NPS"], category: "comercial" },
  { id: "mm14", slug: "estoque-insumos", name: "Gestao de Estoque e Insumos", shortDescription: "Controle de insumos sem desperdicio", description: "Gestao de estoque de sorvetes, toppings, caldas, copos: FIFO, controle de validade, pedidos e relacionamento com fornecedores.", thumbnail: "/images/milkymoo-thumb-14.jpg", courseCount: 7, totalHours: 28, enrolledCount: 1900, color: "from-orange-500/80 to-red-600/80", icon: "Truck", tags: ["estoque", "insumos", "fornecedores"], category: "operacoes" },
  { id: "mm15", slug: "comunicacao-visual", name: "Comunicacao e Visual Merchandising", shortDescription: "Sua loja como vitrine da marca", description: "Padrao visual da loja, vitrine, cardapio, sinalizacao, iluminacao e comunicacao visual que atrai clientes e reforça a identidade Milky Moo.", thumbnail: "/images/milkymoo-thumb-15.jpg", courseCount: 8, totalHours: 32, enrolledCount: 2500, color: "from-fuchsia-500/80 to-pink-600/80", icon: "MessageCircle", tags: ["comunicacao", "visual merchandising", "marca"], category: "lideranca-gestao" },
]

export function getMilkymooAcademiesByCategory(categoryId: string): Academy[] {
  const MIN_ROW_SIZE = 7
  if (categoryId === "recomendada") {
    return [milkymooAcademies[0], milkymooAcademies[1], milkymooAcademies[5], milkymooAcademies[9], milkymooAcademies[4], milkymooAcademies[2], milkymooAcademies[11]]
  }
  if (categoryId === "continue") {
    return [milkymooAcademies[1], milkymooAcademies[3], milkymooAcademies[7], milkymooAcademies[5], milkymooAcademies[10]]
  }
  const primary = milkymooAcademies.filter((a) => a.category === categoryId)
  if (primary.length >= MIN_ROW_SIZE) return primary
  const usedIds = new Set(primary.map((a) => a.id))
  const fillers = milkymooAcademies.filter((a) => !usedIds.has(a.id))
  const padded = [...primary]
  for (let i = 0; padded.length < MIN_ROW_SIZE && i < fillers.length; i++) {
    padded.push(fillers[i])
  }
  return padded
}

const milkymooThumbs = [
  "/images/milkymoo-thumb-1.jpg",
  "/images/milkymoo-thumb-2.jpg",
  "/images/milkymoo-thumb-3.jpg",
  "/images/milkymoo-thumb-4.jpg",
  "/images/milkymoo-thumb-5.jpg",
  "/images/milkymoo-thumb-6.jpg",
  "/images/milkymoo-thumb-7.jpg",
  "/images/milkymoo-thumb-8.jpg",
  "/images/milkymoo-thumb-9.jpg",
  "/images/milkymoo-thumb-10.jpg",
  "/images/milkymoo-thumb-11.jpg",
  "/images/milkymoo-thumb-12.jpg",
  "/images/milkymoo-thumb-13.jpg",
  "/images/milkymoo-thumb-14.jpg",
  "/images/milkymoo-thumb-15.jpg",
]

const companyThumbnails: Record<string, string[]> = {
  vivara: vivaraThumbs,
  estapar: estaparThumbs,
  consigaz: consigazThumbs,
  aviva: avivaThumbs,
  semparar: semPararThumbs,
  amcor: amcorThumbs,
  torra: torraThumbs,
  am: amThumbs,
  milkymoo: milkymooThumbs,
  thyssen: ["/images/thyssen-thumb-1.jpg","/images/thyssen-thumb-2.jpg","/images/thyssen-thumb-3.jpg","/images/thyssen-thumb-4.jpg","/images/thyssen-thumb-5.jpg","/images/thyssen-thumb-6.jpg","/images/thyssen-thumb-7.jpg","/images/thyssen-thumb-8.jpg","/images/thyssen-thumb-9.jpg","/images/thyssen-thumb-10.jpg","/images/thyssen-thumb-11.jpg","/images/thyssen-thumb-12.jpg","/images/thyssen-thumb-13.jpg","/images/thyssen-thumb-14.jpg","/images/thyssen-thumb-15.jpg"],
}

/** Returns a contextual thumbnail for a card at the given index when the company has a theme with thumbnails (e.g. Vivara). Used for course/trail cards inside academy pages. */
export function getCompanyThumbnail(companyTheme: string | undefined, index: number): string | undefined {
  if (!companyTheme) return undefined
  const thumbs = companyThumbnails[companyTheme]
  if (!thumbs || thumbs.length === 0) return undefined
  return thumbs[index % thumbs.length]
}

/** Applies unique thumbnails across ALL categories using a global sequential counter so no two rows look the same */
export function applyCompanyThumbnailsToMap(
  map: Record<string, Academy[]>,
  companyTheme: string | undefined
): Record<string, Academy[]> {
  const thumbs = companyTheme ? companyThumbnails[companyTheme] : undefined
  if (!thumbs || thumbs.length === 0) return map
  const result: Record<string, Academy[]> = {}
  let globalIndex = 0
  for (const catId of Object.keys(map)) {
    result[catId] = map[catId].map((a) => {
      const thumb = thumbs[globalIndex % thumbs.length]
      globalIndex++
      return { ...a, thumbnail: thumb }
    })
  }
  return result
}
