
import Image from "next/image"
import { useEffect, useRef } from "react"
import { CountPill, Popover } from "@smartleader/ui"
import { Users, ImagePlus } from "lucide-react"
import { IconPicker, renderLucideIcon } from "@/components/studio/icon-picker"
import type { Company } from "@/lib/academy-data"

/** Vars HSL do tema local · copiadas pro portal do Popover (escapa do wrapper). */
const THEME_VAR_KEYS = [
  "--background",
  "--foreground",
  "--card",
  "--card-foreground",
  "--popover",
  "--popover-foreground",
  "--primary",
  "--primary-foreground",
  "--secondary",
  "--secondary-foreground",
  "--muted",
  "--muted-foreground",
  "--accent",
  "--accent-foreground",
  "--border",
  "--input",
  "--ring",
] as const

function stampRecommendationsPopoverTheme() {
  const inner = document.querySelector("[data-uc-recommendations-popover]")
  const panel = inner?.closest('[role="dialog"]') as HTMLElement | null
  if (!panel) return

  panel.classList.add("universidade-root")
  panel.style.maxWidth = "min(960px, 95vw)"

  const source = (document.querySelector(".uc-page-wrapper") ??
    document.querySelector(".universidade-root:not([role='dialog'])")) as HTMLElement | null
  if (!source) return

  const computed = getComputedStyle(source)
  for (const key of THEME_VAR_KEYS) {
    const value = computed.getPropertyValue(key).trim()
    if (value) panel.style.setProperty(key, value)
  }
}
export interface UniversityHeroSectionProps {
  /** Título principal. Suporta quebra de linha (Universidade\nCorporativa). */
  title?: string
  /** Subtítulo abaixo do título. */
  subtitle?: string
  /** 3 KPIs do hero (label + valor + ícone Lucide opcional).
   * `icon` é o nome PascalCase do componente Lucide. Quando `undefined`,
   * o componente cai no ícone default da posição (ver `DEFAULT_STAT_ICONS`). */
  stats?: { label: string; value: string; icon?: string }[]
  /** URL da imagem de fundo do hero. */
  backgroundImage?: string
  /** Object-position da imagem de fundo. */
  backgroundPosition?: string
  /** Empresa selecionada (afeta logo). */
  company?: Company | null
  /** Logo customizado pelo usuário (data URL ou path). */
  customLogoUrl?: string | null
  /** Callback de upload de logo. */
  onUploadLogo?: (url: string) => void
  /** Mostrar o popover "Recomendações do seu time". */
  showRecommendations?: boolean
  /** Conteúdo do popover de recomendações. */
  recommendationsContent?: React.ReactNode
  /** Quantos itens recomendados (badge). */
  recommendationsCount?: number
  /** Estado controlado do popover. */
  recommendationsOpen?: boolean
  onRecommendationsOpenChange?: (open: boolean) => void
  /** Quando true, permite editar título e subtítulo no canvas do studio. */
  isEditing?: boolean
  /** Callback quando o usuário edita o título no canvas. */
  onTitleChange?: (value: string) => void
  /** Callback quando o usuário edita o subtítulo no canvas. */
  onSubtitleChange?: (value: string) => void
  /** Callback quando o usuário edita os 3 KPIs do hero. */
  onStatsChange?: (next: { label: string; value: string; icon?: string }[]) => void
  /** Callback quando o usuário troca a imagem de fundo. */
  onBackgroundImageChange?: (dataUrl: string) => void
  /** Oculta o título (chave `hero.title` no rail). */
  hideTitle?: boolean
  /** Oculta o subtítulo (chave `hero.subtitle` no rail). */
  hideSubtitle?: boolean
}

const DEFAULT_STATS: { label: string; value: string; icon?: string }[] = [
  { label: "Conteúdo", value: "155" },
  { label: "Inscritos", value: "42.5K" },
  { label: "Satisfação", value: "93%" },
]

// Ícones default por posição do KPI. Usados como fallback quando o stat não
// tem `icon` definido — preserva o visual histórico do hero (BookOpen, Users,
// Trophy). Os nomes batem 1:1 com a chave exportada por `lucide-react`.
const DEFAULT_STAT_ICONS = ["BookOpen", "Users", "Trophy"] as const

