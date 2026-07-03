/* eslint-disable react-refresh/only-export-components -- este arquivo co-loca os helpers de icone (LUCIDE_ICON_NAMES, getLucideIcon, renderLucideIcon) com o componente IconPicker; mover os helpers pra um irmao quebraria os imports dos consumidores no modulo */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import * as LucideIcons from "lucide-react"
import { HelpCircle, type LucideIcon, type LucideProps } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

// Curadoria de ícones populares para o picker. Lista enxuta para manter o
// grid navegável; importar todos os ~1500 ícones do lucide custaria render
// e UX. Os nomes batem 1:1 com a chave exportada por `lucide-react` (PascalCase).
export const LUCIDE_ICON_NAMES: readonly string[] = [
  // gerais / favoritos
  "Star", "Heart", "Bookmark", "Award", "Trophy", "Medal", "Crown", "Gem",
  "Sparkles", "Flame", "Bolt", "Zap", "ThumbsUp", "ThumbsDown", "Smile",
  // educação / aprendizado
  "BookOpen", "Book", "GraduationCap", "School", "Library", "Notebook",
  "NotebookPen", "Pencil", "PenTool", "PenLine", "Highlighter", "Eraser",
  "Brain", "Lightbulb", "Glasses", "ScrollText", "FileText", "Files",
  "ClipboardList", "ClipboardCheck", "BookMarked",
  // mídia / play
  "Play", "PlayCircle", "Pause", "Video", "Film", "Clapperboard",
  "Mic", "Headphones", "Music", "Radio", "Tv",
  // pessoas / times
  "User", "Users", "UserCheck", "UserPlus", "UsersRound", "Contact",
  "PersonStanding",
  // negócios / produtividade
  "Briefcase", "Building", "Building2", "Factory", "Store",
  "Calendar", "CalendarCheck", "CalendarDays", "Clock", "Timer", "AlarmClock",
  "Target", "Crosshair", "Goal", "Flag", "Rocket", "TrendingUp", "TrendingDown",
  "BarChart3", "BarChart2", "BarChart", "LineChart", "PieChart", "Activity",
  "Layers", "Layers2", "Layers3", "LayoutGrid", "LayoutDashboard", "Kanban",
  // segurança / config
  "Shield", "ShieldCheck", "ShieldAlert", "Lock", "Unlock", "Key", "KeyRound",
  "Eye", "EyeOff", "Fingerprint",
  "Settings", "Settings2", "Cog", "Wrench", "SlidersHorizontal", "Sliders",
  // comunicação
  "Bell", "BellRing", "Mail", "MessageSquare", "MessageCircle", "MessagesSquare",
  "Send", "Inbox", "Megaphone", "Phone",
  // fluxos / tech
  "Cpu", "Database", "Server", "Cloud", "CloudUpload", "CloudDownload",
  "Code", "Code2", "Terminal", "GitBranch", "Github",
  "Workflow", "Network", "Boxes", "Package", "Puzzle",
  // ações
  "Search", "Filter", "Plus", "Minus", "Check", "CheckCircle", "X", "XCircle",
  "Edit", "Edit2", "Edit3", "Trash", "Trash2", "Save", "Download", "Upload",
  "Share2", "Share", "Copy", "Link", "ExternalLink", "RefreshCw", "RotateCw",
  // navegação
  "Home", "Map", "MapPin", "Navigation", "Compass", "Globe", "Globe2",
  "ArrowRight", "ArrowUpRight", "ArrowLeft", "ArrowUp", "ArrowDown",
  // mídia visual
  "Image", "ImagePlus", "Camera", "Palette", "Brush", "Paintbrush",
  // diversos
  "Coffee", "Gift", "Heart", "Sun", "Moon", "Cloud", "Umbrella", "Leaf",
  "TreePine", "Mountain", "Anchor", "Plane", "Car", "Bike",
  "Coins", "DollarSign", "CreditCard", "Wallet", "PiggyBank",
  "HelpCircle", "Info", "AlertCircle", "AlertTriangle", "CircleHelp",
] as const

const UNIQUE_ICON_NAMES = Array.from(new Set(LUCIDE_ICON_NAMES))

type IconLookup = Record<string, LucideIcon | undefined>

// Os ícones Lucide são `forwardRef` components, ou seja, objetos com
// `$$typeof === Symbol(react.forward_ref)` — NÃO são `function`. Por isso o
// lookup precisa apenas validar a existência da propriedade no namespace, e
// jamais usar `typeof === "function"` (que retornaria false para todos).
const iconLookup = LucideIcons as unknown as IconLookup

/**
 * Resolve um ícone Lucide pelo nome (PascalCase, ex: "Star", "BookOpen").
 * Retorna `HelpCircle` se o nome for inválido — mantém a UI estável caso um
 * override antigo aponte para um ícone removido/renomeado.
 */
export function getLucideIcon(name: string | null | undefined): LucideIcon {
  if (!name) return HelpCircle
  return iconLookup[name] ?? HelpCircle
}

/**
 * Renderiza um ícone Lucide pelo nome com props opcionais. Útil para
 * consumir um override que armazena apenas a string do nome do ícone.
 */
export function renderLucideIcon(
  name: string | null | undefined,
  props?: LucideProps,
): React.ReactElement {
  const Icon = getLucideIcon(name)
  return <Icon {...props} />
}

