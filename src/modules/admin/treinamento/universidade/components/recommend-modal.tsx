
import { useState, useMemo } from "react"
import { X, Search, Send, Check, UserPlus, MessageSquare, ChevronDown, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

interface RecommendModalProps {
  open: boolean
  onClose: () => void
  contentTitle: string
}

interface Collaborator {
  id: string
  name: string
  role: string
  department: string
  initials: string
  gradient: string
}

const MOCK_COLLABORATORS: Collaborator[] = [
  { id: "c1", name: "Marina Costa", role: "Diretora de RH", department: "Recursos Humanos", initials: "MC", gradient: "from-violet-500 to-purple-600" },
  { id: "c2", name: "Rafael Souza", role: "Gerente de Projetos", department: "Tecnologia", initials: "RS", gradient: "from-blue-500 to-cyan-500" },
  { id: "c3", name: "Carla Mendes", role: "Coordenadora Comercial", department: "Comercial", initials: "CM", gradient: "from-pink-500 to-rose-500" },
  { id: "c4", name: "Eduardo Lima", role: "Analista de Compliance", department: "Juridico", initials: "EL", gradient: "from-emerald-500 to-teal-500" },
  { id: "c5", name: "Patricia Rocha", role: "Gerente Juridico", department: "Juridico", initials: "PR", gradient: "from-amber-500 to-orange-500" },
  { id: "c6", name: "Lucas Ferreira", role: "Auditor Interno", department: "Financeiro", initials: "LF", gradient: "from-indigo-500 to-blue-600" },
  { id: "c7", name: "Ana Beatriz Silva", role: "Head de People", department: "Recursos Humanos", initials: "AS", gradient: "from-fuchsia-500 to-pink-600" },
  { id: "c8", name: "Fernando Alves", role: "Diretor de Operacoes", department: "Operacoes", initials: "FA", gradient: "from-teal-500 to-green-500" },
  { id: "c9", name: "Julia Santos", role: "Scrum Master", department: "Tecnologia", initials: "JS", gradient: "from-rose-500 to-red-500" },
  { id: "c10", name: "Pedro Oliveira", role: "Analista de Dados", department: "Tecnologia", initials: "PO", gradient: "from-cyan-500 to-blue-500" },
  { id: "c11", name: "Gabriela Martins", role: "Designer UX", department: "Produto", initials: "GM", gradient: "from-purple-500 to-indigo-500" },
  { id: "c12", name: "Thiago Ribeiro", role: "Tech Lead", department: "Tecnologia", initials: "TR", gradient: "from-orange-500 to-amber-600" },
]

const TEMPLATES = [
  { id: "t1", label: "Desenvolvimento de carreira", message: "Estou recomendando este conteudo porque acredito que vai contribuir muito para o seu desenvolvimento profissional e crescimento na carreira." },
  { id: "t2", label: "Projeto em andamento", message: "Este conteudo esta diretamente relacionado ao projeto que estamos trabalhando juntos. Vai ajudar a alinhar nosso conhecimento." },
  { id: "t3", label: "Competencia necessaria", message: "Identifiquei que este conteudo aborda competencias importantes para a sua funcao atual. Recomendo que assista quando puder." },
  { id: "t4", label: "Indicacao do gestor", message: "Como seu gestor, gostaria de recomendar este conteudo como parte do seu plano de desenvolvimento individual." },
  { id: "t5", label: "Mensagem livre", message: "" },
]

type Step = "select" | "message"

export function RecommendModal({ open, onClose, contentTitle }: RecommendModalProps) {
  const [step, setStep] = useState<Step>("select")
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Collaborator[]>([])
  const [templateId, setTemplateId] = useState("t1")
  const [message, setMessage] = useState(TEMPLATES[0].message)
  const [showTemplates, setShowTemplates] = useState(false)
  const [sent, setSent] = useState(false)

  const filtered = useMemo(() => {
    if (!search.trim()) return MOCK_COLLABORATORS
    const q = search.toLowerCase()
    return MOCK_COLLABORATORS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q)
    )
  }, [search])

  const toggle = (collaborator: Collaborator) => {
    setSelected((prev) =>
      prev.find((s) => s.id === collaborator.id)
        ? prev.filter((s) => s.id !== collaborator.id)
        : [...prev, collaborator]
    )
  }

  const handleSend = () => {
    setSent(true)
    setTimeout(() => {
      handleClose()
    }, 2000)
  }

  const handleClose = () => {
    setStep("select")
    setSearch("")
    setSelected([])
    setTemplateId("t1")
    setMessage(TEMPLATES[0].message)
    setShowTemplates(false)
    setSent(false)
    onClose()
  }

  const selectTemplate = (id: string) => {
    setTemplateId(id)
    const tmpl = TEMPLATES.find((t) => t.id === id)
    if (tmpl) setMessage(tmpl.message)
    setShowTemplates(false)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative w-full max-w-lg mx-4 bg-card rounded-2xl shadow-2xl border border-border/50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {sent ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <Check className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-semibold text-foreground">Recomendacao enviada!</h3>
            <p className="text-sm text-muted-foreground text-center">
              {selected.length} {selected.length === 1 ? "pessoa recebera" : "pessoas receberao"} sua recomendacao de &quot;{contentTitle}&quot;
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
              <div className="flex items-center gap-2">
                {step === "select" ? (
                  <UserPlus className="w-5 h-5 text-primary" />
                ) : (
                  <MessageSquare className="w-5 h-5 text-primary" />
                )}
                <h2 className="text-lg font-semibold text-foreground">
                  {step === "select" ? "Recomendar conteudo" : "Escrever mensagem"}
                </h2>
              </div>
              <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            <div className="px-6 pt-3 pb-1">
              <p className="text-sm text-muted-foreground truncate">
                <span className="font-medium text-foreground">{contentTitle}</span>
              </p>
            </div>

            {step === "select" ? (
              <>
                {/* Selected chips */}
                {selected.length > 0 && (
                  <div className="px-6 pt-3 flex flex-wrap gap-2">
                    {selected.map((s) => (
                      <span
                        key={s.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium"
                      >
                        {s.name}
                        <button onClick={() => toggle(s)} className="hover:text-primary/70">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Search */}
                <div className="px-6 pt-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar por nome, cargo ou departamento..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                </div>

                {/* Collaborator list */}
                <div className="px-6 py-3 max-h-[340px] overflow-y-auto space-y-1 scrollbar-thin">
                  {filtered.map((c) => {
                    const isSelected = selected.some((s) => s.id === c.id)
                    return (
                      <button
                        key={c.id}
                        onClick={() => toggle(c)}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-left",
                          isSelected ? "bg-primary/10" : "hover:bg-muted/50"
                        )}
                      >
                        <div className={cn("w-9 h-9 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-xs font-bold shrink-0", c.gradient)}>
                          {c.initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">{c.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{c.role} · {c.department}</p>
                        </div>
                        <div className={cn(
                          "w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors",
                          isSelected ? "bg-primary border-primary" : "border-border"
                        )}>
                          {isSelected && <Check className="w-3 h-3 text-primary-foreground" />}
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-border/50 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {selected.length} {selected.length === 1 ? "pessoa selecionada" : "pessoas selecionadas"}
                  </span>
                  <button
                    onClick={() => setStep("message")}
                    disabled={selected.length === 0}
                    className={cn(
                      "px-5 py-2 rounded-xl text-sm font-medium transition-all",
                      selected.length > 0
                        ? "bg-primary text-primary-foreground hover:opacity-90"
                        : "bg-muted text-muted-foreground cursor-not-allowed"
                    )}
                  >
                    Continuar
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Selected people badges */}
                <div className="px-6 pt-3 flex flex-wrap gap-2">
                  {selected.map((s) => (
                    <span
                      key={s.id}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-white text-xs font-medium bg-gradient-to-r",
                        s.gradient
                      )}
                    >
                      {s.initials}
                      <span>{s.name.split(" ")[0]}</span>
                    </span>
                  ))}
                </div>

                {/* Template selector */}
                <div className="px-6 pt-4">
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Template de mensagem
                  </label>
                  <div className="relative">
                    <button
                      onClick={() => setShowTemplates(!showTemplates)}
                      className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-sm text-foreground hover:bg-muted transition-colors"
                    >
                      <span>{TEMPLATES.find((t) => t.id === templateId)?.label}</span>
                      <ChevronDown className={cn("w-4 h-4 text-muted-foreground transition-transform", showTemplates && "rotate-180")} />
                    </button>
                    {showTemplates && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg z-10 overflow-hidden">
                        {TEMPLATES.map((t) => (
                          <button
                            key={t.id}
                            onClick={() => selectTemplate(t.id)}
                            className={cn(
                              "w-full px-4 py-2.5 text-left text-sm hover:bg-muted/50 transition-colors",
                              t.id === templateId ? "text-primary font-medium" : "text-foreground"
                            )}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Message textarea */}
                <div className="px-6 pt-3">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    placeholder="Escreva uma mensagem personalizada..."
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/50 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-border/50 flex items-center justify-between mt-2">
                  <button
                    onClick={() => setStep("select")}
                    className="px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={handleSend}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all"
                  >
                    <Send className="w-4 h-4" />
                    Enviar recomendacao
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
