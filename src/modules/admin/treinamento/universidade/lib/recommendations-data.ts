export interface Recommender {
  id: string
  name: string
  avatar: string
  role: string
}

export interface Recommendation {
  id: string
  contentId: string
  contentTitle: string
  contentThumbnail: string
  recommenders: Recommender[]
  message: string
  timestamp: string
  thanked: boolean
  isNew: boolean
}

export const recommendations: Recommendation[] = [
  {
    id: "rec-1",
    contentId: "1",
    contentTitle: "Lideranca Estrategica para Gestores",
    contentThumbnail: "/images/academy-lideranca.jpg",
    recommenders: [
      { id: "u1", name: "Marina Costa", avatar: "MC", role: "Diretora de RH" },
      { id: "u2", name: "Rafael Souza", avatar: "RS", role: "Gerente de Projetos" },
    ],
    message:
      "Esse conteudo vai te ajudar muito no desenvolvimento das competencias de lideranca que conversamos na ultima reuniao de feedback.",
    timestamp: "Há 2 horas",
    thanked: false,
    isNew: true,
  },
  {
    id: "rec-2",
    contentId: "2",
    contentTitle: "Negociacao e Influencia Comercial",
    contentThumbnail: "/images/course-negociacao.jpg",
    recommenders: [
      { id: "u3", name: "Carla Mendes", avatar: "CM", role: "Coordenadora Comercial" },
    ],
    message:
      "Vi que voce vai assumir a conta do cliente novo. Esse treinamento tem tecnicas otimas de negociacao!",
    timestamp: "Há 5 horas",
    thanked: false,
    isNew: true,
  },
  {
    id: "rec-3",
    contentId: "3",
    contentTitle: "Compliance e Etica Corporativa",
    contentThumbnail: "/images/course-compliance.jpg",
    recommenders: [
      { id: "u4", name: "Eduardo Lima", avatar: "EL", role: "Analista de Compliance" },
      { id: "u5", name: "Patricia Rocha", avatar: "PR", role: "Gerente Juridico" },
      { id: "u6", name: "Lucas Ferreira", avatar: "LF", role: "Auditor Interno" },
    ],
    message:
      "Conteudo essencial para o projeto de governanca que estamos tocando juntos. Vale muito a pena!",
    timestamp: "Há 1 dia",
    thanked: true,
    isNew: false,
  },
  {
    id: "rec-4",
    contentId: "5",
    contentTitle: "Comunicacao Assertiva e Feedback",
    contentThumbnail: "/images/academy-comunicacao.jpg",
    recommenders: [
      { id: "u7", name: "Ana Beatriz Silva", avatar: "AS", role: "Head de People" },
    ],
    message:
      "Recomendo fortemente esse modulo antes da nossa proxima rodada de avaliacoes de desempenho.",
    timestamp: "Há 2 dias",
    thanked: false,
    isNew: true,
  },
  {
    id: "rec-5",
    contentId: "6",
    contentTitle: "Gestao de Equipes Remotas",
    contentThumbnail: "/images/academy-gestao-pessoas.jpg",
    recommenders: [
      { id: "u8", name: "Fernando Alves", avatar: "FA", role: "Diretor de Operacoes" },
      { id: "u9", name: "Julia Santos", avatar: "JS", role: "Scrum Master" },
    ],
    message:
      "Com a expansao do time remoto, esse conteudo vai ser muito util para alinhar as praticas de gestao.",
    timestamp: "Há 3 dias",
    thanked: false,
    isNew: false,
  },
]

export function getRecommendationsForContent(contentId: string): Recommendation[] {
  return recommendations.filter((r) => r.contentId === contentId)
}

export function getNewRecommendationsCount(): number {
  return recommendations.filter((r) => r.isNew).length
}
