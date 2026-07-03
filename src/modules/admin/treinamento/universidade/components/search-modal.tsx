
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  Search,
  X,
  BookOpen,
  Map,
  User,
  FileText,
  Loader2,
  Maximize2,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  searchGlobal,
  getInitialResults,
  type SearchFilterType,
  type SearchResultItem,
} from "@/lib/search-api"
import { cn } from "@/lib/utils"

const FILTER_TABS: { value: SearchFilterType; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "conteudo", label: "Conteúdo" },
  { value: "trilhas", label: "Trilhas" },
  { value: "pessoas", label: "Pessoas" },
  { value: "documentos", label: "Documentos" },
]

const TYPE_ICONS: Record<SearchResultItem["type"], React.ElementType> = {
  curso: BookOpen,
  trilha: Map,
  pessoa: User,
  documento: FileText,
}

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(t)
  }, [value, delayMs])
  return debounced
}

function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text
  const q = query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const re = new RegExp(`(${q})`, "gi")
  const parts = text.split(re)
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="bg-primary/30 text-foreground rounded px-0.5 font-medium">
        {part}
      </mark>
    ) : (
      part
    )
  )
}

export interface SearchModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SearchModal({ open: isOpen, onOpenChange }: SearchModalProps) {
  const router = useRouter()
  const closeSearchModal = useCallback(() => onOpenChange(false), [onOpenChange])

  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<SearchFilterType>("all")
  const [results, setResults] = useState<SearchResultItem[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)

  const debouncedQuery = useDebouncedValue(query, 300)

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset dos campos de busca ao abrir o modal (sincroniza com a prop externa isOpen); mover pra render mudaria o comportamento
      setQuery("")
      setResults([])
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 0)
    }
  }, [isOpen])

  // Resultados iniciais ao abrir (Todos) ou ao trocar aba; busca quando há termo
  useEffect(() => {
    if (!isOpen) return
    let cancelled = false
    if (!debouncedQuery.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- ativa o estado de loading antes do fetch assincrono disparado pela mudanca de query/filtro; e o padrao de sincronizacao com sistema externo
      setLoading(true)
      getInitialResults(filter).then((data) => {
        if (!cancelled) {
          setResults(data)
          setSelectedIndex(0)
          setLoading(false)
        }
      })
      return () => { cancelled = true }
    }
    setLoading(true)
    searchGlobal(debouncedQuery, filter).then((data) => {
      if (!cancelled) {
        setResults(data)
        setSelectedIndex(0)
        setLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [isOpen, debouncedQuery, filter])

  // Keyboard: arrows + Enter
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (results.length === 0) return
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex((i) => (i + 1) % results.length)
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex((i) => (i - 1 + results.length) % results.length)
      } else if (e.key === "Enter") {
        const item = results[selectedIndex]
        if (item) {
          e.preventDefault()
          closeSearchModal()
          if (item.href.startsWith("/")) {
            router.push(item.href)
          } else {
            window.location.href = item.href
          }
        }
      }
    },
    [results, selectedIndex, closeSearchModal, router]
  )

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`)
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [selectedIndex])

  const showEmptyState =
    !loading && debouncedQuery.trim().length > 0 && results.length === 0
  const showResults = !loading && results.length > 0
  const showInitial = !debouncedQuery.trim() && !loading && results.length === 0

  // Só monta o Dialog quando aberto para evitar erros de hidratação/Radix
  if (!isOpen) return null

  return (
    <Dialog open={true} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="search-modal"
        className="max-w-2xl p-0 gap-0 overflow-hidden [&>button]:hidden"
        onKeyDown={handleKeyDown}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {/* Row 1: Search input + actions */}
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar"
            className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground outline-none text-sm min-w-0"
            aria-label="Busca global"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded"
              aria-label="Limpar"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded"
            aria-label="Expandir"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={closeSearchModal}
            className="text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Row 2: Tabs */}
        <div className="border-b border-border px-4">
          <Tabs
            value={filter}
            onValueChange={(v) => setFilter(v as SearchFilterType)}
          >
            <TabsList className="h-9 w-full justify-start rounded-none bg-transparent p-0 gap-0 border-0">
              {FILTER_TABS.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2.5"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Row 3: Content */}
        <div className="min-h-[280px] max-h-[60vh] flex flex-col">
          {loading && (
            <div className="flex items-center justify-center flex-1 py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {showEmptyState && (
            <div className="flex flex-col items-center justify-center flex-1 py-12 px-4 text-center">
              <Search className="h-14 w-14 text-muted-foreground/50 mb-4" />
              <p className="text-foreground font-medium">
                Nenhum resultado encontrado para &apos;{query}&apos;
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Tente ajustar sua busca.
              </p>
            </div>
          )}

          {showResults && (
            <>
              <ScrollArea className="flex-1">
                <div ref={listRef} className="py-2 px-2">
                  <p className="text-xs text-muted-foreground px-2 py-1">
                    Resultados ({results.length})
                  </p>
                  {results.map((item, index) => {
                    const Icon = TYPE_ICONS[item.type]
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        data-index={index}
                        onClick={(e) => {
                          e.preventDefault()
                          closeSearchModal()
                          if (item.href.startsWith("/")) {
                            router.push(item.href)
                          } else {
                            window.location.href = item.href
                          }
                        }}
                        className={cn(
                          "flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors cursor-pointer",
                          index === selectedIndex
                            ? "bg-accent/80 text-accent-foreground"
                            : "hover:bg-accent/50"
                        )}
                      >
                        {item.thumbnail ? (
                          <div className="relative h-10 w-14 flex-shrink-0 rounded-md overflow-hidden bg-muted">
                            <Image
                              src={item.thumbnail}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="56px"
                            />
                          </div>
                        ) : (
                          <Icon className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm line-clamp-1">
                            {highlightText(item.title, query)}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                            {highlightText(item.snippet, query)}
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          {item.metadata}
                        </span>
                      </a>
                    )
                  })}
                </div>
              </ScrollArea>
              <div className="border-t border-border px-4 py-2 flex items-center gap-4 text-xs text-muted-foreground">
                <span>↑↓ Navegar</span>
                <span>⏎ Selecionar</span>
                <span>esc Fechar</span>
              </div>
            </>
          )}

          {showInitial && !loading && (
            <div className="flex flex-col items-center justify-center flex-1 py-12 px-4 text-center">
              <Search className="h-12 w-12 text-muted-foreground/40 mb-3" />
              <p className="text-sm text-muted-foreground">
                Digite para buscar conteúdo, trilhas, pessoas e documentos.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
