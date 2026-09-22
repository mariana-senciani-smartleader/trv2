import { LayoutTemplate, Library, Rocket, Users } from "lucide-react"
import type { WizardIntro } from "../create-wizard/WizardIntroSheet"
import type { WizardShellStep } from "../create-wizard/UniversityCreateShell"

export type AcademyCreateStepId =
  | "template"
  | "identity"
  | "contents"
  | "sections"
  | "segmentation"
  | "building"

export interface AcademyCreateStepDefinition extends WizardShellStep {
  id: AcademyCreateStepId
  countsTowardProgress: boolean
}

export const ACADEMY_CREATE_STEPS: AcademyCreateStepDefinition[] = [
  {
    id: "template",
    eyebrow: "Passo 01",
    title: "Template da academia",
    description:
      "Escolha a composição inicial da página da academia. Você ajusta conteúdos e público nos próximos passos.",
    continueLabel: "Continuar",
    countsTowardProgress: true,
  },
  {
    id: "identity",
    eyebrow: "Passo 02",
    title: "Personalizar",
    description: "Nome, descrição, capa e tema visual da academia.",
    continueLabel: "Continuar",
    countsTowardProgress: true,
  },
  {
    id: "contents",
    eyebrow: "Passo 03",
    title: "Catálogo da academia",
    description:
      "Atrele conteúdos e trilhas já existentes. As categorias da página saem desse vínculo.",
    continueLabel: "Continuar",
    countsTowardProgress: true,
  },
  {
    id: "sections",
    eyebrow: "Passo 04",
    title: "Ordenar seções",
    description:
      "Mostre, esconda ou reordene os blocos da página e organize as categorias dos conteúdos atrelados.",
    continueLabel: "Continuar",
    countsTowardProgress: true,
  },
  {
    id: "segmentation",
    eyebrow: "Passo 05",
    title: "Público",
    description: "Defina quem pode ver esta academia · todos ou um público filtrado.",
    continueLabel: "Criar academia",
    countsTowardProgress: true,
  },
  {
    id: "building",
    eyebrow: "Passo 06",
    title: "Construindo sua academia",
    description: "Montando a página com template, conteúdos, seções e público.",
    continueLabel: "Abrir academia",
    countsTowardProgress: true,
  },
]

export function getAcademyCreateStep(id: AcademyCreateStepId): AcademyCreateStepDefinition {
  return ACADEMY_CREATE_STEPS.find((s) => s.id === id) ?? ACADEMY_CREATE_STEPS[0]
}

export const ACADEMY_CREATE_INTRO: WizardIntro & { storageKey: string } = {
  storageKey: "sl-studio-intro-academy-v1",
  title: "Crie uma academia",
  subtitle:
    "Uma academia agrupa conteúdos e trilhas de um tema ou área, com página própria dentro da universidade.",
  duration: "4 min",
  items: [
    {
      icon: LayoutTemplate,
      title: "Template e identidade",
      description: "Escolha a composição, dê um nome, uma capa e um tema.",
    },
    {
      icon: Library,
      title: "Atrele conteúdos",
      description: "Marque conteúdos e trilhas que já existem no catálogo.",
    },
    {
      icon: Users,
      title: "Defina o público",
      description: "Aberta pra todos ou só pra um grupo filtrado.",
    },
    {
      icon: Rocket,
      title: "Academia no ar",
      description: "Montamos a página pra você. Ajuste o que quiser no editor.",
    },
  ],
}
