export interface StudentInProgressItem {
  id: string
  title: string
  academyName: string
  progressPct: number
  lastAccessLabel: string
  thumbnail: string
}

export interface StudentCompletedItem {
  id: string
  title: string
  academyName: string
  completedAtLabel: string
  thumbnail: string
}

export interface StudentFavoriteItem {
  id: string
  title: string
  academyName: string
  savedAtLabel: string
  thumbnail: string
}

/** Mock: em andamento */
export const MOCK_STUDENT_IN_PROGRESS: StudentInProgressItem[] = [
  {
    id: "ip1",
    title: "Liderança situacional na prática",
    academyName: "Academia de Liderança",
    progressPct: 62,
    lastAccessLabel: "Há 2 dias",
    thumbnail: "/images/thumb-1.jpg",
  },
  {
    id: "ip2",
    title: "LGPD e proteção de dados",
    academyName: "Academia de Compliance",
    progressPct: 28,
    lastAccessLabel: "Hoje",
    thumbnail: "/images/course-compliance.jpg",
  },
  {
    id: "ip3",
    title: "Excelência no atendimento",
    academyName: "Academia Comercial",
    progressPct: 45,
    lastAccessLabel: "Há 1 semana",
    thumbnail: "/images/thumb-3.jpg",
  },
]

/** Mock: concluídos */
export const MOCK_STUDENT_COMPLETED: StudentCompletedItem[] = [
  {
    id: "c1",
    title: "Fundamentos de vendas consultivas",
    academyName: "Academia de Vendas",
    completedAtLabel: "12 mar. 2026",
    thumbnail: "/images/thumb-2.jpg",
  },
  {
    id: "c2",
    title: "Diversidade e inclusão no trabalho",
    academyName: "Academia de Pessoas",
    completedAtLabel: "28 fev. 2026",
    thumbnail: "/images/trend-3.jpg",
  },
  {
    id: "c3",
    title: "Comunicação executiva",
    academyName: "Academia de Comunicação",
    completedAtLabel: "05 jan. 2026",
    thumbnail: "/images/thumb-4.jpg",
  },
]

/** Mock: favoritos */
export const MOCK_STUDENT_FAVORITES: StudentFavoriteItem[] = [
  {
    id: "f1",
    title: "IA aplicada aos negócios",
    academyName: "Academia de Tecnologia",
    savedAtLabel: "Salvo há 3 dias",
    thumbnail: "/images/thumb-2.jpg",
  },
  {
    id: "f2",
    title: "Gestão de conflitos em equipes",
    academyName: "Academia de Liderança",
    savedAtLabel: "Salvo há 2 semanas",
    thumbnail: "/images/thumb-1.jpg",
  },
  {
    id: "f3",
    title: "Mindfulness no trabalho",
    academyName: "Academia de Bem-estar",
    savedAtLabel: "Salvo há 1 mês",
    thumbnail: "/images/trail-bemestar.jpg",
  },
]
