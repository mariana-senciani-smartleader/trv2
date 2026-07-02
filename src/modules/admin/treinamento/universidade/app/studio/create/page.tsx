
import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { LayoutTemplate, PenTool, Sparkles, Loader2 } from "lucide-react"
import { StudioHeader } from "@/components/studio/studio-header"
import { createAcademy } from "@/lib/studio/studio-persistence"
import { STUDIO_TEMPLATES } from "@/lib/studio/studio-templates"

/** Templates de academia (exclui o template da página inicial da universidade). */
const ACADEMY_TEMPLATES = STUDIO_TEMPLATES.filter((t) => t.id !== "tpl-universidade")
import { generateAcademyFromPrompt, AI_PROMPT_SUGGESTIONS } from "@/lib/studio/studio-ai"

type Panel = "none" | "templates" | "ai"

export default function StudioCreatePage() {
  const router = useRouter()
  const [activePanel, setActivePanel] = useState<Panel>("none")
  const [aiPrompt, setAiPrompt] = useState("")
  const [aiLoading, setAiLoading] = useState(false)

  function handleStartManual() {
    const academy = createAcademy("Nova Academia", { components: [] })
    router.push(`/studio/academy/${academy.id}`)
  }

  function handleUseTemplate(templateId: string) {
    const template = ACADEMY_TEMPLATES.find((t) => t.id === templateId)
    if (!template) return
    const academy = createAcademy(template.name, JSON.parse(JSON.stringify(template.config)))
    router.push(`/studio/academy/${academy.id}`)
  }

  async function handleGenerateAI() {
    if (!aiPrompt.trim() || aiLoading) return
    setAiLoading(true)
    try {
      const result = await generateAcademyFromPrompt(aiPrompt)
      const academy = createAcademy(result.name, result.config)
      router.push(`/studio/academy/${academy.id}`)
    } finally {
      setAiLoading(false)
    }
  }

  const cardBase =
    "relative bg-[#12121a] border border-white/10 rounded-2xl p-8 cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:border-violet-500/50 group text-left"

  return (
    <>
      <StudioHeader />

      <main className="pt-12 md:pt-14">
        <div className="max-w-4xl mx-auto px-6 py-16 text-center">
          <h1 className="text-3xl font-bold text-white mb-3">Nova Academia</h1>
          <p className="text-gray-400 mb-12">Adicione uma academia dentro da sua universidade corporativa</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* Template */}
            <button
              onClick={() => setActivePanel(activePanel === "templates" ? "none" : "templates")}
              className={`${cardBase} ${activePanel === "templates" ? "border-violet-500/50 ring-1 ring-violet-500/20" : ""}`}
            >
              <span className="absolute top-4 right-4 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                Recomendado
              </span>
              <div className="h-12 w-12 rounded-xl bg-violet-500/10 flex items-center justify-center mb-5">
                <LayoutTemplate className="h-6 w-6 text-violet-400" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Começar com Template</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Escolha um layout pré-configurado e personalize
              </p>
            </button>

            {/* Manual */}
            <button onClick={handleStartManual} className={cardBase}>
              <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center mb-5">
                <PenTool className="h-6 w-6 text-indigo-400" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Começar do Zero</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Construa sua academia bloco por bloco
              </p>
            </button>

            {/* AI */}
            <button
              onClick={() => setActivePanel(activePanel === "ai" ? "none" : "ai")}
              className={`${cardBase} ${activePanel === "ai" ? "border-violet-500/50 ring-1 ring-violet-500/20" : ""}`}
            >
              <span className="absolute top-4 right-4 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                Beta
              </span>
              <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-5">
                <Sparkles className="h-6 w-6 text-purple-400" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Assistente de IA</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Descreva e a IA cria a estrutura da academia para você
              </p>
            </button>
          </div>

          {/* Template Gallery */}
          {activePanel === "templates" && (
            <div className="animate-in fade-in slide-in-from-top-4 duration-300">
              <h2 className="text-lg font-semibold text-white mb-6 text-left">Templates para sua academia</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {ACADEMY_TEMPLATES.map((template) => (
                  <div
                    key={template.id}
                    className="bg-[#12121a] border border-white/10 rounded-2xl overflow-hidden hover:border-violet-500/30 transition-all group"
                  >
                    <div className="relative aspect-video bg-gray-900">
                      <Image
                        src={template.thumbnail}
                        alt={template.name}
                        fill
                        className="object-cover opacity-70 group-hover:opacity-90 transition-opacity"
                      />
                    </div>
                    <div className="p-5 text-left space-y-3">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-white text-sm">{template.name}</h3>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/5 text-gray-400">
                          {template.category}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{template.description}</p>
                      <button
                        onClick={() => handleUseTemplate(template.id)}
                        className="w-full py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all"
                      >
                        Usar Template
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Panel */}
          {activePanel === "ai" && (
            <div className="animate-in fade-in slide-in-from-top-4 duration-300 max-w-2xl mx-auto">
              <h2 className="text-lg font-semibold text-white mb-6 text-left">Descreva sua academia</h2>
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Descreva como você imagina esta academia (ex.: Liderança, Vendas, Inovação)..."
                rows={4}
                className="w-full rounded-xl bg-[#12121a] border border-white/10 px-5 py-4 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 resize-none transition-all"
              />

              <div className="flex flex-wrap gap-2 mt-4 mb-6">
                {AI_PROMPT_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setAiPrompt(suggestion)}
                    className="px-3 py-1.5 rounded-full text-xs text-gray-400 bg-white/5 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <button
                onClick={handleGenerateAI}
                disabled={!aiPrompt.trim() || aiLoading}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-purple-600/20"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Gerando estrutura...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Gerar com IA
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
