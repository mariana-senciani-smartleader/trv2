
import { useState } from "react"
import { X, ChevronDown, ChevronRight, Plus, Trash2, Upload, Sparkles, Loader2 } from "lucide-react"
import type { PageBlock } from "@/lib/studio/studio-types"
import { getBlockDefinition } from "@/lib/studio/block-registry"
import { ACADEMY_CATEGORY_OPTIONS } from "./block-preview"
import { learningTrails } from "@/lib/content-data"

interface PropertiesPanelProps {
  block: PageBlock
  onUpdate: (props: Record<string, unknown>) => void
  onClose: () => void
  /** Quando true, não mostra o header (título e botão fechar); usado dentro do StudioRightPanel */
  embedded?: boolean
}

function Section({
  title,
  defaultOpen = true,
  children,
}: {
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="border-b border-white/5">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-300 transition-colors"
      >
        {title}
        {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
      </button>
      {open && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </div>
  )
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="block text-[11px] font-medium text-gray-400 mb-1">{children}</label>
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <input
        type="text"
        value={value || ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-colors"
      />
    </div>
  )
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <textarea
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-colors resize-none"
      />
    </div>
  )
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (v: string) => void
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <select
        value={value || options[0]?.value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-colors appearance-none"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#1a1a2e]">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}

function ToggleField({
  label,
  value,
  onChange,
}: {
  label: string
  value: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-medium text-gray-400">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        aria-label={label}
        onClick={() => onChange(!value)}
        className={`relative w-9 h-5 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 ${
          value ? "bg-violet-600" : "bg-white/10"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
            value ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  )
}

function SliderField({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
}: {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  onChange: (v: number) => void
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <FieldLabel>{label}</FieldLabel>
        <span className="text-[11px] text-gray-500">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-violet-600"
      />
    </div>
  )
}

function NumberInput({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min?: number
  max?: number
  onChange: (v: number) => void
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-colors"
      />
    </div>
  )
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value || "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded-lg border border-white/10 cursor-pointer bg-transparent"
        />
        <input
          type="text"
          value={value || "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white font-mono focus:outline-none focus:border-violet-500/50 transition-colors"
        />
      </div>
    </div>
  )
}

/** Sugestões pré-geradas para geração de imagem com IA (Nano Banana Pro) */
const AI_IMAGE_SUGGESTIONS = [
  "Banner corporativo moderno, profissionais em reunião, tons azul e branco",
  "Universidade corporativa, ambiente de aprendizagem, luz natural, abstrato",
  "Equipe diversa em treinamento, sala de aula corporativa, profissional",
  "Hero de landing page, gradiente suave, minimalista, alta qualidade",
  "Conceito de liderança e desenvolvimento, ícones abstratos, corporativo",
  "Workshop de inovação, pessoas colaborando, ambiente criativo",
]

/** Chama a API Nano Banana Pro via rota do servidor (usa NANO_BANANA_PRO_API_KEY). */
async function generateImageFromPrompt(prompt: string): Promise<string> {
  const res = await fetch("/api/generate-image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Erro ${res.status}`)
  if (!data.url) throw new Error("Resposta sem URL de imagem")
  return data.url
}

function ImageField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  const [aiPrompt, setAiPrompt] = useState("")
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => onChange(reader.result as string)
    reader.readAsDataURL(file)
  }

  async function handleGenerateAi() {
    const prompt = aiPrompt.trim() || AI_IMAGE_SUGGESTIONS[0]
    if (!prompt || aiLoading) return
    setAiLoading(true)
    setAiError(null)
    try {
      const url = await generateImageFromPrompt(prompt)
      onChange(url)
      setAiPrompt("")
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Falha ao gerar imagem")
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      {value && (
        <div className="mb-2 rounded-lg overflow-hidden border border-border">
          <img src={value} alt="" className="w-full h-24 object-cover" />
        </div>
      )}

      {/* Gerar com IA (Nano Banana Pro) */}
      <div className="mb-3 p-2.5 rounded-lg bg-primary/5 border border-primary/20">
        <p className="text-[10px] font-semibold text-primary uppercase tracking-wider mb-2 flex items-center gap-1">
          <Sparkles className="h-3 w-3" />
          Gerar com IA (Nano Banana Pro)
        </p>
        <textarea
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
          placeholder="Descreva a imagem que deseja gerar..."
          rows={2}
          className="w-full px-2.5 py-1.5 rounded-lg bg-background border border-border text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary resize-none"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {AI_IMAGE_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setAiPrompt(suggestion)}
              className="px-2 py-1 rounded-md text-[10px] text-muted-foreground bg-muted/50 hover:bg-muted hover:text-foreground transition-colors truncate max-w-full"
              title={suggestion}
            >
              {suggestion.slice(0, 28)}…
            </button>
          ))}
        </div>
        {aiError && (
          <p className="mt-2 text-[10px] text-destructive">{aiError}</p>
        )}
        <button
          type="button"
          onClick={handleGenerateAi}
          disabled={aiLoading}
          className="mt-2 w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-primary-foreground bg-primary hover:opacity-90 disabled:opacity-60 transition-colors"
        >
          {aiLoading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Gerando...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Gerar imagem
            </>
          )}
        </button>
      </div>

      <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-pointer">
        <Upload className="h-3.5 w-3.5" />
        <span>{value ? "Trocar imagem" : "Upload de imagem"}</span>
        <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
      </label>
      <input
        type="text"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="ou cole a URL da imagem"
        className="w-full mt-1.5 px-3 py-1.5 rounded-lg bg-muted border border-border text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary transition-colors"
      />
    </div>
  )
}

