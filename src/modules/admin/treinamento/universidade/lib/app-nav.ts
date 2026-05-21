import type { LucideIcon } from "lucide-react"
import {
  Home,
  Route,
  ShoppingBag,
  Target,
  BarChart2,
  MessageSquare,
  Users,
  ClipboardList,
  History,
  CalendarDays,
} from "lucide-react"

export type AppNavId =
  | "home"
  | "journey"
  | "marketplace"
  | "metas"
  | "desempenho"
  | "feedback"
  | "sucessao"
  | "pesquisa"
  | "history"
  | "calendar"

export interface AppNavItem {
  id: AppNavId
  icon: LucideIcon
  /** Rótulo curto na sidebar estreita (desktop) */
  labelShort: string
  /** Rótulo no menu mobile */
  label: string
}

export const APP_NAV_MAIN: AppNavItem[] = [
  { id: "home", icon: Home, labelShort: "Início", label: "Início" },
  { id: "journey", icon: Route, labelShort: "Jornada", label: "Jornada" },
  { id: "marketplace", icon: ShoppingBag, labelShort: "Market", label: "Marketplace" },
  { id: "metas", icon: Target, labelShort: "Metas", label: "Metas" },
  { id: "desempenho", icon: BarChart2, labelShort: "Desemp.", label: "Desempenho" },
  { id: "feedback", icon: MessageSquare, labelShort: "Feedback", label: "Feedback" },
  { id: "sucessao", icon: Users, labelShort: "Sucessão", label: "Sucessão" },
  { id: "pesquisa", icon: ClipboardList, labelShort: "Pesquisa", label: "Pesquisa" },
]

/** Itens agrupados com perfil / conta do aluno */
export const APP_NAV_USER: AppNavItem[] = [
  { id: "history",  icon: History,     labelShort: "Meu histórico", label: "Meu histórico"           },
  { id: "calendar", icon: CalendarDays, labelShort: "Calendário",    label: "Calendário de treinamentos" },
]
