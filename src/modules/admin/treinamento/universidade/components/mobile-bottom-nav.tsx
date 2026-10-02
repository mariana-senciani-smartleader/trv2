
import {
  Home,
  Route,
  ShoppingBag,
  Target,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"

const mobileNavItems = [
  { icon: Home, label: "Inicio" },
  { icon: Route, label: "Jornada" },
  { icon: ShoppingBag, label: "Marketplace" },
  { icon: Target, label: "Metas" },
  { icon: User, label: "Perfil" },
]

export function MobileBottomNav() {
  const [activeIndex, setActiveIndex] = useState(0)

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex md:hidden items-center justify-around h-14 bg-background/95 backdrop-blur-md border-t border-border safe-area-bottom">
      {mobileNavItems.map((item, index) => {
        const Icon = item.icon
        const isActive = activeIndex === index
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => setActiveIndex(index)}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5 transition-colors",
              isActive
                ? "text-primary"
                : "text-muted-foreground"
            )}
          >
            <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 1.5} />
            <span className="text-[10px] leading-tight font-medium">{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