function ArrayField({
  label,
  items,
  fields,
  onChange,
}: {
  label: string
  items: Record<string, string>[]
  fields: { key: string; label: string }[]
  onChange: (items: Record<string, string>[]) => void
}) {
  function updateItem(index: number, key: string, value: string) {
    const updated = items.map((item, i) =>
      i === index ? { ...item, [key]: value } : item
    )
    onChange(updated)
  }

  function addItem() {
    const empty = Object.fromEntries(fields.map((f) => [f.key, ""]))
    onChange([...items, empty])
  }

  function removeItem(index: number) {
    onChange(items.filter((_, i) => i !== index))
  }

  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="p-2.5 rounded-lg bg-white/3 border border-white/5 space-y-2">
            {fields.map((field) => (
              <div key={field.key}>
                <span className="text-[10px] text-gray-500">{field.label}</span>
                <input
                  type="text"
                  value={item[field.key] || ""}
                  onChange={(e) => updateItem(index, field.key, e.target.value)}
                  className="w-full px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-violet-500/50 transition-colors"
                />
              </div>
            ))}
            <button
              onClick={() => removeItem(index)}
              className="flex items-center gap-1 text-[10px] text-red-400 hover:text-red-300 transition-colors"
            >
              <Trash2 className="h-2.5 w-2.5" />
              Remover
            </button>
          </div>
        ))}
        <button
          onClick={addItem}
          className="flex items-center gap-1.5 w-full justify-center py-1.5 rounded-lg border border-dashed border-white/10 text-xs text-gray-400 hover:text-white hover:border-white/20 transition-colors"
        >
          <Plus className="h-3 w-3" />
          Adicionar
        </button>
      </div>
    </div>
  )
}

/** Props dinamicas de um PageBlock, tipadas por chave conhecida (todas opcionais). */
interface BlockPropValues {
  alignment?: string
  autoplay?: boolean
  backgroundImageUrl?: string
  categoryId?: string
  columns?: number
  content?: string
  contentId?: string
  ctaLink?: string
  ctaText?: string
  description?: string
  headingLevel?: string
  height?: number
  imagePosition?: string
  imageUrl?: string
  intervalMs?: number
  isFirstRow?: boolean
  items?: Record<string, string>[]
  layout?: string
  link?: string
  logoUrl?: string
  maxItems?: number
  overlayColor?: string
  overlayEnabled?: boolean
  overlayOpacity?: number
  placeholder?: string
  showShortcut?: boolean
  source?: string
  stats?: Record<string, string>[]
  style?: string
  subtitle?: string
  text?: string
  title?: string
  trailId?: string
  variant?: string
  videoUrl?: string
}

