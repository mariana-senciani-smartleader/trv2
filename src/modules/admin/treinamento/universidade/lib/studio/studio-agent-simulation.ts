export const STUDIO_AGENT_USAGE_LIMIT = 2

export type StudioAgentScope = 'university' | 'academy'

export interface StudioAgentQuestion {
  title: string
  options: string[]
}

export interface StudioAgentSimulation {
  response: string
  activity: string
  question?: StudioAgentQuestion
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function isStudioAgentBlocked(usageCount: number) {
  return usageCount >= STUDIO_AGENT_USAGE_LIMIT
}

export function createStudioAgentSimulation(
  prompt: string,
  context: string,
  scope: StudioAgentScope,
  followUp = false,
): StudioAgentSimulation {
  const normalized = normalize(prompt)
  const pageLabel = scope === 'university' ? 'universidade' : 'academia'

  if (followUp) {
    return {
      response: `Perfeito. Vou priorizar “${prompt.replace(/^Priorize:\s*/i, '')}” em ${context}, preservando a identidade visual da ${pageLabel}. Nesta demonstração, a proposta fica pronta para revisão sem alterar o rascunho.`,
      activity: 'Proposta simulada',
    }
  }

  if (/cor|paleta|tema|contraste|visual/.test(normalized)) {
    return {
      response: `Entendi. Antes de propor ajustes visuais em ${context}, preciso saber o quanto a identidade atual deve ser preservada.`,
      activity: 'Analisando identidade',
      question: {
        title: 'O que deve permanecer como está?',
        options: ['Paleta e tipografia', 'Somente a paleta', 'Somente a marca', 'Pode explorar uma direção nova'],
      },
    }
  }

  if (/conteud|destaq|trilha|categoria|card/.test(normalized)) {
    return {
      response: `Já considerei a hierarquia editorial de ${context}. Qual resultado deve orientar a nova organização?`,
      activity: 'Mapeando conteúdo',
      question: {
        title: 'Qual objetivo deve vir primeiro?',
        options: ['Facilitar a descoberta', 'Destacar conteúdos prioritários', 'Aumentar continuidade das trilhas', 'Reduzir a densidade dos cards'],
      },
    }
  }

  if (/banner|hero|topo|inicial|primeira/.test(normalized)) {
    return {
      response: `Claro. Posso trabalhar a primeira impressão de ${context} sem perder o restante da jornada. Qual direção faz mais sentido?`,
      activity: 'Lendo a primeira dobra',
      question: {
        title: 'O que o banner precisa comunicar primeiro?',
        options: ['Proposta da página', 'Próxima ação do usuário', 'Conteúdo em destaque', 'Identidade da academia'],
      },
    }
  }

  return {
    response: `Claro — analisei ${context} dentro da jornada da ${pageLabel}. Qual parte você quer transformar primeiro?`,
    activity: 'Analisando estrutura',
    question: {
      title: 'Qual mudança teria mais impacto para você agora?',
      options: ['Reorganizar a página inteira', 'Melhorar a seção inicial', 'Ajustar espaçamentos e hierarquia', 'Modernizar cartões e blocos'],
    },
  }
}