export function UniversityHeroSection({
  title,
  subtitle,
  stats: statsProp,
  backgroundImage,
  backgroundPosition,
  company,
  customLogoUrl,
  onUploadLogo,
  showRecommendations = true,
  recommendationsContent,
  recommendationsCount,
  recommendationsOpen,
  onRecommendationsOpenChange,
  isEditing,
  onTitleChange,
  onSubtitleChange,
  onStatsChange,
  onBackgroundImageChange,
  hideTitle = false,
  hideSubtitle = false,
}: UniversityHeroSectionProps) {
  const logoInputRef = useRef<HTMLInputElement>(null)
  const bgInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!recommendationsOpen) return
    stampRecommendationsPopoverTheme()
    const observer = new MutationObserver(() => stampRecommendationsPopoverTheme())
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [recommendationsOpen])
  const isSmartleaderDefault = company == null || company.theme === "default"
  const resolvedTitle = title ?? "Universidade\nCorporativa"
  const resolvedSubtitle =
    subtitle ??
    "Acesse todas as academias de desenvolvimento e capacitação da organização. Escolha a sua trilha e comece a transformar sua carreira."
  const stats = statsProp ?? DEFAULT_STATS
  // Imagem padrão = foto da pessoa Smartleader. backgroundImage override só é
  // usada quando válida (string não vazia).
  const defaultHero = isSmartleaderDefault
    ? "/images/university-hero-person.png"
    : company?.heroImage ?? "/images/university-hero-person.png"
  const hasCustomHero =
    typeof backgroundImage === "string" && backgroundImage.length > 0
  const heroSrc = hasCustomHero ? backgroundImage : defaultHero
  const isDefaultHeroPos = !backgroundPosition && isSmartleaderDefault
  const heroPos = backgroundPosition ?? (isSmartleaderDefault ? "60% center" : "center")
  // Data URLs e imagens externas precisam de `unoptimized`; o Next.js Image
  // só consegue otimizar paths /images/... estáticos.
  const isDataUrl = hasCustomHero && backgroundImage.startsWith("data:")
  const shouldUnoptimize = isSmartleaderDefault || isDataUrl
  const hasCustomBrand = company != null && company.theme !== "default"

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !onUploadLogo) {
      e.target.value = ""
      return
    }
    // Data URL persiste entre refreshes (object URLs morrem ao fechar a aba).
    const reader = new FileReader()
    reader.onload = () => {
      onUploadLogo(reader.result as string)
    }
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  function handleBackgroundUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !onBackgroundImageChange) {
      e.target.value = ""
      return
    }
    // Usa data URL para persistir entre refreshes (object URLs morrem ao fechar a aba).
    const reader = new FileReader()
    reader.onload = () => {
      onBackgroundImageChange(reader.result as string)
    }
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  function updateStat(
    idx: number,
    patch: Partial<{ label: string; value: string; icon: string }>,
  ) {
    if (!onStatsChange) return
    const next = stats.map((s, i) => (i === idx ? { ...s, ...patch } : s))
    onStatsChange(next)
  }

  const titleLines = resolvedTitle.split("\n")
  const showRecommendationsButton = showRecommendations && recommendationsContent

  return (
    <section
      className="relative w-full bg-background uc-animate uc-fade-in uc-delay-0 overflow-hidden"
      style={{ minHeight: "clamp(504px, 62vh, 672px)" }}
    >
      <div className="absolute inset-0 z-0">
        {/* Imagem de fundo (sempre primeiro no DOM, sob os overlays) */}
        <Image
          key={heroSrc}
          src={heroSrc}
          alt=""
          fill
          sizes="100vw"
          className={
            isDefaultHeroPos
              ? "object-cover object-[75%_center] @[768px]:object-[60%_center]"
              : "object-cover"
          }
          style={isDefaultHeroPos ? undefined : { objectPosition: heroPos }}
          priority
          unoptimized={shouldUnoptimize}
        />

        {/* Overlays gradient — exatamente como na landing real */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, hsl(var(--background) / 0.92) 0%, hsl(var(--background) / 0.58) 32%, hsl(var(--background) / 0.2) 50%, transparent 55%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-background via-background/50 to-transparent pointer-events-none" />
        <div
          className="absolute left-0 top-0 bottom-0 w-[55%] max-w-full pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, hsl(var(--background) / 0.85) 0%, hsl(var(--background) / 0.5) 70%, transparent 100%)",
          }}
        />
        <div
          className="absolute top-0 left-0 w-[50%] h-24 pointer-events-none"
          style={{
            background:
              "linear-gradient(to bottom, hsl(var(--background) / 0.42) 0%, transparent 100%)",
          }}
        />

        {/* Overlay clicável APENAS no edit mode — fica POR CIMA dos overlays
            visuais mas com pointer-events-auto, e usa transparente + hover.
            Está restrito à parte direita (onde a pessoa aparece) para não
            interferir nos textos/KPIs editáveis à esquerda. */}
        {isEditing && onBackgroundImageChange && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              bgInputRef.current?.click()
            }}
            className="group absolute right-0 top-0 bottom-0 w-[45%] cursor-pointer focus:outline-none"
            aria-label="Trocar foto de fundo do hero"
            title="Clique para trocar a foto"
          >
            <span className="absolute inset-0 bg-violet-500/0 group-hover:bg-violet-500/10 transition-colors pointer-events-none" />
            <span className="absolute top-1/2 right-8 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/80 backdrop-blur-md text-white text-sm font-medium border border-white/30 shadow-2xl">
                <ImagePlus className="h-4 w-4" />
                Clique para trocar a foto
              </span>
            </span>
          </button>
        )}
      </div>

      <div className="relative z-20 flex items-center justify-between gap-2 px-4 md:px-8 pt-6 pb-0">
        {/* Botões de edição da foto - só em modo edit do studio */}
        {isEditing && onBackgroundImageChange ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                bgInputRef.current?.click()
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold border border-violet-400/40 shadow-lg shadow-violet-600/40 transition-all hover:scale-105"
              title="Trocar foto de fundo (ou clique direto na imagem)"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Trocar foto de fundo
            </button>
            {hasCustomHero && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onBackgroundImageChange("")
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-black/60 hover:bg-black/80 text-white text-xs font-medium backdrop-blur-sm border border-white/20 shadow-md transition-colors"
                title="Voltar para a foto original da Smartleader"
              >
                Voltar ao original
              </button>
            )}
          </div>
        ) : (
          <span aria-hidden />
        )}

        <input
          ref={bgInputRef}
          type="file"
          accept="image/*"
          onChange={handleBackgroundUpload}
          className="hidden"
        />

        {showRecommendationsButton && (
          <Popover
            open={recommendationsOpen}
            onOpenChange={onRecommendationsOpenChange}
            placement="bottom-end"
            className="universidade-root p-0 overflow-hidden max-w-[min(960px,95vw)]"
            trigger={
              <CountPill
                icon={<Users />}
                count={recommendationsCount}
                /* Usa a cor `primary` do tema local da Universidade (laranja
                   no tema default, ou cor da empresa atual quando o usuario
                   troca de theme). O sml-ui default seria brand-500 (azul). */
                badgeColor="hsl(var(--primary))"
                badgeTextColor="hsl(var(--primary-foreground))"
                className="uc-animate uc-fade-up uc-delay-1 flex-shrink-0 max-w-[min(100%,220px)]"
              >
                <span className="@[480px]:hidden">Recomendações</span>
                <span className="hidden @[480px]:inline">Recomendações do seu time</span>
              </CountPill>
            }
          >
            <div
              data-uc-recommendations-popover
              className="w-[min(960px,95vw)] max-h-[min(75vh,520px)] overflow-hidden flex flex-col bg-[hsl(var(--popover))] text-[hsl(var(--popover-foreground))]"
            >
              <div className="overflow-y-auto flex-1 p-4">{recommendationsContent}</div>
            </div>
          </Popover>
        )}
      </div>

      <div
        className="relative z-10 grid grid-cols-1 gap-0 px-4 md:px-8 pt-10 pb-0 max-w-[1440px] mx-auto uc-animate uc-fade-up uc-delay-1"
        style={{ minHeight: "clamp(336px, 43vh, 504px)" }}
      >
        <div className="flex flex-col justify-center pb-12 pr-0 md:pr-12 min-w-0">
          {(() => {
            // Conteúdo interno do logo (mesmo em modo edit ou estático)
            const logoContent = customLogoUrl ? (
              <img
                src={customLogoUrl}
                alt="Logo"
                className="h-7 w-auto object-contain max-w-[160px]"
              />
            ) : hasCustomBrand && company?.logoImage ? (
              <Image
                src={company.logoImage}
                alt={company.name}
                width={96}
                height={29}
                className="h-7 w-auto object-contain"
              />
            ) : hasCustomBrand && company ? (
              <span className={`text-base ${company.logoStyle}`}>{company.logoText}</span>
            ) : (
              <>
                <Image
                  src="/images/icon-logo.png"
                  alt="Smartleader"
                  width={26}
                  height={26}
                  className="h-[26px] w-[26px] object-contain"
                />
                <span className="text-foreground/70 text-[13px] tracking-[0.3em] font-light uppercase">
                  Smartleader
                </span>
              </>
            )

            const isLogoEditable = Boolean(isEditing && onUploadLogo)
            const isLogoCustom = Boolean(customLogoUrl)

            return (
              <div className="flex items-center gap-2 mb-4">
                {isLogoEditable || company ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      logoInputRef.current?.click()
                    }}
                    className={`group/hl relative inline-flex items-center gap-2 px-2 py-1 -mx-2 -my-1 rounded-md transition-all ${
                      isLogoEditable
                        ? "border border-dashed border-foreground/20 hover:border-foreground/50 hover:bg-foreground/5"
                        : "hover:opacity-80"
                    }`}
                    title="Clique para alterar o logo"
                  >
                    {logoContent}
                    {isLogoEditable && (
                      <span className="ml-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium uppercase tracking-wider bg-violet-500/15 text-violet-300 opacity-0 group-hover/hl:opacity-100 transition-opacity">
                        <ImagePlus className="h-2.5 w-2.5" />
                        Trocar
                      </span>
                    )}
                  </button>
                ) : (
                  <div className="flex items-center gap-2">{logoContent}</div>
                )}

                {isLogoEditable && isLogoCustom && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onUploadLogo?.("")
                    }}
                    className="text-[10px] text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
                    title="Voltar ao logo Smartleader original"
                  >
                    Voltar ao original
                  </button>
                )}

                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </div>
            )
          })()}

          {!hideTitle && isEditing && onTitleChange ? (
            <textarea
              value={resolvedTitle}
              onChange={(e) => onTitleChange(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              rows={2}
              className="relative mb-4 w-full min-w-0 resize-none bg-transparent border border-dashed border-foreground/20 hover:border-foreground/40 focus:border-primary/50 rounded-lg px-3 py-2 focus:outline-none text-foreground font-extrabold leading-[1.08] text-[1.75rem] @[480px]:text-5xl @[640px]:text-6xl @[900px]:text-[4rem] break-words"
            />
          ) : !hideTitle ? (
            <div className="relative mb-4 min-w-0">
              <h1 className="text-foreground font-extrabold leading-[1.08] text-[1.75rem] @[480px]:text-5xl @[640px]:text-6xl @[900px]:text-[4rem] break-words">
                {titleLines.map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < titleLines.length - 1 && <br />}
                  </span>
                ))}
              </h1>
            </div>
          ) : null}

          {!hideSubtitle && isEditing && onSubtitleChange ? (
            <textarea
              value={resolvedSubtitle}
              onChange={(e) => onSubtitleChange(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              rows={3}
              className="w-full max-w-xl min-w-0 resize-y bg-transparent border border-dashed border-foreground/20 hover:border-foreground/40 focus:border-primary/50 rounded-lg px-3 py-2 mb-6 focus:outline-none text-foreground text-sm @[480px]:text-base leading-relaxed"
            />
          ) : !hideSubtitle ? (
            <p className="text-foreground text-sm @[480px]:text-base leading-relaxed max-w-xl mb-6">
              {resolvedSubtitle}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5 @[480px]:gap-4">
            {stats.slice(0, 3).map((stat, i) => {
              // Fallback: se o stat não trouxer `icon`, usa o default daquela
              // posição. Mantém compatibilidade com configs antigas (sem icon).
              const iconName = stat.icon ?? DEFAULT_STAT_ICONS[i] ?? "BookOpen"
              const isEditingStats = Boolean(isEditing && onStatsChange)
              return (
                <div key={i} className="flex items-center gap-2 @[480px]:gap-2.5 min-w-0">
                  <div className="flex items-center justify-center h-8 w-8 @[480px]:h-11 @[480px]:w-11 rounded-lg bg-primary/20 border border-primary/30 shrink-0">
                    {isEditingStats ? (
                      <IconPicker
                        value={iconName}
                        onChange={(name) => updateStat(i, { icon: name })}
                        size={18}
                        triggerTitle="Trocar ícone"
                        triggerClassName="w-8 h-8 @[480px]:w-10 @[480px]:h-10 text-primary"
                      />
                    ) : (
                      renderLucideIcon(iconName, {
                        className: "h-3.5 w-3.5 @[480px]:h-5 @[480px]:w-5 text-primary",
                      })
                    )}
                  </div>
                  {isEditingStats ? (
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <input
                        type="text"
                        value={stat.value}
                        onChange={(e) => updateStat(i, { value: e.target.value })}
                        onClick={(e) => e.stopPropagation()}
                        className="w-[64px] @[480px]:w-[72px] bg-transparent border border-dashed border-foreground/20 hover:border-foreground/40 focus:border-primary/50 rounded px-1.5 py-0 focus:outline-none text-foreground font-bold text-sm @[480px]:text-base leading-tight"
                      />
                      <input
                        type="text"
                        value={stat.label}
                        onChange={(e) => updateStat(i, { label: e.target.value })}
                        onClick={(e) => e.stopPropagation()}
                        className="w-[64px] @[480px]:w-[72px] bg-transparent border border-dashed border-foreground/20 hover:border-foreground/40 focus:border-primary/50 rounded px-1.5 py-0 focus:outline-none text-muted-foreground text-[10px]"
                      />
                    </div>
                  ) : (
                    <div className="min-w-0">
                      <div className="text-foreground font-bold text-sm @[480px]:text-lg leading-tight">
                        {stat.value}
                      </div>
                      <div className="text-muted-foreground text-[10px] @[480px]:text-xs truncate">
                        {stat.label}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