function BlockFields({
  block,
  onUpdate,
}: {
  block: PageBlock
  onUpdate: (props: Record<string, unknown>) => void
}) {
  const p = block.props as BlockPropValues

  function set(key: string, value: unknown) {
    onUpdate({ ...p, [key]: value })
  }

  switch (block.type) {
    case "hero":
      return (
        <>
          <Section title="Imagem de fundo">
            <ImageField label="Imagem do banner" value={p.backgroundImageUrl || ""} onChange={(v) => set("backgroundImageUrl", v)} />
            <ImageField label="Logo" value={p.logoUrl || ""} onChange={(v) => set("logoUrl", v)} />
          </Section>
          <Section title="Overlay">
            <ToggleField label="Overlay ativo" value={!!p.overlayEnabled} onChange={(v) => set("overlayEnabled", v)} />
            {p.overlayEnabled && (
              <>
                <ColorField label="Cor do overlay" value={p.overlayColor || "#000000"} onChange={(v) => set("overlayColor", v)} />
                <SliderField label="Opacidade" value={p.overlayOpacity ?? 50} min={0} max={100} onChange={(v) => set("overlayOpacity", v)} />
              </>
            )}
          </Section>
          <Section title="Conteúdo do banner (título, subtítulo e métricas)">
            <TextInput label="Título" value={p.title || ""} onChange={(v) => set("title", v)} placeholder="ex: Universidade Corporativa" />
            <TextArea label="Subtítulo" value={p.subtitle || ""} onChange={(v) => set("subtitle", v)} />
            <ArrayField
              label="Métricas (até 3 exibidas no banner)"
              items={p.stats || [{ label: "Conteudos", value: "155" }, { label: "Inscritos", value: "42.5K" }, { label: "Satisfacao", value: "93%" }]}
              fields={[
                { key: "value", label: "Valor (ex: 155, 42.5K, 93%)" },
                { key: "label", label: "Rótulo (ex: Conteudos, Inscritos)" },
              ]}
              onChange={(items) => set("stats", items.slice(0, 3))}
            />
            <TextInput label="Texto do CTA" value={p.ctaText || ""} onChange={(v) => set("ctaText", v)} />
            <TextInput label="Link do CTA" value={p.ctaLink || ""} onChange={(v) => set("ctaLink", v)} />
          </Section>
        </>
      )

    case "course-carousel":
      return (
        <Section title="Configuração">
          <TextInput label="Título" value={p.title || ""} onChange={(v) => set("title", v)} />
          <TextArea label="Descrição" value={p.description || ""} onChange={(v) => set("description", v)} />
          <SelectField
            label="Layout"
            value={p.layout || "carousel"}
            options={[
              { value: "carousel", label: "Carrossel" },
              { value: "grid", label: "Grade" },
            ]}
            onChange={(v) => set("layout", v)}
          />
          <SelectField
            label="Fonte de dados"
            value={p.source || "manual"}
            options={[
              { value: "manual", label: "Manual" },
              { value: "dynamic", label: "Dinâmico" },
            ]}
            onChange={(v) => set("source", v)}
          />
        </Section>
      )

    case "trail-grid":
      return (
        <Section title="Configuração">
          <TextInput label="Título" value={p.title || ""} onChange={(v) => set("title", v)} />
          <TextArea label="Descrição" value={p.description || ""} onChange={(v) => set("description", v)} />
          <SelectField
            label="Colunas"
            value={String(p.columns || 3)}
            options={[
              { value: "2", label: "2 colunas" },
              { value: "3", label: "3 colunas" },
              { value: "4", label: "4 colunas" },
            ]}
            onChange={(v) => set("columns", Number(v))}
          />
        </Section>
      )

    case "text-block":
      return (
        <Section title="Conteúdo">
          <TextInput label="Título" value={p.title || ""} onChange={(v) => set("title", v)} />
          <TextArea label="Conteúdo" value={p.content || ""} onChange={(v) => set("content", v)} />
          <SelectField
            label="Alinhamento"
            value={p.alignment || "left"}
            options={[
              { value: "left", label: "Esquerda" },
              { value: "center", label: "Centro" },
              { value: "right", label: "Direita" },
            ]}
            onChange={(v) => set("alignment", v)}
          />
          <SelectField
            label="Nível de título"
            value={p.headingLevel || "h2"}
            options={[
              { value: "h1", label: "H1" },
              { value: "h2", label: "H2" },
              { value: "h3", label: "H3" },
              { value: "h4", label: "H4" },
            ]}
            onChange={(v) => set("headingLevel", v)}
          />
        </Section>
      )

    case "image-text":
      return (
        <>
          <Section title="Imagem">
            <ImageField label="Imagem" value={p.imageUrl || ""} onChange={(v) => set("imageUrl", v)} />
            <SelectField
              label="Posição da imagem"
              value={p.imagePosition || "left"}
              options={[
                { value: "left", label: "Esquerda" },
                { value: "right", label: "Direita" },
              ]}
              onChange={(v) => set("imagePosition", v)}
            />
          </Section>
          <Section title="Texto">
            <TextInput label="Título" value={p.title || ""} onChange={(v) => set("title", v)} />
            <TextArea label="Conteúdo" value={p.content || ""} onChange={(v) => set("content", v)} />
          </Section>
        </>
      )

    case "video-embed":
      return (
        <Section title="Vídeo">
          <TextInput label="URL do vídeo" value={p.videoUrl || ""} onChange={(v) => set("videoUrl", v)} />
          <TextInput label="Título" value={p.title || ""} onChange={(v) => set("title", v)} />
        </Section>
      )

    case "cta-button":
      return (
        <Section title="Botão">
          <TextInput label="Texto" value={p.text || ""} onChange={(v) => set("text", v)} />
          <TextInput label="Link" value={p.link || ""} onChange={(v) => set("link", v)} />
          <SelectField
            label="Variante"
            value={p.variant || "primary"}
            options={[
              { value: "primary", label: "Primário" },
              { value: "outline", label: "Outline" },
              { value: "ghost", label: "Ghost" },
            ]}
            onChange={(v) => set("variant", v)}
          />
          <SelectField
            label="Alinhamento"
            value={p.alignment || "center"}
            options={[
              { value: "left", label: "Esquerda" },
              { value: "center", label: "Centro" },
              { value: "right", label: "Direita" },
            ]}
            onChange={(v) => set("alignment", v)}
          />
        </Section>
      )

    case "stats-bar":
      return (
        <Section title="Métricas">
          <ArrayField
            label="Estatísticas"
            items={p.stats || []}
            fields={[
              { key: "value", label: "Valor" },
              { key: "label", label: "Rótulo" },
            ]}
            onChange={(items) => set("stats", items)}
          />
        </Section>
      )

    case "testimonials":
      return (
        <>
          <Section title="Geral">
            <TextInput label="Título" value={p.title || ""} onChange={(v) => set("title", v)} />
          </Section>
          <Section title="Depoimentos">
            <ArrayField
              label="Itens"
              items={p.items || []}
              fields={[
                { key: "name", label: "Nome" },
                { key: "role", label: "Cargo" },
                { key: "text", label: "Depoimento" },
                { key: "avatar", label: "Iniciais" },
              ]}
              onChange={(items) => set("items", items)}
            />
          </Section>
        </>
      )

    case "separator":
      return (
        <Section title="Estilo">
          <SelectField
            label="Estilo da linha"
            value={p.style || "solid"}
            options={[
              { value: "solid", label: "Sólido" },
              { value: "dashed", label: "Tracejado" },
              { value: "dotted", label: "Pontilhado" },
            ]}
            onChange={(v) => set("style", v)}
          />
        </Section>
      )

    case "spacer":
      return (
        <Section title="Espaçamento">
          <SliderField
            label="Altura (px)"
            value={p.height || 48}
            min={8}
            max={200}
            step={4}
            onChange={(v) => set("height", v)}
          />
        </Section>
      )

    case "content-list":
      return (
        <Section title="Configuração">
          <TextInput label="Título" value={p.title || ""} onChange={(v) => set("title", v)} />
          <NumberInput label="Máximo de itens" value={p.maxItems || 10} min={1} max={50} onChange={(v) => set("maxItems", v)} />
        </Section>
      )

    case "single-highlight":
      return (
        <Section title="Destaque">
          <TextInput label="Título" value={p.title || ""} onChange={(v) => set("title", v)} />
          <TextInput label="ID do conteúdo" value={p.contentId || ""} onChange={(v) => set("contentId", v)} />
          <TextInput label="Texto do CTA" value={p.ctaText || ""} onChange={(v) => set("ctaText", v)} />
        </Section>
      )

    case "ranking":
      return (
        <Section title="Configuração">
          <TextInput label="Título" value={p.title || ""} onChange={(v) => set("title", v)} />
          <NumberInput label="Máximo de itens" value={p.maxItems || 10} min={1} max={50} onChange={(v) => set("maxItems", v)} />
        </Section>
      )

    case "search-bar":
      return (
        <Section title="Barra de pesquisa">
          <TextInput label="Placeholder" value={p.placeholder || ""} onChange={(v) => set("placeholder", v)} />
          <ToggleField label="Exibir atalho (⌘K)" value={p.showShortcut !== false} onChange={(v) => set("showShortcut", v)} />
        </Section>
      )

    case "recommendations-row":
      return (
        <Section title="Recomendações do time">
          <TextInput label="Título" value={p.title || ""} onChange={(v) => set("title", v)} />
          <TextArea label="Subtítulo" value={p.subtitle || ""} onChange={(v) => set("subtitle", v)} />
        </Section>
      )

    case "academy-category-row":
      return (
        <Section title="Linha de academias">
          <SelectField
            label="Categoria (carrega cards automaticamente)"
            value={p.categoryId || "recomendada"}
            options={[
              { value: "recomendada", label: "Feita para você (recomendadas)" },
              ...ACADEMY_CATEGORY_OPTIONS.filter((c) => c.id !== "recomendada").map((c) => ({
                value: c.id,
                label: c.name,
              })),
              { value: "todas", label: "Todas as academias" },
            ]}
            onChange={(v) => set("categoryId", v)}
          />
          <TextInput
            label="Título exibido"
            value={p.title || ""}
            onChange={(v) => set("title", v)}
          />
          <TextArea
            label="Descrição"
            value={p.description || ""}
            onChange={(v) => set("description", v)}
          />
          <ToggleField
            label="Primeira linha (otimiza imagens)"
            value={Boolean(p.isFirstRow)}
            onChange={(v) => set("isFirstRow", v)}
          />
        </Section>
      )

    case "uc-promo":
      return (
        <Section title="Promo Universidade">
          <TextInput
            label="Título"
            value={p.title || ""}
            onChange={(v) => set("title", v)}
          />
          <TextArea
            label="Subtítulo"
            value={p.subtitle || ""}
            onChange={(v) => set("subtitle", v)}
          />
          <TextInput
            label="Texto do botão"
            value={p.ctaText || ""}
            onChange={(v) => set("ctaText", v)}
            placeholder="Ex: Explorar tudo"
          />
          <TextInput
            label="URL da imagem (lateral direita)"
            value={p.imageUrl || ""}
            onChange={(v) => set("imageUrl", v)}
            placeholder="/images/..."
          />
          <FieldLabel>Estatísticas (4 KPIs)</FieldLabel>
          {((p.stats as { label: string; value: string }[]) || []).map((stat, i, arr) => (
            <div key={i} className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={stat.value}
                onChange={(e) => {
                  const next = [...arr]
                  next[i] = { ...stat, value: e.target.value }
                  set("stats", next)
                }}
                placeholder="Valor"
                className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
              />
              <input
                type="text"
                value={stat.label}
                onChange={(e) => {
                  const next = [...arr]
                  next[i] = { ...stat, label: e.target.value }
                  set("stats", next)
                }}
                placeholder="Rótulo"
                className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white"
              />
            </div>
          ))}
        </Section>
      )

    case "academy-showcase":
      return (
        <Section title="Showcase de academias">
          <TextInput
            label="Título"
            value={p.title || ""}
            onChange={(v) => set("title", v)}
          />
          <TextArea
            label="Subtítulo"
            value={p.subtitle || ""}
            onChange={(v) => set("subtitle", v)}
          />
          <ToggleField
            label="Auto-play"
            value={Boolean(p.autoplay)}
            onChange={(v) => set("autoplay", v)}
          />
          <SelectField
            label="Intervalo do auto-play"
            value={String(p.intervalMs ?? 5000)}
            options={[
              { value: "3000", label: "3 segundos" },
              { value: "5000", label: "5 segundos" },
              { value: "8000", label: "8 segundos" },
              { value: "12000", label: "12 segundos" },
            ]}
            onChange={(v) => set("intervalMs", Number(v))}
          />
        </Section>
      )

    case "featured-trail":
      return (
        <Section title="Trilha em destaque">
          <SelectField
            label="Trilha"
            value={p.trailId || learningTrails[0]?.id || ""}
            options={learningTrails.map((t) => ({ value: t.id, label: t.title }))}
            onChange={(v) => set("trailId", v)}
          />
          <TextInput
            label="Título customizado (opcional)"
            value={p.title || ""}
            onChange={(v) => set("title", v)}
            placeholder="Vazio = usar título da trilha"
          />
          <TextArea
            label="Descrição customizada (opcional)"
            value={p.description || ""}
            onChange={(v) => set("description", v)}
          />
          <TextInput
            label="Texto do botão"
            value={p.ctaText || ""}
            onChange={(v) => set("ctaText", v)}
            placeholder="Iniciar trilha"
          />
        </Section>
      )

    case "alert-center":
      return (
        <Section title="Central de alertas">
          <TextInput
            label="Título"
            value={p.title || ""}
            onChange={(v) => set("title", v)}
          />
          <TextArea
            label="Subtítulo"
            value={p.subtitle || ""}
            onChange={(v) => set("subtitle", v)}
          />
          <p className="text-[10px] text-gray-500 leading-relaxed">
            Os números (atrasados, vencendo, pendentes) são preenchidos automaticamente com base
            nas pendências reais de cada usuário.
          </p>
        </Section>
      )

    case "destaques-row":
      return (
        <Section title="Linha de destaques">
          <TextInput
            label="Título"
            value={p.title || ""}
            onChange={(v) => set("title", v)}
          />
          <TextArea
            label="Subtítulo"
            value={p.subtitle || ""}
            onChange={(v) => set("subtitle", v)}
          />
        </Section>
      )

    default:
      return (
        <div className="px-4 py-6 text-center text-sm text-gray-500">
          Nenhuma propriedade disponível para este bloco.
        </div>
      )
  }
}

export function PropertiesPanel({ block, onUpdate, onClose, embedded }: PropertiesPanelProps) {
  const definition = getBlockDefinition(block.type)

  if (embedded) {
    return (
      <div className="space-y-3">
        <BlockFields block={block} onUpdate={onUpdate} />
      </div>
    )
  }

  return (
    <div className="w-80 shrink-0 border-l border-white/10 bg-[#0a0a0f] flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div>
          <h3 className="text-sm font-semibold text-white">{definition?.label ?? block.type}</h3>
          <p className="text-[11px] text-gray-500 mt-0.5">Editar propriedades</p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <BlockFields block={block} onUpdate={onUpdate} />
      </div>
    </div>
  )
}
