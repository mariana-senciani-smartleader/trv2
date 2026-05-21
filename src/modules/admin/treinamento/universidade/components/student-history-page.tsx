
import { useState } from "react"
import Image from "next/image"
import {
  Play,
  BookOpen,
  Heart,
  Download,
  Share2,
  Copy,
  Mail,
  CheckCircle2,
  Clock,
  ChevronDown,
  Award,
  Sparkles,
} from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import {
  MOCK_STUDENT_IN_PROGRESS,
  MOCK_STUDENT_COMPLETED,
  MOCK_STUDENT_FAVORITES,
} from "@/lib/student-history-mock"

// ─── Helpers ─────────────────────────────────────────────────────────────────

function openCertificateWindow(programName: string, dateStr: string, autoPrint: boolean) {
  if (typeof window === "undefined") return
  const win = window.open("", "_blank", "width=700,height=900")
  if (!win) return
  const safe = (s: string) => s.replace(/</g, "&lt;")
  win.document.write(`<!DOCTYPE html><html><head>
    <meta charset="utf-8"><title>Certificado - ${safe(programName)}</title>
    <style>
      *{margin:0;padding:0;box-sizing:border-box;}
      body{font-family:Georgia,'Times New Roman',serif;background:#f5f5f5;padding:24px;display:flex;justify-content:center;align-items:center;min-height:100vh;}
      .cert{background:linear-gradient(135deg,#fdfbf7 0%,#f8f6f0 100%);color:#1a1a1a;max-width:640px;width:100%;padding:48px 56px;border:4px double #1a1a1a;box-shadow:0 0 0 1px #b8860b,inset 0 0 60px rgba(184,134,11,0.06);position:relative;}
      .cert::before{content:'';position:absolute;inset:12px;border:1px solid rgba(184,134,11,0.4);pointer-events:none;}
      .cert h1{font-size:11px;letter-spacing:0.4em;text-transform:uppercase;text-align:center;margin-bottom:8px;color:#333;}
      .cert .ack{font-size:9px;letter-spacing:0.2em;text-transform:uppercase;text-align:center;margin-bottom:16px;color:#555;}
      .cert .name{font-size:22px;font-weight:700;text-align:center;text-decoration:underline;text-underline-offset:4px;margin-bottom:12px;}
      .cert .completed{font-size:9px;letter-spacing:0.2em;text-transform:uppercase;text-align:center;margin-bottom:8px;color:#555;}
      .cert .program{font-size:16px;font-weight:600;text-align:center;text-decoration:underline;margin-bottom:32px;}
      .cert .bottom{display:flex;justify-content:space-between;align-items:flex-end;margin-top:32px;flex-wrap:wrap;gap:24px;}
      .cert .seal{width:80px;height:80px;border:2px solid #b8860b;border-radius:50%;background:linear-gradient(145deg,#fef9e6,#f0e6c8);display:flex;align-items:center;justify-content:center;flex-shrink:0;}
      .cert .seal span{font-size:8px;text-transform:uppercase;text-align:center;line-height:1.2;color:#333;padding:4px;}
      .cert .signed{flex:1;min-width:120px;text-align:center;font-size:9px;letter-spacing:0.1em;text-transform:uppercase;color:#555;}
      .cert .logo{width:80px;height:56px;border:1px dashed #999;background:#eee;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:8px;color:#666;flex-shrink:0;}
    </style></head><body>
    <div class="cert">
      <h1>Certificate of Achievement</h1>
      <p class="ack">This acknowledges that</p>
      <p class="name">Nome do colaborador</p>
      <p class="completed">has successfully completed the</p>
      <p class="program">${safe(programName)}</p>
      <div class="bottom">
        <div class="seal"><span>${safe(dateStr)}</span></div>
        <p class="signed">Signed, Gestor Responsável</p>
        <div class="logo">Logo</div>
      </div>
    </div></body></html>`)
  win.document.close()
  win.focus()
  if (autoPrint) setTimeout(() => { win.print(); win.onafterprint = () => win.close() }, 300)
}

// ─── Certificate preview (mesmo componente do VideoDetailModal) ───────────────

