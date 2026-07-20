export interface KPIData {
  label: string
  value: string
  change: number
  period: string
}

export interface VisitorDataPoint {
  date: string
  visitors: number
}

export interface ContentMetric {
  id: string
  name: string
  type: "curso" | "trilha"
  thumbnail: string
  views: number
  clicks: number
  ctr: number
  started: number
  completed: number
  completionRate: number
  avgTime: string
}

export interface FunnelStep {
  label: string
  value: number
  rate: number
}

export const MOCK_KPIS: KPIData[] = [
  { label: "Visitantes Unicos", value: "12.847", change: 14.2, period: "vs. periodo anterior" },
  { label: "Taxa de Engajamento", value: "68.3%", change: 5.8, period: "vs. periodo anterior" },
  { label: "Tempo Medio na Pagina", value: "4:32", change: -2.1, period: "vs. periodo anterior" },
  { label: "Conteudos Iniciados", value: "3.421", change: 22.7, period: "vs. periodo anterior" },
  { label: "Taxa de Conclusao", value: "71.2%", change: 8.4, period: "vs. periodo anterior" },
]

export const MOCK_VISITORS: VisitorDataPoint[] = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(Date.now() - (29 - i) * 86400000).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
  visitors: Math.floor(300 + Math.random() * 500 + (i > 20 ? 200 : 0)),
}))

export const MOCK_TOP_CONTENT = [
  { name: "Lideranca Situacional", clicks: 1842 },
  { name: "Comunicacao Assertiva", clicks: 1567 },
  { name: "Gestao de Conflitos", clicks: 1234 },
  { name: "Feedback Construtivo", clicks: 1098 },
  { name: "Inteligencia Emocional", clicks: 987 },
  { name: "Delegacao Eficiente", clicks: 876 },
  { name: "Metodologias Ageis", clicks: 765 },
  { name: "Design Thinking", clicks: 654 },
  { name: "Storytelling com Dados", clicks: 543 },
  { name: "OKRs e KPIs", clicks: 432 },
]

export const MOCK_FUNNEL: FunnelStep[] = [
  { label: "Visitou a Academia", value: 12847, rate: 100 },
  { label: "Clicou em Conteudo", value: 8756, rate: 68.1 },
  { label: "Iniciou Conteudo", value: 3421, rate: 39.1 },
  { label: "Concluiu Conteudo", value: 2436, rate: 71.2 },
]

export const MOCK_CONTENT_METRICS: ContentMetric[] = [
  { id: "1", name: "Academia de Lideranca", type: "curso", thumbnail: "/images/thumb-1.jpg", views: 4521, clicks: 1842, ctr: 40.7, started: 1205, completed: 876, completionRate: 72.7, avgTime: "2h 15m" },
  { id: "2", name: "Academia de Inovacao", type: "curso", thumbnail: "/images/thumb-2.jpg", views: 3890, clicks: 1567, ctr: 40.3, started: 980, completed: 654, completionRate: 66.7, avgTime: "1h 45m" },
  { id: "3", name: "Gestao de Conflitos", type: "curso", thumbnail: "/images/thumb-3.jpg", views: 3200, clicks: 1234, ctr: 38.6, started: 856, completed: 612, completionRate: 71.5, avgTime: "1h 30m" },
  { id: "4", name: "Trilha de Lideranca", type: "trilha", thumbnail: "/images/trail-lideranca.jpg", views: 2980, clicks: 1098, ctr: 36.8, started: 765, completed: 534, completionRate: 69.8, avgTime: "5h 20m" },
  { id: "5", name: "Inteligencia Emocional", type: "curso", thumbnail: "/images/thumb-6.jpg", views: 2750, clicks: 987, ctr: 35.9, started: 698, completed: 489, completionRate: 70.1, avgTime: "2h 05m" },
  { id: "6", name: "Feedback Construtivo", type: "curso", thumbnail: "/images/ep-5.jpg", views: 2340, clicks: 876, ctr: 37.4, started: 612, completed: 445, completionRate: 72.7, avgTime: "1h 15m" },
  { id: "7", name: "Metodologias Ageis", type: "curso", thumbnail: "/images/trend-1.jpg", views: 2100, clicks: 765, ctr: 36.4, started: 534, completed: 378, completionRate: 70.8, avgTime: "1h 50m" },
  { id: "8", name: "Trilha Digital", type: "trilha", thumbnail: "/images/trail-digital.jpg", views: 1890, clicks: 654, ctr: 34.6, started: 456, completed: 312, completionRate: 68.4, avgTime: "4h 30m" },
  { id: "9", name: "Storytelling com Dados", type: "curso", thumbnail: "/images/course-storytelling.jpg", views: 1650, clicks: 543, ctr: 32.9, started: 389, completed: 267, completionRate: 68.6, avgTime: "1h 25m" },
  { id: "10", name: "People Analytics", type: "curso", thumbnail: "/images/trend-4.jpg", views: 1420, clicks: 432, ctr: 30.4, started: 312, completed: 198, completionRate: 63.5, avgTime: "1h 40m" },
]
