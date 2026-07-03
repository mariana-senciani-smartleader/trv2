import type { PageConfig } from "./studio-types"
import { generateBlockId } from "./block-registry"
import { STUDIO_TEMPLATES } from "./studio-templates"

function bid() { return generateBlockId() }

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function generateAcademyFromPrompt(prompt: string): Promise<{ name: string; config: PageConfig }> {
  await delay(2500)

  const lower = prompt.toLowerCase()

  if (lower.includes("lider") || lower.includes("gestao") || lower.includes("gestor")) {
    const tpl = STUDIO_TEMPLATES.find((t) => t.id === "tpl-lideranca")!
    return { name: "Academia de Lideranca", config: JSON.parse(JSON.stringify(tpl.config)) }
  }
  if (lower.includes("venda") || lower.includes("comercial") || lower.includes("cliente")) {
    const tpl = STUDIO_TEMPLATES.find((t) => t.id === "tpl-vendas")!
    return { name: "Academia de Vendas", config: JSON.parse(JSON.stringify(tpl.config)) }
  }
  if (lower.includes("tech") || lower.includes("digital") || lower.includes("inovac") || lower.includes("ia") || lower.includes("tecnol")) {
    const tpl = STUDIO_TEMPLATES.find((t) => t.id === "tpl-tech")!
    return { name: "Tech & Inovacao", config: JSON.parse(JSON.stringify(tpl.config)) }
  }
  if (lower.includes("compliance") || lower.includes("etica") || lower.includes("regulat")) {
    const tpl = STUDIO_TEMPLATES.find((t) => t.id === "tpl-compliance")!
    return { name: "Compliance e Etica", config: JSON.parse(JSON.stringify(tpl.config)) }
  }
  if (lower.includes("cultura") || lower.includes("diversidade") || lower.includes("bem-estar") || lower.includes("saude")) {
    const tpl = STUDIO_TEMPLATES.find((t) => t.id === "tpl-cultura")!
    return { name: "Cultura & Bem-estar", config: JSON.parse(JSON.stringify(tpl.config)) }
  }
  if (lower.includes("onboarding") || lower.includes("novo") || lower.includes("integr")) {
    const tpl = STUDIO_TEMPLATES.find((t) => t.id === "tpl-onboarding")!
    return { name: "Onboarding de Colaboradores", config: JSON.parse(JSON.stringify(tpl.config)) }
  }

  return {
    name: "Minha Academia",
    config: {
      components: [
        { id: bid(), type: "hero", props: { backgroundImageUrl: "/images/university-hero.jpg", title: "Minha Academia", subtitle: prompt.slice(0, 120), overlayEnabled: true, overlayColor: "#000000", overlayOpacity: 50, logoUrl: "/images/icon-logo.png", ctaText: "Explorar", ctaLink: "#" } },
        { id: bid(), type: "stats-bar", props: { stats: [{ label: "Conteudos", value: "20+" }, { label: "Inscritos", value: "1K+" }, { label: "Satisfacao", value: "95%" }] } },
        { id: bid(), type: "course-carousel", props: { title: "Conteudos em Destaque", description: "Selecionados para voce", layout: "carousel", source: "manual", courseIds: [] } },
        { id: bid(), type: "trail-grid", props: { title: "Trilhas de Aprendizagem", description: "Jornadas completas de desenvolvimento", columns: 3 } },
        { id: bid(), type: "cta-button", props: { text: "Ver tudo", link: "#", variant: "primary", alignment: "center" } },
      ],
    },
  }
}

export async function improveText(text: string, action: "improve" | "concise" | "engaging" | "translate"): Promise<string> {
  await delay(1000)
  switch (action) {
    case "improve": return text.charAt(0).toUpperCase() + text.slice(1).replace(/\./g, ". ").trim()
    case "concise": return text.split(". ").slice(0, 2).join(". ") + "."
    case "engaging": return `🚀 ${text.replace(/\.$/, "!")}` .replace("🚀 ", "")
    case "translate": return text
    default: return text
  }
}

export const AI_PROMPT_SUGGESTIONS = [
  "Uma academia moderna para treinar lideres em gestao de pessoas",
  "Hub de conteudos sobre transformacao digital para o time de TI",
  "Programa de onboarding para novos colaboradores",
  "Academia de compliance e etica empresarial",
  "Treinamento de vendas consultivas para o time comercial",
  "Programa de cultura, diversidade e bem-estar",
]
