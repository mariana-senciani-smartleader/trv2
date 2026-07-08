export interface Episode {
  number: number
  title: string
  duration: string
  description: string
  thumbnail: string
  learningSummary: string[]
}

export interface PerformanceStat {
  label: string
  before: number
  after: number
  unit: string
}

export interface VideoContent {
  id: string
  title: string
  subtitle: string
  thumbnail: string
  jewelryThumbnail?: string
  heroImage: string
  match: number
  year: number
  seasons: number
  rating: string
  tags: string[]
  description: string
  cast: string[]
  genres: string[]
  episodes: Episode[]
  progress?: number
  learningOutcomes: string[]
  performanceStats: PerformanceStat[]
}

// Category groupings for the academy detail page
export const courseCategories = [
  { id: "lideranca", label: "Lideranca e Gestao", contentIds: ["1", "6", "c2", "c3", "3", "t6"] },
  { id: "governanca", label: "Governanca e Compliance", contentIds: ["c4", "t3", "3", "c2", "t6", "1"] },
  { id: "comercial", label: "Comercial e Vendas", contentIds: ["2", "4", "c1", "c5", "c6", "t1"] },
  { id: "comunicacao", label: "Comunicacao e Influencia", contentIds: ["5", "t5", "c7", "c8", "6", "c1"] },
  { id: "dados", label: "People Analytics e Dados", contentIds: ["t4", "c9", "c10", "c8", "2", "t6"] },
  { id: "cultura", label: "Cultura e Bem-estar", contentIds: ["t1", "t2", "c11", "c12", "6", "5"] },
]

// Learning trails for the "Trilhas" tab
export interface LearningTrail {
  id: string
  title: string
  description: string
  duration: string
  courses: number
  enrolled: number
  contentIds: string[]
  thumbnail: string
  level: "Iniciante" | "Intermediario" | "Avancado"
  tags: string[]
  progress?: number
}

export const learningTrails: LearningTrail[] = [
  { id: "tr1", title: "Líderes que Transformam Resultados", description: "Desenvolva a mentalidade e as ferramentas dos líderes que movem organizações — do autoconhecimento à gestão de equipes de alta performance.", duration: "120h", courses: 8, enrolled: 1850, contentIds: ["1", "6", "5"], thumbnail: "/images/trail-lideranca.jpg", level: "Avancado", tags: ["Gestao", "Estrategia", "Lideranca"], progress: 35 },
  { id: "tr2", title: "O Futuro Já Chegou: Domine o Digital", description: "IA, automação e inovação aplicadas ao seu setor. Aprenda a liderar a transformação antes que ela te transforme.", duration: "80h", courses: 5, enrolled: 2300, contentIds: ["2", "t4", "t1"], thumbnail: "/images/trail-digital.jpg", level: "Intermediario", tags: ["Tecnologia", "Inovacao", "IA"], progress: 0 },
  { id: "tr3", title: "Pessoas no Centro: Gestão que Engaja", description: "As organizações de alto desempenho são feitas de pessoas extraordinárias. Aprenda a atrair, desenvolver e reter os melhores talentos.", duration: "96h", courses: 6, enrolled: 1420, contentIds: ["3", "t3", "t6"], thumbnail: "/images/trail-pessoas.jpg", level: "Intermediario", tags: ["RH", "Cultura", "Talentos"], progress: 72 },
  { id: "tr4", title: "A Arte de Comunicar com Poder", description: "Domine o palco, conquiste salas de reunião e influencie decisões com oratória, storytelling e presença executiva de alto impacto.", duration: "64h", courses: 4, enrolled: 980, contentIds: ["t5", "5", "4"], thumbnail: "/images/trail-comunicacao.jpg", level: "Avancado", tags: ["Oratoria", "Storytelling", "Influencia"], progress: 0 },
  { id: "tr5", title: "Alta Performance Começa Dentro de Você", description: "Produtividade, foco e equilíbrio mental não são contradições — são a base dos profissionais que sustentam resultados extraordinários.", duration: "72h", courses: 5, enrolled: 1650, contentIds: ["t2", "6", "5"], thumbnail: "/images/trail-bemestar.jpg", level: "Iniciante", tags: ["Saude", "Mindfulness", "Performance"], progress: 15 },
]