function CertificatePreview({ title, dateLabel }: { title: string; dateLabel: string }) {
  return (
    <div
      className="relative w-full rounded-sm overflow-hidden font-serif"
      style={{
        background: "linear-gradient(165deg, #fdfbf7 0%, #f6f2ea 50%, #f0ebe0 100%)",
        boxShadow:
          "0 4px 24px rgba(0,0,0,0.08), 0 0 0 4px #1a1a1a, 0 0 0 5px #b8860b, inset 0 0 0 1px rgba(184,134,11,0.15)",
      }}
    >
      <div className="absolute inset-3 pointer-events-none rounded-sm border border-amber-700/30 dark:border-amber-500/25" aria-hidden />
      <div className="absolute inset-5 pointer-events-none rounded border border-amber-600/15 dark:border-amber-500/15" aria-hidden />

      <div className="relative p-8 sm:p-12 text-[#1a1a1a] dark:text-[#e8e4dc]">
        <div className="flex items-center justify-center gap-4 mb-6">
          <span className="h-px flex-1 max-w-[80px] bg-amber-700/40 dark:bg-amber-500/30" />
          <span className="text-amber-800/60 dark:text-amber-400/50 text-lg">✦</span>
          <span className="h-px flex-1 max-w-[80px] bg-amber-700/40 dark:bg-amber-500/30" />
        </div>

        <p className="text-[11px] sm:text-xs uppercase tracking-[0.38em] text-center font-medium text-[#444] dark:text-[#b8b4a8] mb-2">
          Certificate of Achievement
        </p>
        <div className="h-px w-24 mx-auto mb-6 bg-amber-700/30 dark:bg-amber-500/25" />
        <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-center text-[#555] dark:text-[#a09a8c] mb-4">
          This acknowledges that
        </p>
        <p className="text-xl sm:text-2xl font-bold text-center underline decoration-2 decoration-amber-700/50 dark:decoration-amber-500/40 underline-offset-3 mb-3">
          Nome do colaborador
        </p>
        <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-center text-[#555] dark:text-[#a09a8c] mb-2">
          has successfully completed the
        </p>
        <p className="text-base sm:text-lg font-semibold text-center underline decoration-2 decoration-amber-700/40 dark:decoration-amber-500/30 underline-offset-2 mb-8">
          {title}
        </p>

        <div className="flex items-center justify-center gap-6 mb-8">
          <span className="h-px flex-1 max-w-[60px] bg-amber-700/30 dark:bg-amber-500/25" />
          <span className="text-amber-800/50 dark:text-amber-400/40 text-sm">◆</span>
          <span className="h-px flex-1 max-w-[60px] bg-amber-700/30 dark:bg-amber-500/25" />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <div
            className="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center text-center border-2 border-amber-700/50 dark:border-amber-500/40"
            style={{ background: "linear-gradient(145deg,#fef9e8 0%,#f0e6c8 50%,#e8dbb8 100%)", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.6),0 2px 6px rgba(0,0,0,0.08)" }}
          >
            <span className="text-[8px] sm:text-[9px] uppercase font-medium px-2 leading-tight text-[#333] dark:text-[#c4bca8]">
              {dateLabel}
            </span>
          </div>
          <div className="flex-1 min-w-[140px] text-center">
            <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#555] dark:text-[#a09a8c]">
              Signed, Gestor Responsável
            </p>
          </div>
          <div className="flex-shrink-0 w-20 h-14 sm:w-24 sm:h-16 rounded flex items-center justify-center border border-dashed border-amber-700/35 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-900/20">
            <span className="text-[8px] sm:text-[9px] text-amber-800/60 dark:text-amber-400/50 uppercase">Seu logo</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── WhatsApp / Telegram SVGs ─────────────────────────────────────────────────

function IconWhatsApp({ className }: { className?: string }) {
  return (
    <svg className={cn("size-4 shrink-0", className)} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  )
}

function IconTelegram({ className }: { className?: string }) {
  return (
    <svg className={cn("size-4 shrink-0", className)} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  )
}

// ─── Empty State ─────────────────────────────────────────────────────────────

function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: {
  icon: typeof BookOpen
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/70 bg-card/30 px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted/50 text-muted-foreground">
        <Icon className="h-7 w-7" strokeWidth={1.5} />
      </div>
      <h3 className="text-foreground text-base font-semibold">{title}</h3>
      <p className="text-muted-foreground mt-2 max-w-sm text-sm leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" className="mt-6 rounded-full" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

// ─── StudentHistoryPage ───────────────────────────────────────────────────────

interface StudentHistoryPageProps {
  onExploreAcademy?: () => void
}

export function StudentHistoryPage({ onExploreAcademy }: StudentHistoryPageProps) {
  const inProgress = MOCK_STUDENT_IN_PROGRESS
  const completed = MOCK_STUDENT_COMPLETED
  const favorites = MOCK_STUDENT_FAVORITES

  // per-card certificate expanded state
  const [expandedCertId, setExpandedCertId] = useState<string | null>(null)

  const handleDownload = (title: string, dateLabel: string) => {
    openCertificateWindow(title, dateLabel, true)
  }

  const handleShare = (type: "copy" | "email" | "whatsapp" | "telegram", title: string) => {
    const text = `Concluí o curso "${title}" na Smartleader.`
    const url = typeof window !== "undefined" ? window.location.href : ""
    if (type === "copy") navigator.clipboard?.writeText(`${text}\n${url}`)
    if (type === "email") window.open(`mailto:?subject=${encodeURIComponent("Meu certificado - Smartleader")}&body=${encodeURIComponent(`${text}\n\n${url}`)}`, "_blank", "noopener")
    if (type === "whatsapp") window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener,noreferrer")
    if (type === "telegram") window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer")
  }

  return (
    <div className="uc-page-wrapper w-full bg-background">
      <div className="mx-auto max-w-4xl px-4 py-6 md:px-8">

        {/* ── Header ── */}
        <div className="mb-6">
          <h1 className="text-foreground text-2xl font-bold tracking-tight">Meu histórico</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Conquistas, progresso e o que você guardou para revisitar.
          </p>
        </div>

        {/* ── Tabs — mesmo estilo do VideoDetailModal (underline) ── */}
        <Tabs defaultValue="progress" className="w-full">
          <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0 h-auto gap-0 mb-0">
            {([
              { value: "progress", label: "Em andamento", count: inProgress.length },
              { value: "done",     label: "Concluídos",   count: completed.length  },
              { value: "favorites",label: "Meus favoritos",count: favorites.length },
            ] as const).map(({ value, label, count }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="rounded-none border-b-2 border-transparent bg-transparent px-4 py-3 text-sm font-medium text-muted-foreground data-[state=active]:text-foreground data-[state=active]:border-primary data-[state=active]:shadow-none"
              >
                {label}
                {count > 0 && (
                  <span className="ml-2 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {count}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* ── Em andamento ── */}
          <TabsContent value="progress" className="mt-6 focus-visible:outline-none">
            {inProgress.length === 0 ? (
              <EmptyState icon={Sparkles} title="Nada em andamento por aqui" description="Explore a Academia e comece uma trilha. Seu progresso aparecerá automaticamente aqui." actionLabel="Explorar Academia" onAction={onExploreAcademy} />
            ) : (
              <div className="space-y-4">
                <h2 className="text-foreground font-bold text-base">Conteúdos em andamento</h2>
                <ul className="space-y-3" role="list">
                  {inProgress.map((item) => (
                    <li key={item.id} className="rounded-lg border border-border bg-card overflow-hidden">
                      <div className="flex gap-4 p-4">
                        {/* Thumbnail */}
                        <div className="relative h-[72px] w-[128px] shrink-0 overflow-hidden rounded-md bg-muted">
                          <Image
                            src={item.thumbnail}
                            alt={item.title}
                            fill
                            sizes="128px"
                            className="object-cover"
                          />
                          {/* Progress overlay bar at bottom */}
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/40">
                            <div
                              className="h-full bg-primary transition-all"
                              style={{ width: `${item.progressPct}%` }}
                            />
                          </div>
                        </div>

                        {/* Info */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-start">
                          <div className="min-w-0">
                            <p className="text-foreground text-sm font-semibold leading-snug line-clamp-2">{item.title}</p>
                            <p className="text-muted-foreground text-xs mt-0.5">{item.academyName}</p>
                            <p className="text-muted-foreground text-xs mt-1 flex items-center gap-1.5">
                              <Clock className="h-3 w-3 shrink-0 opacity-70" aria-hidden />
                              Último acesso · {item.lastAccessLabel}
                            </p>
                          </div>
                          <div className="w-full sm:w-40 sm:pt-0.5 shrink-0">
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <span className="text-muted-foreground text-xs">Progresso</span>
                              <span className="text-foreground text-xs font-semibold tabular-nums">{item.progressPct}%</span>
                            </div>
                            <Progress value={item.progressPct} className="h-1.5 bg-secondary/80" />
                          </div>
                        </div>
                      </div>
                      <div className="border-t border-border px-4 py-2.5 flex items-center gap-2">
                        <Button size="sm" className="rounded-full h-8" onClick={onExploreAcademy}>
                          <Play className="h-3 w-3 mr-1.5 fill-current" />
                          Continuar de onde parou
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>

          {/* ── Concluídos ── */}
          <TabsContent value="done" className="mt-6 focus-visible:outline-none">
            {completed.length === 0 ? (
              <EmptyState icon={BookOpen} title="Você ainda não concluiu nenhum curso" description="Que tal explorar a Academia? Cada conclusão entra aqui com certificado disponível para download." actionLabel="Ir para a Academia" onAction={onExploreAcademy} />
            ) : (
              <div className="space-y-4">
                <h2 className="text-foreground font-bold text-base">Conteúdos concluídos</h2>
                <ul className="space-y-3" role="list">
                  {completed.map((item) => {
                    const isExpanded = expandedCertId === item.id
                    const courseName = `${item.title} — ${item.academyName}`
                    return (
                      <li key={item.id} className="rounded-lg border border-border bg-card overflow-hidden">
                        {/* Row */}
                        <div className="flex gap-4 p-4">
                          {/* Thumbnail com badge de concluído */}
                          <div className="relative h-[72px] w-[128px] shrink-0 overflow-hidden rounded-md bg-muted">
                            <Image
                              src={item.thumbnail}
                              alt={item.title}
                              fill
                              sizes="128px"
                              className="object-cover"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <CheckCircle2 className="h-6 w-6 text-emerald-400 drop-shadow" aria-hidden />
                            </div>
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="text-foreground text-sm font-semibold leading-snug line-clamp-2">{item.title}</p>
                              <p className="text-muted-foreground text-xs mt-0.5">{item.academyName}</p>
                              <p className="text-muted-foreground text-xs mt-1 flex items-center gap-1.5">
                                <Award className="h-3 w-3 shrink-0 opacity-70" aria-hidden />
                                Concluído em {item.completedAtLabel}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <Button
                                size="sm"
                                className="rounded-full"
                                onClick={() => handleDownload(item.title, item.completedAtLabel)}
                              >
                                <Download className="h-3.5 w-3.5 mr-1.5" />
                                Baixar certificado
                              </Button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button size="sm" variant="outline" className="rounded-full border-border">
                                    <Share2 className="h-3.5 w-3.5 mr-1.5" />
                                    Compartilhar
                                    <ChevronDown className="h-3.5 w-3.5 ml-1.5" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="min-w-[200px] z-[200]">
                                  <DropdownMenuItem onClick={() => handleShare("copy", item.title)}>
                                    <Copy className="h-4 w-4 mr-2" /> Copiar link
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleShare("email", item.title)}>
                                    <Mail className="h-4 w-4 mr-2" /> E-mail
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleShare("whatsapp", item.title)}>
                                    <IconWhatsApp className="mr-2" /> WhatsApp
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleShare("telegram", item.title)}>
                                    <IconTelegram className="mr-2" /> Telegram
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="rounded-full text-muted-foreground hover:text-foreground"
                                onClick={() => setExpandedCertId(isExpanded ? null : item.id)}
                              >
                                {isExpanded ? "Ocultar" : "Visualizar"}
                              </Button>
                            </div>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="border-t border-border px-4 pb-4 pt-4 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
                            <CertificatePreview title={courseName} dateLabel={item.completedAtLabel} />
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </TabsContent>

          {/* ── Meus favoritos ── */}
          <TabsContent value="favorites" className="mt-6 focus-visible:outline-none">
            {favorites.length === 0 ? (
              <EmptyState icon={Heart} title="Nenhum favorito ainda" description="Use o coração nos cards da Academia para guardar cursos — eles aparecerão aqui quando quiser revisitar." actionLabel="Explorar conteúdos" onAction={onExploreAcademy} />
            ) : (
              <div className="space-y-4">
                <h2 className="text-foreground font-bold text-base">Salvos para revisitar</h2>
                <ul className="space-y-3" role="list">
                  {favorites.map((item) => (
                    <li key={item.id} className="rounded-lg border border-border bg-card p-4">
                      <div className="flex gap-4">
                        {/* Thumbnail */}
                        <div className="relative h-[72px] w-[128px] shrink-0 overflow-hidden rounded-md bg-muted">
                          <Image
                            src={item.thumbnail}
                            alt={item.title}
                            fill
                            sizes="128px"
                            className="object-cover"
                          />
                          {/* Heart overlay */}
                          <div className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm">
                            <Heart className="h-3 w-3 fill-primary text-primary" aria-hidden />
                          </div>
                        </div>

                        {/* Info + action */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
                          <div className="min-w-0">
                            <p className="text-foreground text-sm font-semibold leading-snug line-clamp-2">{item.title}</p>
                            <p className="text-muted-foreground text-xs mt-0.5">{item.academyName}</p>
                            <p className="text-muted-foreground text-xs mt-1">{item.savedAtLabel}</p>
                          </div>
                          <Button variant="outline" size="sm" className="rounded-full border-border shrink-0 w-full sm:w-auto" onClick={onExploreAcademy}>
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                            Abrir curso
                          </Button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