interface IconPickerProps {
  /** Nome do ícone Lucide atual (ex: "Layers"). */
  value: string
  /** Chamado quando o usuário escolhe outro ícone. */
  onChange: (iconName: string) => void
  /** Desabilita o trigger (ex: fora do modo edit). */
  disabled?: boolean
  /** Renderização customizada do trigger. Por padrão renderiza o ícone atual com o estilo edit-mode. */
  children?: (ctx: { open: () => void; current: LucideIcon }) => React.ReactNode
  /** Tamanho do ícone do trigger (px). */
  size?: number
  /** Tooltip exibido no trigger. */
  triggerTitle?: string
  /** Classe extra no trigger padrão. */
  triggerClassName?: string
}

/**
 * Picker de ícones Lucide. Em desktop/mobile abre um modal com search
 * e grid 6-8 colunas. Sempre retorna o nome (string) do ícone escolhido
 * via `onChange`, deixando para o caller renderizar com `renderLucideIcon`.
 */
export function IconPicker({
  value,
  onChange,
  disabled,
  children,
  size = 20,
  triggerTitle = "Trocar ícone",
  triggerClassName,
}: IconPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [focusedIndex, setFocusedIndex] = useState(0)
  const gridRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const CurrentIcon = getLucideIcon(value)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return UNIQUE_ICON_NAMES
    return UNIQUE_ICON_NAMES.filter((name) => name.toLowerCase().includes(q))
  }, [query])

  // Reseta o foco do grid sempre que a query muda.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset do indice focado quando a query muda (sincroniza com o estado de busca); mover pra render mudaria o comportamento
    setFocusedIndex(0)
  }, [query])

  // Quando abre o modal, reseta a query e preserva o índice no ícone atual
  // se ele estiver na lista filtrada.
  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset da query e do foco ao abrir o modal (sincroniza com a prop de estado open); mover pra render mudaria o comportamento
      setQuery("")
      const idx = UNIQUE_ICON_NAMES.indexOf(value)
      setFocusedIndex(idx >= 0 ? idx : 0)
      // dá um tick pro Radix montar o conteúdo
      requestAnimationFrame(() => searchRef.current?.focus())
    }
  }, [open, value])

  const select = useCallback(
    (name: string) => {
      onChange(name)
      setOpen(false)
    },
    [onChange],
  )

  const COLUMNS = 7

  function handleGridKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (filtered.length === 0) return
    let next: number
    if (e.key === "ArrowRight") next = Math.min(filtered.length - 1, focusedIndex + 1)
    else if (e.key === "ArrowLeft") next = Math.max(0, focusedIndex - 1)
    else if (e.key === "ArrowDown") next = Math.min(filtered.length - 1, focusedIndex + COLUMNS)
    else if (e.key === "ArrowUp") next = Math.max(0, focusedIndex - COLUMNS)
    else if (e.key === "Enter") {
      e.preventDefault()
      const name = filtered[focusedIndex]
      if (name) select(name)
      return
    } else {
      return
    }
    e.preventDefault()
    setFocusedIndex(next)
    // Move o foco visual pro botão correspondente.
    const btn = gridRef.current?.querySelectorAll<HTMLButtonElement>("button[data-icon-button]")[next]
    btn?.focus()
  }

  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "Enter") {
      e.preventDefault()
      const btn = gridRef.current?.querySelectorAll<HTMLButtonElement>("button[data-icon-button]")[0]
      btn?.focus()
      setFocusedIndex(0)
    }
  }

  const trigger = children ? (
    children({ open: () => !disabled && setOpen(true), current: CurrentIcon })
  ) : (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation()
        setOpen(true)
      }}
      title={triggerTitle}
      aria-label={triggerTitle}
      className={cn(
        "inline-flex items-center justify-center rounded-lg transition-colors",
        "border border-dashed border-violet-400/0 hover:border-violet-400/70",
        "hover:bg-violet-500/10 focus:outline-none focus:ring-2 focus:ring-violet-400/60",
        "disabled:cursor-default disabled:opacity-100 disabled:hover:bg-transparent disabled:hover:border-violet-400/0",
        triggerClassName,
      )}
    >
      {renderLucideIcon(value, { style: { width: size, height: size } })}
    </button>
  )

  return (
    <>
      {trigger}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl p-0 gap-0 overflow-hidden">
          <DialogHeader className="p-4 pb-3 border-b border-border/60">
            <DialogTitle className="text-base font-semibold">Escolher ícone</DialogTitle>
            <p className="text-xs text-muted-foreground mt-1">
              {filtered.length} {filtered.length === 1 ? "ícone" : "ícones"} disponíveis
            </p>
            <div className="mt-3">
              <Input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Buscar (ex: star, book, shield)..."
                className="h-9 text-sm"
                aria-label="Buscar ícones"
              />
            </div>
          </DialogHeader>
          <div
            ref={gridRef}
            role="listbox"
            aria-label="Ícones Lucide"
            tabIndex={-1}
            onKeyDown={handleGridKeyDown}
            className="grid grid-cols-6 sm:grid-cols-7 gap-1.5 p-4 max-h-[420px] overflow-y-auto"
          >
            {filtered.length === 0 && (
              <p className="col-span-full text-center text-sm text-muted-foreground py-8">
                Nenhum ícone encontrado para &ldquo;{query}&rdquo;.
              </p>
            )}
            {filtered.map((name, i) => {
              const Icon = getLucideIcon(name)
              const isSelected = name === value
              return (
                <button
                  key={name}
                  type="button"
                  data-icon-button
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => select(name)}
                  onFocus={() => setFocusedIndex(i)}
                  title={name}
                  className={cn(
                    "aspect-square flex items-center justify-center rounded-md border transition-colors",
                    "focus:outline-none focus:ring-2 focus:ring-violet-400/60",
                    isSelected
                      ? "border-violet-500 bg-violet-500/10 text-violet-600"
                      : "border-transparent hover:bg-muted text-foreground/80 hover:text-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </button>
              )
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