export const videoContents: VideoContent[] = [
  {
    id: "1",
    title: "Academia de Lideranca",
    subtitle: "Inspire equipes e transforme resultados",
    thumbnail: "/images/thumb-1.jpg",
    jewelryThumbnail: "/images/life-vivara-hero.jpg",
    heroImage: "/images/thumb-1.jpg",
    match: 99,
    year: 2024,
    seasons: 3,
    rating: "L",
    tags: ["lideranca", "gestao de pessoas"],
    description:
      "Desenvolva as competencias essenciais de lideranca para inspirar equipes, tomar decisoes estrategicas e construir uma cultura organizacional de alto desempenho.",
    cast: ["Ana Silva", "Carlos Mendes", "Lucia Torres"],
    genres: ["Lideranca", "Gestao", "Estrategia"],
    learningOutcomes: [
      "Dominar os 5 estilos de lideranca situacional",
      "Criar planos de acao para engajamento de equipe",
      "Aplicar feedback construtivo de forma estruturada",
      "Desenvolver comunicacao assertiva em contextos de pressao",
      "Construir uma cultura de alta performance",
    ],
    performanceStats: [
      { label: "Engajamento da equipe", before: 58, after: 87, unit: "%" },
      { label: "Retencao de talentos", before: 62, after: 89, unit: "%" },
      { label: "Produtividade do time", before: 45, after: 78, unit: "%" },
      { label: "Satisfacao dos liderados", before: 51, after: 91, unit: "pts" },
    ],
    episodes: [
      {
        number: 1,
        title: "Fundamentos da Lideranca",
        duration: "18m",
        description:
          "Descubra os principios essenciais que todo lider precisa dominar para construir uma equipe de sucesso.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: [
          "Voce aprendeu os 3 pilares da lideranca moderna: visao, influencia e execucao",
          "Entendeu como aplicar lideranca situacional em cenarios reais",
          "Conheceu o framework VUCA para decisoes em ambientes de incerteza",
        ],
      },
      {
        number: 2,
        title: "Comunicacao Assertiva",
        duration: "22m",
        description:
          "Aprenda a se comunicar de forma clara e eficaz para inspirar e motivar sua equipe em qualquer situacao.",
        thumbnail: "/images/ep-2.jpg",
        learningSummary: [
          "Voce dominou as tecnicas de escuta ativa e comunicacao nao-violenta",
          "Aprendeu a estruturar mensagens com o modelo SBI (Situacao-Comportamento-Impacto)",
          "Praticou tecnicas para apresentacoes persuasivas em reunioes executivas",
        ],
      },
      {
        number: 3,
        title: "Gestao de Conflitos",
        duration: "19m",
        description:
          "Tecnicas para resolver conflitos de forma construtiva e transformar desafios em oportunidades de crescimento.",
        thumbnail: "/images/ep-3.jpg",
        learningSummary: [
          "Voce aprendeu a identificar as 5 fontes mais comuns de conflito no trabalho",
          "Dominou o modelo de mediacao em 4 etapas para conflitos entre membros da equipe",
          "Entendeu como transformar conflitos em oportunidades de inovacao e fortalecimento",
        ],
      },
      {
        number: 4,
        title: "Delegacao Eficiente",
        duration: "21m",
        description:
          "Como delegar tarefas de forma estrategica para maximizar a produtividade e o desenvolvimento da equipe.",
        thumbnail: "/images/ep-4.jpg",
        learningSummary: [
          "Voce aprendeu a matriz de delegacao baseada em competencia e motivacao",
          "Entendeu como definir expectativas claras usando o modelo RACI",
          "Praticou tecnicas de acompanhamento sem microgestao",
        ],
      },
      {
        number: 5,
        title: "Feedback Construtivo",
        duration: "17m",
        description:
          "Domine a arte de dar feedback que impulsiona o crescimento profissional e fortalece os relacionamentos.",
        thumbnail: "/images/ep-5.jpg",
        learningSummary: [
          "Voce dominou o framework de feedback COIN (Contexto-Observacao-Impacto-Next steps)",
          "Aprendeu a criar uma cultura de feedback continuo na equipe",
          "Entendeu a diferenca entre feedback de desenvolvimento e feedback de reconhecimento",
        ],
      },
    ],
  },
  {
    id: "2",
    title: "Academia de Inovacao",
    subtitle: "Lidere a transformacao digital",
    thumbnail: "/images/thumb-2.jpg",
    jewelryThumbnail: "/images/jewelry-earrings.jpg",
    heroImage: "/images/thumb-2.jpg",
    match: 95,
    year: 2024,
    seasons: 2,
    rating: "L",
    tags: ["inovacao", "transformacao digital"],
    description:
      "Explore as tecnologias emergentes e metodologias de inovacao que estao transformando o mercado. Aprenda a liderar a transformacao digital na sua empresa.",
    cast: ["Roberto Dias", "Marina Costa", "Felipe Souza"],
    genres: ["Inovacao", "Tecnologia", "Transformacao Digital"],
    learningOutcomes: [
      "Identificar oportunidades de inovacao no seu setor",
      "Implementar metodologias de design thinking",
      "Liderar processos de transformacao digital",
      "Criar um roadmap de inovacao para sua area",
    ],
    performanceStats: [
      { label: "Ideias implementadas", before: 12, after: 47, unit: "%" },
      { label: "Time-to-market", before: 180, after: 95, unit: "dias" },
      { label: "Adocao de novas ferramentas", before: 30, after: 82, unit: "%" },
      { label: "ROI de projetos de inovacao", before: 15, after: 65, unit: "%" },
    ],
    episodes: [
      {
        number: 1,
        title: "Transformacao Digital",
        duration: "20m",
        description:
          "Como iniciar e liderar a transformacao digital na sua organizacao com estrategias praticas.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: ["Voce entendeu os 4 estagios da maturidade digital", "Aprendeu a criar um roadmap de transformacao digital", "Conheceu cases de sucesso de empresas que digitalizaram processos criticos"],
      },
      {
        number: 2,
        title: "IA no Ambiente Corporativo",
        duration: "24m",
        description:
          "Entenda como a inteligencia artificial esta revolucionando processos e decisoes empresariais.",
        thumbnail: "/images/ep-2.jpg",
        learningSummary: ["Voce aprendeu os fundamentos da IA aplicada a gestao", "Entendeu como identificar oportunidades de automacao com IA", "Conheceu ferramentas praticas de IA para produtividade"],
      },
      {
        number: 3,
        title: "Cultura de Inovacao",
        duration: "18m",
        description:
          "Construa uma cultura organizacional que incentive a experimentacao e a criatividade.",
        thumbnail: "/images/ep-3.jpg",
        learningSummary: ["Voce aprendeu a criar espacos seguros para experimentacao", "Dominou o framework de inovacao aberta", "Entendeu como medir e recompensar inovacao na equipe"],
      },
    ],
  },
  {
    id: "3",
    title: "Academia de Competencias",
    subtitle: "Mapeie e evolua suas habilidades",
    thumbnail: "/images/thumb-3.jpg",
    jewelryThumbnail: "/images/jewelry-bracelets.jpg",
    heroImage: "/images/thumb-3.jpg",
    match: 92,
    year: 2023,
    seasons: 4,
    rating: "L",
    tags: ["competencias", "desenvolvimento"],
    description:
      "Programa completo para mapear, desenvolver e aprimorar as competencias tecnicas e comportamentais essenciais para a evolucao profissional.",
    cast: ["Patricia Lima", "Andre Rocha", "Julia Santos"],
    genres: ["Competencias", "Desenvolvimento Pessoal", "RH"],
    learningOutcomes: [
      "Criar matrizes de competencias para sua equipe",
      "Elaborar PDIs eficazes e mensuraveis",
      "Conduzir avaliacoes de desempenho por competencias",
      "Alinhar competencias individuais aos objetivos estrategicos",
    ],
    performanceStats: [
      { label: "Competencias desenvolvidas", before: 2, after: 8, unit: "/10" },
      { label: "Atingimento de metas", before: 55, after: 84, unit: "%" },
      { label: "Promocoes internas", before: 18, after: 42, unit: "%" },
      { label: "Gaps de competencia", before: 65, after: 22, unit: "%" },
    ],
    episodes: [
      {
        number: 1,
        title: "Mapeamento de Competencias",
        duration: "16m",
        description:
          "Aprenda a identificar e mapear as competencias-chave para cada funcao na organizacao.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: ["Voce aprendeu a construir uma matriz de competencias por funcao", "Dominou a tecnica de avaliacao por evidencias comportamentais", "Entendeu como alinhar competencias aos objetivos estrategicos"],
      },
      {
        number: 2,
        title: "Plano de Desenvolvimento Individual",
        duration: "14m",
        description:
          "Como criar PDIs eficazes que aceleram o crescimento dos colaboradores.",
        thumbnail: "/images/ep-2.jpg",
        learningSummary: ["Voce aprendeu o modelo 70-20-10 para desenvolvimento", "Dominou a criacao de metas SMART para PDIs", "Entendeu como acompanhar e medir evolucao de competencias"],
      },
    ],
  },
  {
    id: "4",
    title: "Academia de Gestao de Projetos",
    subtitle: "Entregue resultados com excelencia",
    thumbnail: "/images/thumb-4.jpg",
    jewelryThumbnail: "/images/jewelry-pendants.jpg",
    heroImage: "/images/thumb-4.jpg",
    match: 88,
    year: 2024,
    seasons: 1,
    rating: "L",
    tags: ["projetos", "planejamento"],
    description:
      "Domine as metodologias e ferramentas de gestao de projetos para entregar resultados no prazo, dentro do orcamento e com excelencia.",
    cast: ["Rafael Oliveira", "Camila Pereira"],
    genres: ["Gestao de Projetos", "Planejamento", "Execucao"],
    learningOutcomes: [
      "Escolher a metodologia certa para cada projeto",
      "Criar cronogramas realistas e gerir riscos",
      "Liderar equipes multidisciplinares em projetos complexos",
      "Implementar indicadores de progresso eficazes",
    ],
    performanceStats: [
      { label: "Projetos no prazo", before: 35, after: 78, unit: "%" },
      { label: "Dentro do orcamento", before: 40, after: 72, unit: "%" },
      { label: "Satisfacao dos stakeholders", before: 50, after: 88, unit: "pts" },
      { label: "Retrabalho", before: 45, after: 12, unit: "%" },
    ],
    episodes: [
      {
        number: 1,
        title: "Metodologias de Gestao",
        duration: "19m",
        description:
          "Waterfall, Agile, Hibrido: entenda qual metodologia se encaixa melhor no seu contexto.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: ["Voce aprendeu a selecionar a metodologia ideal por tipo de projeto", "Dominou as cerimonias e artefatos de cada abordagem", "Entendeu como criar modelos hibridos adaptados a sua realidade"],
      },
      {
        number: 2,
        title: "Planejamento Estrategico",
        duration: "23m",
        description:
          "Como estruturar um planejamento robusto que garanta a execucao eficaz dos projetos.",
        thumbnail: "/images/ep-2.jpg",
        learningSummary: ["Voce aprendeu a criar WBS e cronogramas realistas", "Dominou tecnicas de gestao de riscos e mitigacao", "Entendeu como comunicar progresso efetivamente para stakeholders"],
      },
    ],
  },
  {
    id: "5",
    title: "Academia de Cultura Organizacional",
    subtitle: "Construa uma cultura que engaja",
    thumbnail: "/images/thumb-5.jpg",
    jewelryThumbnail: "/images/jewelry-necklaces.jpg",
    heroImage: "/images/thumb-5.jpg",
    match: 94,
    year: 2023,
    seasons: 2,
    rating: "L",
    tags: ["cultura", "valores"],
    description:
      "Construa e fortaleca uma cultura organizacional que engaje colaboradores, atraia talentos e impulsione os resultados do negocio.",
    cast: ["Fernanda Alves", "Marcos Ribeiro", "Isabela Costa"],
    genres: ["Cultura", "Engajamento", "Valores"],
    learningOutcomes: [
      "Definir e comunicar valores organizacionais autenticos",
      "Medir e melhorar o clima organizacional",
      "Criar rituais e praticas que fortalecem a cultura",
      "Alinhar cultura a estrategia de negocios",
    ],
    performanceStats: [
      { label: "eNPS", before: 22, after: 68, unit: "pts" },
      { label: "Turnover voluntario", before: 28, after: 11, unit: "%" },
      { label: "Engajamento geral", before: 48, after: 82, unit: "%" },
      { label: "Employer branding score", before: 3.2, after: 4.6, unit: "/5" },
    ],
    episodes: [
      {
        number: 1,
        title: "Definindo Valores e Proposito",
        duration: "20m",
        description:
          "Como estabelecer valores autenticos que guiam comportamentos e decisoes na empresa.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: ["Voce aprendeu a definir valores organizacionais autenticos e vivos", "Dominou tecnicas de alinhamento cultural em processos seletivos", "Entendeu como medir aderencia cultural com pesquisas de pulso"],
      },
      {
        number: 2,
        title: "Engajamento e Pertencimento",
        duration: "17m",
        description:
          "Estrategias para criar um ambiente onde todos se sintam valorizados e conectados.",
        thumbnail: "/images/ep-2.jpg",
        learningSummary: ["Voce aprendeu estrategias de onboarding cultural para novos colaboradores", "Dominou a criacao de rituais que fortalecem o senso de pertencimento", "Entendeu como usar eNPS para monitorar engajamento continuamente"],
      },
    ],
  },
  {
    id: "6",
    title: "Academia de Inteligencia Emocional",
    subtitle: "Lidere com empatia e consciencia",
    thumbnail: "/images/thumb-6.jpg",
    jewelryThumbnail: "/images/jewelry-watches.jpg",
    heroImage: "/images/thumb-6.jpg",
    match: 97,
    year: 2024,
    seasons: 3,
    rating: "L",
    tags: ["inteligencia emocional", "autoconhecimento"],
    description:
      "Desenvolva sua inteligencia emocional para liderar com empatia, gerenciar conflitos e tomar decisoes mais conscientes no ambiente corporativo.",
    cast: ["Diego Martins", "Renata Gomes", "Thiago Ferreira"],
    genres: ["Inteligencia Emocional", "Autoconhecimento", "Lideranca"],
    learningOutcomes: [
      "Desenvolver autoconsciencia e autocontrole emocional",
      "Praticar empatia em situacoes de conflito",
      "Gerenciar estresse e ansiedade no ambiente corporativo",
      "Construir relacionamentos mais saudaveis no trabalho",
    ],
    performanceStats: [
      { label: "Resolucao de conflitos", before: 35, after: 82, unit: "%" },
      { label: "Clima de equipe", before: 42, after: 88, unit: "pts" },
      { label: "Absenteismo", before: 18, after: 6, unit: "%" },
      { label: "Avaliacao 360 de lideranca", before: 5.8, after: 8.7, unit: "/10" },
    ],
    episodes: [
      {
        number: 1,
        title: "Autoconhecimento",
        duration: "15m",
        description:
          "O primeiro passo para a inteligencia emocional comeca com o conhecimento de si mesmo.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: ["Voce aprendeu a mapear seus gatilhos emocionais e padroes de reacao", "Dominou tecnicas de autoavaliacao com o modelo de janela de Johari", "Entendeu como o autoconhecimento impacta diretamente a lideranca"],
      },
      {
        number: 2,
        title: "Empatia na Lideranca",
        duration: "20m",
        description:
          "Como a empatia pode transformar sua capacidade de liderar e inspirar pessoas.",
        thumbnail: "/images/ep-2.jpg",
        learningSummary: ["Voce aprendeu a praticar escuta empatica em conversas dificeis", "Dominou tecnicas de validacao emocional para fortalecer relacoes", "Entendeu o impacto da empatia nos resultados de engajamento do time"],
      },
      {
        number: 3,
        title: "Regulacao Emocional",
        duration: "18m",
        description:
          "Tecnicas para gerenciar suas emocoes em situacoes de alta pressao no trabalho.",
        thumbnail: "/images/ep-3.jpg",
        learningSummary: ["Voce aprendeu tecnicas de respiracao e mindfulness para momentos de pressao", "Dominou o modelo ABC para reestruturacao cognitiva", "Entendeu como manter a calma em reunioes de alta tensao"],
      },
    ],
  },
]

