import { LayoutTemplate, ListOrdered, Palette, Rocket } from "lucide-react"
import type { WizardIntro } from "./WizardIntroSheet"

export type CreateStepId = "template" | "palette" | "sections" | "building"

export interface CreateStepDefinition {
  id: CreateStepId
  eyebrow: string
  title: string
  description: string
  continueLabel: string
  /** Steps que entram no contador 1/N do rail (building conta). */
  countsTowardProgress: boolean
}

export const CREATE_STEPS: CreateStepDefinition[] = [
  {
    id: "template",
    eyebrow: "Passo 01",
    title: "Escolha um template",
    description:
      "Um ponto de partida pronto para a página inicial da sua universidade. Você pode ajustar depois.",
    continueLabel: "Continuar",
    countsTowardProgress: true,
  },
  {
    id: "palette",
    eyebrow: "Passo 02",
    title: "Identidade visual",
    description:
      "Logo, paleta, tipografia e cantos. A prévia à direita atualiza na hora.",
    continueLabel: "Continuar",
    countsTowardProgress: true,
  },
  {
    id: "sections",
    eyebrow: "Passo 03",
    title: "Ordenar seções",
    description: "Mostre, esconda ou reordene os blocos da one-page. Arraste para reorganizar.",
    continueLabel: "Criar universidade",
    countsTowardProgress: true,
  },
  {
    id: "building",
    eyebrow: "Passo 04",
    title: "Construindo sua universidade",
    description:
      "Estamos montando a one-page. Em seguida, você pode criar a primeira academia.",
    continueLabel: "Criar primeira academia",
    countsTowardProgress: true,
  },
]

export function getCreateStep(id: CreateStepId): CreateStepDefinition {
  return CREATE_STEPS.find((s) => s.id === id) ?? CREATE_STEPS[0]
}

export function createStepIndex(id: CreateStepId): number {
  return CREATE_STEPS.findIndex((s) => s.id === id)
}

export const COUNTED_STEPS = CREATE_STEPS.filter((s) => s.countsTowardProgress)

export const UNIVERSITY_CREATE_INTRO: WizardIntro & { storageKey: string } = {
  storageKey: "sl-studio-intro-university-v1",
  title: "Crie sua universidade",
  subtitle:
    "A universidade é a página inicial onde seus colaboradores encontram todas as academias e conteúdos.",
  duration: "3 min",
  items: [
    {
      icon: LayoutTemplate,
      title: "Escolha um template",
      description: "Comece de uma composição pronta, sem página em branco.",
    },
    {
      icon: Palette,
      title: "Aplique sua marca",
      description: "Logo, cores e tipografia. A prévia atualiza em tempo real.",
    },
    {
      icon: ListOrdered,
      title: "Organize as seções",
      description: "Mostre, esconda e reordene blocos arrastando.",
    },
    {
      icon: Rocket,
      title: "Pronto pra publicar",
      description: "Montamos a página pra você. Tudo continua editável depois.",
    },
  ],
}
