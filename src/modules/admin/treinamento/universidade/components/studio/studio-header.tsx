
import Link from "next/link"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import {
  Search,
  Sparkles,
  FolderOpen,
  Share2,
  Bell,
  HelpCircle,
  ArrowLeft,
  Settings,
  LogOut,
  UserCog,
  Shield,
  ChevronRight,
  BookOpen,
  Mail,
} from "lucide-react"
import { dispatchOpenSearchModal } from "@/lib/search-modal-events"
import { cn } from "@/lib/utils"

interface StudioHeaderProps {
  children?: React.ReactNode
  /** Quando true, esconde o centro (busca) para dar espaço ao children (ex: editor) */
  compact?: boolean
}

function AvatarMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    if (open) {
      document.addEventListener("mousedown", onClickOutside)
      document.addEventListener("keydown", onEsc)
      return () => {
        document.removeEventListener("mousedown", onClickOutside)
        document.removeEventListener("keydown", onEsc)
      }
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="h-7 w-7 md:h-8 md:w-8 rounded-full bg-primary flex items-center justify-center text-xs font-semibold text-primary-foreground shrink-0 hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        aria-label="Abrir menu da conta"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        A
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] w-64 rounded-xl bg-card border border-border shadow-2xl py-1 z-50 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="px-3 py-2.5 border-b border-border">
            <p className="text-sm font-semibold text-foreground">Admin</p>
            <p className="text-[11px] text-muted-foreground truncate">voce@empresa.com</p>
          </div>
          <Link
            role="menuitem"
            href="/studio/access"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-foreground hover:bg-muted transition-colors"
          >
            <Shield className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="flex-1">Acesso & Permissões</span>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
          </Link>
          <Link
            role="menuitem"
            href="/studio?tab=pessoas&invite=1"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-foreground hover:bg-muted transition-colors"
          >
            <Mail className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="flex-1">Convidar pessoas</span>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
          </Link>
          <Link
            role="menuitem"
            href="/studio?tab=configuracoes"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-foreground hover:bg-muted transition-colors"
          >
            <Settings className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="flex-1">Configurações</span>
          </Link>
          <Link
            role="menuitem"
            href="/"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-foreground hover:bg-muted transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="flex-1">Voltar para a Plataforma</span>
          </Link>
          <div className="border-t border-border mt-1 pt-1">
            <button
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false)
                window.alert(
                  "Logout não implementado neste mock. No produto final iria invalidar a sessão."
                )
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="flex-1 text-left">Sair</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function StudioHeader({ children, compact }: StudioHeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-12 md:h-14 bg-background/95 backdrop-blur-md border-b border-border flex items-center justify-between px-3 md:px-5 gap-2">
      {/* Left: Logo + optional back */}
      <div className="flex items-center gap-2 md:gap-3 min-w-0 shrink-0">
        {children && (
          <Link
            href="/studio"
            className="p-1.5 md:p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
            aria-label="Voltar ao Studio"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
        )}
        <Link href="/studio" className="flex items-center gap-2 min-w-0">
          <Image
            src="/images/logomarca-sml.png"
            alt="Smartleader"
            width={100}
            height={26}
            className="h-5 md:h-6 w-auto object-contain shrink-0"
          />
          <span className="hidden sm:inline text-[10px] md:text-xs text-muted-foreground font-medium uppercase tracking-wider truncate">
            Universidade Corporativa
          </span>
        </Link>
      </div>

      {/* Center: Search bar (ou children no editor) */}
      <div className={cn(
        "flex-1 flex items-center justify-center mx-2 md:mx-4 min-w-0",
        compact && "max-w-0 overflow-hidden mx-0"
      )}>
        {children ? (
          <div className="flex items-center justify-center min-w-0 w-full">
            {children}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => dispatchOpenSearchModal()}
            className="flex items-center gap-2 w-full max-w-md rounded-full bg-muted border border-border px-3 py-2 md:py-2.5 text-left hover:bg-muted/80 hover:border-border transition-colors"
          >
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-sm text-muted-foreground truncate flex-1 min-w-0">Pesquisar</span>
            <kbd className="hidden sm:inline text-[10px] text-muted-foreground pointer-events-none">⌘</kbd>
            <span className="flex items-center gap-1 shrink-0">
              <span className="p-1 rounded-md bg-muted text-muted-foreground hover:text-primary transition-colors">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="p-1 rounded-md bg-muted text-muted-foreground hover:text-foreground transition-colors">
                <FolderOpen className="h-3.5 w-3.5" />
              </span>
              <span className="p-1 rounded-md bg-muted text-muted-foreground hover:text-foreground transition-colors">
                <Share2 className="h-3.5 w-3.5" />
              </span>
            </span>
          </button>
        )}
      </div>

      {/* Right: Notifications, Help, Avatar + optional link */}
      <div className="flex items-center gap-1 md:gap-2 shrink-0">
        <button
          type="button"
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Notificações"
        >
          <Bell className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Ajuda"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
        <Link
          href="/"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
        >
          Voltar para a Plataforma
        </Link>
        <AvatarMenu />
      </div>
    </header>
  )
}