export const trendingContents: VideoContent[] = [
  {
    id: "t1",
    title: "Academia de Metodologias Ageis",
    subtitle: "Agilidade para times de alta performance",
    thumbnail: "/images/trend-1.jpg",
    jewelryThumbnail: "/images/jewelry-bracelets.jpg",
    heroImage: "/images/trend-1.jpg",
    match: 91,
    year: 2024,
    seasons: 1,
    rating: "L",
    tags: ["agil", "scrum", "kanban"],
    description:
      "Domine as metodologias ageis e aprenda a aplicar Scrum, Kanban e Lean no dia a dia corporativo para times mais rapidos e eficientes.",
    cast: ["Lucas Barros", "Amanda Vieira"],
    genres: ["Agilidade", "Metodologia", "Gestao"],
    learningOutcomes: [
      "Aplicar Scrum e Kanban em equipes corporativas",
      "Facilitar cerimonias ageis com eficacia",
      "Medir velocidade e previsibilidade do time",
      "Escalar agilidade para a organizacao",
    ],
    performanceStats: [
      { label: "Velocidade de entrega", before: 40, after: 78, unit: "%" },
      { label: "Previsibilidade", before: 35, after: 80, unit: "%" },
      { label: "Satisfacao do cliente interno", before: 52, after: 89, unit: "pts" },
      { label: "Ciclo de feedback", before: 30, after: 7, unit: "dias" },
    ],
    episodes: [
      {
        number: 1,
        title: "Introducao ao Agile",
        duration: "16m",
        description:
          "Fundamentos das metodologias ageis e como aplica-las no seu contexto.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: ["Voce aprendeu os principios do manifesto agil e como aplica-los", "Dominou as diferencas entre Scrum, Kanban e Lean", "Entendeu como avaliar a maturidade agil do seu time"],
      },
      {
        number: 2,
        title: "Scrum na Pratica",
        duration: "22m",
        description:
          "Implementando Scrum de forma eficaz em equipes de qualquer tamanho.",
        thumbnail: "/images/ep-2.jpg",
        learningSummary: ["Voce aprendeu a facilitar sprints e daily standups de forma eficaz", "Dominou a criacao e priorizacao de product backlogs", "Entendeu como medir velocidade e usar metricas para melhoria continua"],
      },
    ],
  },
  {
    id: "t2",
    title: "Academia de Bem-estar Corporativo",
    subtitle: "Saude mental e produtividade",
    thumbnail: "/images/trend-2.jpg",
    jewelryThumbnail: "/images/jewelry-pendants.jpg",
    heroImage: "/images/trend-2.jpg",
    match: 89,
    year: 2023,
    seasons: 2,
    rating: "L",
    tags: ["saude mental", "bem-estar"],
    description:
      "Promova saude mental, equilibrio e qualidade de vida no ambiente de trabalho para equipes mais saudaveis e produtivas.",
    cast: ["Paulo Henrique", "Beatriz Lopes"],
    genres: ["Bem-estar", "Saude Mental", "Qualidade de Vida"],
    learningOutcomes: [
      "Identificar sinais de burnout em si e na equipe",
      "Implementar programas de bem-estar corporativo",
      "Promover equilibrio entre vida pessoal e profissional",
      "Criar ambientes psicologicamente seguros",
    ],
    performanceStats: [
      { label: "Absenteismo", before: 22, after: 8, unit: "%" },
      { label: "Burnout reportado", before: 45, after: 14, unit: "%" },
      { label: "Produtividade", before: 55, after: 83, unit: "%" },
      { label: "Satisfacao com bem-estar", before: 38, after: 85, unit: "pts" },
    ],
    episodes: [
      {
        number: 1,
        title: "Saude Mental no Trabalho",
        duration: "18m",
        description:
          "Estrategias praticas para cuidar da saude mental e promover equilibrio na rotina profissional.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: ["Voce aprendeu a identificar os sinais precoces de burnout em si e na equipe", "Dominou tecnicas de gestao de energia para manter produtividade sustentavel", "Entendeu como criar politicas de bem-estar que realmente funcionam"],
      },
    ],
  },
  {
    id: "t3",
    title: "Academia de Diversidade e Inclusao",
    subtitle: "Diversidade como vantagem competitiva",
    thumbnail: "/images/trend-3.jpg",
    jewelryThumbnail: "/images/jewelry-necklaces.jpg",
    heroImage: "/images/trend-3.jpg",
    match: 96,
    year: 2024,
    seasons: 3,
    rating: "L",
    tags: ["diversidade", "inclusao", "equidade"],
    description:
      "Construa ambientes mais diversos, inclusivos e equitativos. Aprenda estrategias para promover a diversidade como vantagem competitiva.",
    cast: ["Gabriela Nunes", "Cristina Melo", "Laura Campos"],
    genres: ["Diversidade", "Inclusao", "Lideranca"],
    learningOutcomes: [
      "Reconhecer e mitigar vieses inconscientes",
      "Criar politicas de diversidade e inclusao eficazes",
      "Liderar equipes diversas com equidade",
      "Medir o impacto de iniciativas de D&I",
    ],
    performanceStats: [
      { label: "Diversidade no pipeline", before: 22, after: 52, unit: "%" },
      { label: "Sentimento de pertencimento", before: 40, after: 82, unit: "pts" },
      { label: "Inovacao (ideias novas)", before: 30, after: 68, unit: "%" },
      { label: "Retencao de grupos minorizados", before: 55, after: 88, unit: "%" },
    ],
    episodes: [
      {
        number: 1,
        title: "Vieses Inconscientes",
        duration: "21m",
        description:
          "Identifique e mitigue vieses inconscientes que afetam decisoes e relacionamentos no trabalho.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: ["Voce aprendeu a reconhecer os 6 vieses mais comuns em decisoes de gestao", "Dominou tecnicas de tomada de decisao estruturada para reduzir vieses", "Entendeu como criar processos seletivos mais justos e inclusivos"],
      },
      {
        number: 2,
        title: "Lideranca Inclusiva",
        duration: "19m",
        description:
          "Como liderar com inclusao e criar espacos seguros para todas as vozes.",
        thumbnail: "/images/ep-2.jpg",
        learningSummary: ["Voce aprendeu a criar ambientes onde todos se sentem seguros para contribuir", "Dominou praticas de alianca e advocacy para grupos sub-representados", "Entendeu como medir e reportar metricas de diversidade e inclusao"],
      },
    ],
  },
  {
    id: "t4",
    title: "Academia de Gestao Baseada em Dados",
    subtitle: "Decisoes inteligentes com people analytics",
    thumbnail: "/images/trend-4.jpg",
    jewelryThumbnail: "/images/jewelry-watches.jpg",
    heroImage: "/images/trend-4.jpg",
    match: 93,
    year: 2024,
    seasons: 1,
    rating: "L",
    tags: ["people analytics", "dados"],
    description:
      "Aprenda a tomar decisoes estrategicas baseadas em dados e metricas para liderar com mais precisao e impacto mensuravel.",
    cast: ["Eduardo Santos", "Priscila Moura"],
    genres: ["Analytics", "Gestao Estrategica", "Dados"],
    learningOutcomes: [
      "Construir dashboards de people analytics",
      "Identificar padroes de engajamento e turnover",
      "Tomar decisoes baseadas em evidencias",
      "Apresentar insights de dados para a alta gestao",
    ],
    performanceStats: [
      { label: "Decisoes baseadas em dados", before: 20, after: 75, unit: "%" },
      { label: "Precisao de previsoes", before: 32, after: 78, unit: "%" },
      { label: "Tempo de analise", before: 40, after: 12, unit: "hrs" },
      { label: "ROI de iniciativas de RH", before: 18, after: 55, unit: "%" },
    ],
    episodes: [
      {
        number: 1,
        title: "People Analytics",
        duration: "20m",
        description:
          "Como usar dados de pessoas para melhorar engajamento, retencao e performance.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: ["Voce aprendeu a construir dashboards de people analytics com KPIs relevantes", "Dominou a analise preditiva de turnover e engajamento", "Entendeu como apresentar insights de dados para a alta lideranca"],
      },
    ],
  },
  {
    id: "t5",
    title: "Academia de Comunicacao e Influencia",
    subtitle: "Domine a arte de persuadir e inspirar",
    thumbnail: "/images/trend-5.jpg",
    jewelryThumbnail: "/images/jewelry-earrings.jpg",
    heroImage: "/images/trend-5.jpg",
    match: 90,
    year: 2023,
    seasons: 2,
    rating: "L",
    tags: ["comunicacao", "oratoria"],
    description:
      "Domine a comunicacao corporativa, oratoria e storytelling para influenciar stakeholders e inspirar equipes.",
    cast: ["Ricardo Almeida", "Sandra Barbosa"],
    genres: ["Comunicacao", "Oratoria", "Influencia"],
    learningOutcomes: [
      "Estruturar apresentacoes executivas impactantes",
      "Usar storytelling para conectar e persuadir",
      "Comunicar decisoes dificeis com clareza",
      "Negociar com influencia e empatia",
    ],
    performanceStats: [
      { label: "Clareza na comunicacao", before: 42, after: 88, unit: "pts" },
      { label: "Engajamento em reunioes", before: 35, after: 79, unit: "%" },
      { label: "Avaliacao de apresentacoes", before: 5.5, after: 8.9, unit: "/10" },
      { label: "Alinhamento entre times", before: 40, after: 82, unit: "%" },
    ],
    episodes: [
      {
        number: 1,
        title: "Oratoria Executiva",
        duration: "17m",
        description:
          "Tecnicas de oratoria para apresentacoes executivas memoraveis e impactantes.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: ["Voce aprendeu tecnicas de estruturacao de apresentacoes executivas", "Dominou o uso de pausas estrategicas e linguagem corporal", "Entendeu como adaptar sua comunicacao para diferentes audiencias"],
      },
      {
        number: 2,
        title: "Storytelling Corporativo",
        duration: "20m",
        description:
          "Use historias para conectar, persuadir e engajar sua audiencia interna e externa.",
        thumbnail: "/images/ep-2.jpg",
        learningSummary: ["Voce aprendeu a estrutura narrativa de 3 atos para contextos corporativos", "Dominou tecnicas de storytelling com dados para convencer stakeholders", "Entendeu como usar historias para alinhar equipes em torno de uma visao"],
      },
    ],
  },
  {
    id: "t6",
    title: "Academia de Sucessao e Talentos",
    subtitle: "Garanta a continuidade da sua empresa",
    thumbnail: "/images/trend-6.jpg",
    jewelryThumbnail: "/images/jewelry-rings.jpg",
    heroImage: "/images/trend-6.jpg",
    match: 87,
    year: 2024,
    seasons: 1,
    rating: "L",
    tags: ["sucessao", "gestao de talentos"],
    description:
      "Estruture um pipeline de talentos e planos de sucessao para garantir a continuidade e o crescimento sustentavel da organizacao.",
    cast: ["Rodrigo Pinto", "Vanessa Cruz"],
    genres: ["Talentos", "Sucessao", "Desenvolvimento"],
    learningOutcomes: [
      "Mapear posicoes criticas e riscos de sucessao",
      "Criar pipelines de talentos de alto potencial",
      "Estruturar planos de sucessao robustos",
      "Desenvolver mentoria e coaching para futuros lideres",
    ],
    performanceStats: [
      { label: "Posicoes criticas cobertas", before: 25, after: 78, unit: "%" },
      { label: "Tempo de preenchimento", before: 90, after: 35, unit: "dias" },
      { label: "Promocoes internas", before: 30, after: 65, unit: "%" },
      { label: "Prontidao de sucessores", before: 20, after: 72, unit: "%" },
    ],
    episodes: [
      {
        number: 1,
        title: "Identificando Talentos",
        duration: "15m",
        description:
          "Ferramentas e criterios para identificar e desenvolver os talentos-chave da organizacao.",
        thumbnail: "/images/ep-1.jpg",
        learningSummary: ["Voce aprendeu a usar o 9-box grid para mapear potencial e desempenho", "Dominou criterios objetivos para identificacao de high-potentials", "Entendeu como criar programas de aceleracao para talentos estrategicos"],
      },
    ],
  },
]

