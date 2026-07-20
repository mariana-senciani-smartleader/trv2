
import { cn } from "@/lib/utils"
import { APP_NAV_MAIN, APP_NAV_USER, type AppNavId } from "@/lib/app-nav"

interface SidebarNavProps {
  activeNavId: AppNavId
  onNavChange: (id: AppNavId) => void
}

export function SidebarNav({ activeNavId, onNavChange }: SidebarNavProps) {
  return (
    <aside className="fixed top-12 left-0 bottom-0 z-40 w-16 hidden md:flex flex-col items-center py-3 bg-sidebar border-r border-sidebar-border overflow-y-auto hide-scrollbar">
      <div className="flex w-full flex-col items-center">
        {APP_NAV_MAIN.map((item) => {
          const Icon = item.icon
          const isActive = activeNavId === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavChange(item.id)}
              className={cn(
                "flex w-full flex-col items-center justify-center gap-0.5 py-2.5 transition-colors",
                isActive ? "text-foreground" : "text-sidebar-foreground hover:text-foreground",
              )}
              aria-current={isActive ? "page" : undefined}
              aria-label={item.label}
            >
              <Icon className="h-4 w-4" strokeWidth={isActive ? 2.5 : 1.5} />
              <span className="px-0.5 text-center text-[8px] leading-tight">{item.labelShort}</span>
            </button>
          )
        })}
      </div>

      <div className="min-h-3 flex-1" aria-hidden />

      <div className="mt-auto flex w-full flex-col items-center border-t border-sidebar-border pt-2">
        <p className="mb-1 max-w-[3.5rem] text-center text-[7px] font-semibold uppercase tracking-wider text-sidebar-foreground/45">
          Conta
        </p>
        {APP_NAV_USER.map((item) => {
          const Icon = item.icon
          const isActive = activeNavId === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavChange(item.id)}
              className={cn(
                "flex w-full flex-col items-center justify-center gap-0.5 py-2.5 transition-colors",
                isActive ? "text-foreground" : "text-sidebar-foreground hover:text-foreground",
              )}
              aria-current={isActive ? "page" : undefined}
              aria-label={item.label}
            >
              <Icon className="h-4 w-4" strokeWidth={isActive ? 2.5 : 1.5} />
              <span className="max-w-[3.25rem] px-0.5 text-center text-[7.5px] leading-tight">{item.labelShort}</span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