// Additional unique contents to fill category rows without duplication
export const extraContents: VideoContent[] = [
  {
    id: "c1",
    title: "Negociacao Estrategica",
    subtitle: "Feche acordos de alto impacto",
    thumbnail: "/images/course-negociacao.jpg",
    jewelryThumbnail: "/images/jewelry-tiara.jpg",
    heroImage: "/images/course-negociacao.jpg",
    match: 90, year: 2024, seasons: 1, rating: "L",
    tags: ["negociacao", "vendas"], description: "Tecnicas avancadas de negociacao para fechar acordos complexos com confianca e resultados superiores.",
    cast: ["Marcos Tavares", "Luana Pires"], genres: ["Negociacao", "Vendas", "Estrategia"],
    learningOutcomes: ["Dominar tecnicas de ancoragem e concessao", "Preparar-se estrategicamente para negociacoes complexas", "Criar acordos ganha-ganha sustentaveis"],
    performanceStats: [{ label: "Taxa de fechamento", before: 32, after: 68, unit: "%" }, { label: "Margem de negociacao", before: 12, after: 28, unit: "%" }],
    episodes: [{ number: 1, title: "Preparacao e Estrategia", duration: "19m", description: "Como se preparar para negociacoes de alto impacto.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce aprendeu a montar BATNA e ZOPA para qualquer negociacao"] }],
  },
  {
    id: "c2",
    title: "Estrategia Empresarial",
    subtitle: "Visao de longo prazo para resultados",
    thumbnail: "/images/course-estrategia.jpg",
    jewelryThumbnail: "/images/jewelry-brooch.jpg",
    heroImage: "/images/course-estrategia.jpg",
    match: 93, year: 2024, seasons: 2, rating: "L",
    tags: ["estrategia", "planejamento"], description: "Frameworks de estrategia empresarial para lideranca executiva, alinhamento organizacional e vantagem competitiva.",
    cast: ["Helena Ramos", "Pedro Azevedo"], genres: ["Estrategia", "Gestao", "Planejamento"],
    learningOutcomes: ["Aplicar frameworks como Porter e Blue Ocean", "Criar planos estrategicos de 3-5 anos", "Alinhar a operacao a visao estrategica"],
    performanceStats: [{ label: "Clareza estrategica", before: 38, after: 82, unit: "pts" }, { label: "Alinhamento de equipe", before: 42, after: 85, unit: "%" }],
    episodes: [{ number: 1, title: "Pensamento Estrategico", duration: "22m", description: "Frameworks essenciais para decisoes estrategicas.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce aprendeu o modelo de 5 forcas de Porter aplicado a sua industria"] }],
  },
  {
    id: "c3",
    title: "Coaching de Alta Performance",
    subtitle: "Potencialize talentos da sua equipe",
    thumbnail: "/images/course-coaching.jpg",
    jewelryThumbnail: "/images/jewelry-anklet.jpg",
    heroImage: "/images/course-coaching.jpg",
    match: 91, year: 2024, seasons: 1, rating: "L",
    tags: ["coaching", "mentoria"], description: "Desenvolva habilidades de coaching para potencializar o desempenho de cada membro da sua equipe.",
    cast: ["Simone Teixeira", "Gustavo Mendes"], genres: ["Coaching", "Lideranca", "Desenvolvimento"],
    learningOutcomes: ["Conduzir conversas de coaching estruturadas", "Aplicar o modelo GROW em sessoes de desenvolvimento", "Dar feedback de alta performance"],
    performanceStats: [{ label: "Desempenho do time", before: 52, after: 84, unit: "%" }, { label: "Retencao de talentos", before: 60, after: 88, unit: "%" }],
    episodes: [{ number: 1, title: "Modelo GROW", duration: "18m", description: "Como conduzir sessoes de coaching com o modelo GROW.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce dominou as 4 etapas do modelo GROW para coaching de lideres"] }],
  },
  {
    id: "c4",
    title: "Governanca Corporativa",
    subtitle: "Etica e transparencia nos negocios",
    thumbnail: "/images/course-compliance.jpg",
    jewelryThumbnail: "/images/jewelry-cufflinks.jpg",
    heroImage: "/images/course-compliance.jpg",
    match: 86, year: 2023, seasons: 2, rating: "L",
    tags: ["governanca", "compliance"], description: "Principios de governanca corporativa, conselho de administracao, etica e conformidade regulatoria para gestores.",
    cast: ["Renato Braga", "Claudia Fonseca"], genres: ["Governanca", "Compliance", "Etica"],
    learningOutcomes: ["Entender a estrutura de governanca corporativa", "Implementar politicas de compliance eficazes", "Gerenciar riscos corporativos"],
    performanceStats: [{ label: "Conformidade regulatoria", before: 55, after: 92, unit: "%" }, { label: "Incidentes de compliance", before: 18, after: 3, unit: "/ano" }],
    episodes: [{ number: 1, title: "Pilares da Governanca", duration: "20m", description: "Os fundamentos da governanca corporativa para gestores.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce entendeu os 4 pilares: transparencia, equidade, prestacao de contas e responsabilidade"] }],
  },
  {
    id: "c5",
    title: "Tecnicas de Vendas Consultivas",
    subtitle: "Venda valor, nao preco",
    thumbnail: "/images/course-vendas.jpg",
    jewelryThumbnail: "/images/jewelry-chain.jpg",
    heroImage: "/images/course-vendas.jpg",
    match: 88, year: 2024, seasons: 1, rating: "L",
    tags: ["vendas", "consultiva"], description: "Domine a venda consultiva para construir relacoes de confianca e aumentar o ticket medio com solucoes sob medida.",
    cast: ["Thais Monteiro", "Bruno Cardoso"], genres: ["Vendas", "Relacionamento", "Consultoria"],
    learningOutcomes: ["Mapear necessidades reais do cliente", "Criar propostas de valor personalizadas", "Converter objecoes em oportunidades"],
    performanceStats: [{ label: "Ticket medio", before: 1200, after: 2800, unit: "R$" }, { label: "Taxa de conversao", before: 22, after: 48, unit: "%" }],
    episodes: [{ number: 1, title: "Diagnostico de Necessidades", duration: "17m", description: "Como mapear as reais necessidades do cliente.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce dominou o framework SPIN Selling para vendas consultivas"] }],
  },
  {
    id: "c6",
    title: "Marketing de Performance",
    subtitle: "ROI mensuravel em cada campanha",
    thumbnail: "/images/course-marketing.jpg",
    jewelryThumbnail: "/images/jewelry-set.jpg",
    heroImage: "/images/course-marketing.jpg",
    match: 85, year: 2024, seasons: 1, rating: "L",
    tags: ["marketing", "performance"], description: "Estrategias de marketing digital orientado a resultados: trafego pago, conversao, growth hacking e analytics.",
    cast: ["Daniela Souza", "Igor Lima"], genres: ["Marketing", "Digital", "Growth"],
    learningOutcomes: ["Criar campanhas de alto ROI", "Otimizar funis de conversao", "Analisar metricas de performance de marketing"],
    performanceStats: [{ label: "ROI de campanhas", before: 150, after: 420, unit: "%" }, { label: "Custo por lead", before: 85, after: 32, unit: "R$" }],
    episodes: [{ number: 1, title: "Funil de Conversao", duration: "21m", description: "Estruturando funis que convertem de verdade.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce aprendeu a mapear e otimizar cada etapa do funil de conversao"] }],
  },
  {
    id: "c7",
    title: "Oratoria para Lideres",
    subtitle: "Fale com confianca e impacto",
    thumbnail: "/images/course-oratoria.jpg",
    jewelryThumbnail: "/images/jewelry-earrings.jpg",
    heroImage: "/images/course-oratoria.jpg",
    match: 92, year: 2024, seasons: 2, rating: "L",
    tags: ["oratoria", "comunicacao"], description: "Domine a arte de falar em publico para liderar reunioes, apresentacoes e eventos com autoridade e carisma.",
    cast: ["Marcelo Vieira", "Natalia Cruz"], genres: ["Oratoria", "Comunicacao", "Lideranca"],
    learningOutcomes: ["Controlar nervosismo e ansiedade ao falar", "Estruturar apresentacoes memoraveis", "Usar linguagem corporal com intencionalidade"],
    performanceStats: [{ label: "Confianca ao falar", before: 35, after: 82, unit: "pts" }, { label: "Engajamento da audiencia", before: 40, after: 85, unit: "%" }],
    episodes: [{ number: 1, title: "Voz e Presenca", duration: "16m", description: "Tecnicas de projecao vocal e presenca de palco.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce dominou tecnicas de respiracao diafragmatica e projecao vocal"] }],
  },
  {
    id: "c8",
    title: "Storytelling com Dados",
    subtitle: "Transforme numeros em narrativas",
    thumbnail: "/images/course-storytelling.jpg",
    jewelryThumbnail: "/images/jewelry-pendants.jpg",
    heroImage: "/images/course-storytelling.jpg",
    match: 89, year: 2023, seasons: 1, rating: "L",
    tags: ["storytelling", "dados"], description: "Aprenda a construir narrativas convincentes com dados para influenciar decisoes e engajar stakeholders.",
    cast: ["Felipe Nascimento", "Carla Rocha"], genres: ["Storytelling", "Dados", "Comunicacao"],
    learningOutcomes: ["Transformar dados brutos em historias impactantes", "Criar visualizacoes que comunicam insights", "Apresentar dados para diferentes audiencias"],
    performanceStats: [{ label: "Impacto de apresentacoes", before: 42, after: 88, unit: "pts" }, { label: "Aprovacao de propostas", before: 35, after: 72, unit: "%" }],
    episodes: [{ number: 1, title: "Narrativa Visual", duration: "19m", description: "Como construir narrativas visuais com dados.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce aprendeu o framework de storytelling com dados de Cole Nussbaumer"] }],
  },
  {
    id: "c9",
    title: "People Analytics Avancado",
    subtitle: "IA e preditivos para RH",
    thumbnail: "/images/course-analytics.jpg",
    jewelryThumbnail: "/images/jewelry-watches.jpg",
    heroImage: "/images/course-analytics.jpg",
    match: 87, year: 2024, seasons: 1, rating: "L",
    tags: ["analytics", "IA"], description: "Modelos preditivos, machine learning e IA aplicados a gestao de pessoas para decisoes proativas e precisas.",
    cast: ["Rafael Torres", "Ana Beatriz Souza"], genres: ["Analytics", "IA", "RH"],
    learningOutcomes: ["Criar modelos preditivos de turnover", "Usar IA para analise de sentimento", "Construir dashboards avancados de people analytics"],
    performanceStats: [{ label: "Precisao de previsoes", before: 40, after: 82, unit: "%" }, { label: "Turnover evitado", before: 8, after: 35, unit: "%" }],
    episodes: [{ number: 1, title: "Modelos Preditivos", duration: "23m", description: "Construindo modelos preditivos para gestao de pessoas.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce aprendeu a usar regressao logistica para prever turnover voluntario"] }],
  },
  {
    id: "c10",
    title: "Business Intelligence",
    subtitle: "Dashboards que geram acao",
    thumbnail: "/images/course-bi.jpg",
    jewelryThumbnail: "/images/jewelry-bracelets.jpg",
    heroImage: "/images/course-bi.jpg",
    match: 84, year: 2023, seasons: 2, rating: "L",
    tags: ["BI", "dashboards"], description: "Construa dashboards de business intelligence que transformam dados em decisoes rapidas e assertivas.",
    cast: ["Leandro Moura", "Juliana Santos"], genres: ["BI", "Dados", "Gestao"],
    learningOutcomes: ["Desenhar dashboards eficazes para gestores", "Integrar fontes de dados para visao 360", "Automatizar relatorios de performance"],
    performanceStats: [{ label: "Tempo de decisao", before: 5, after: 1, unit: "dias" }, { label: "Adocao de dashboards", before: 25, after: 78, unit: "%" }],
    episodes: [{ number: 1, title: "Design de Dashboards", duration: "20m", description: "Principios de design para dashboards que comunicam.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce dominou as melhores praticas de design de dashboards executivos"] }],
  },
  {
    id: "c11",
    title: "Mindfulness Corporativo",
    subtitle: "Atencao plena no trabalho",
    thumbnail: "/images/course-mindfulness.jpg",
    jewelryThumbnail: "/images/jewelry-necklaces.jpg",
    heroImage: "/images/course-mindfulness.jpg",
    match: 91, year: 2024, seasons: 1, rating: "L",
    tags: ["mindfulness", "bem-estar"], description: "Praticas de mindfulness adaptadas ao ambiente corporativo para reduzir estresse, melhorar foco e elevar a produtividade.",
    cast: ["Cristiane Mello", "Fabio Neto"], genres: ["Mindfulness", "Bem-estar", "Produtividade"],
    learningOutcomes: ["Praticar meditacao guiada no ambiente de trabalho", "Reduzir estresse com tecnicas de respiracao", "Melhorar foco e concentracao em tarefas complexas"],
    performanceStats: [{ label: "Nivel de estresse", before: 72, after: 28, unit: "pts" }, { label: "Foco nas tarefas", before: 45, after: 82, unit: "%" }],
    episodes: [{ number: 1, title: "Primeiros Passos", duration: "15m", description: "Introducao ao mindfulness para profissionais.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce aprendeu a tecnica de body scan para reducao rapida de estresse"] }],
  },
  {
    id: "c12",
    title: "Ergonomia e Saude Ocupacional",
    subtitle: "Ambiente saudavel, equipe produtiva",
    thumbnail: "/images/course-ergonomia.jpg",
    jewelryThumbnail: "/images/jewelry-rings.jpg",
    heroImage: "/images/course-ergonomia.jpg",
    match: 83, year: 2023, seasons: 1, rating: "L",
    tags: ["ergonomia", "saude"], description: "Normas de ergonomia, prevencao de lesoes e criacao de ambientes de trabalho saudaveis e produtivos.",
    cast: ["Ricardo Lopes", "Mariana Duarte"], genres: ["Ergonomia", "Saude", "Operacoes"],
    learningOutcomes: ["Avaliar riscos ergonomicos no ambiente de trabalho", "Implementar melhorias de postura e mobiliario", "Prevenir lesoes por esforco repetitivo"],
    performanceStats: [{ label: "Afastamentos por LER", before: 15, after: 3, unit: "/ano" }, { label: "Satisfacao com ambiente", before: 48, after: 85, unit: "pts" }],
    episodes: [{ number: 1, title: "Avaliacao Ergonomica", duration: "14m", description: "Como fazer uma avaliacao ergonomica do seu espaco.", thumbnail: "/images/ep-1.jpg", learningSummary: ["Voce aprendeu a usar o checklist de avaliacao ergonomica NR-17"] }],
  },
]

// Pre-built "continue watching" items with progress
export const continueWatchingContents: VideoContent[] = [
  { ...videoContents[0], progress: 65 },
  { ...videoContents[3], progress: 30 },
  { ...trendingContents[0], progress: 100 },
  { ...trendingContents[2], progress: 80 },
  { ...videoContents[5], progress: 15 },
  { ...trendingContents[4], progress: 50 },
]

