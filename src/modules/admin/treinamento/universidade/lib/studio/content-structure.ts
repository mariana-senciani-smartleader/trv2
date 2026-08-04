/**
 * Outline read-only da estrutura interna de um conteúdo · espelha a lógica
 * do learner (`buildModules` em video-detail-modal) sem progresso/conclusão.
 * Usado no wizard de academia pra o admin entender módulos/aulas do que atrela.
 */

export interface StructureLesson {
  title: string
  duration?: string
  kindLabel: string
}

export interface StructureModule {
  title: string
  lessons: StructureLesson[]
}

export interface EpisodeLike {
  title: string
  duration: string
}

/** Agrupa episódios em módulos (~3 por módulo), igual à UI do aluno. */
export function outlineModulesFromEpisodes(
  episodes: EpisodeLike[],
  kindLabel = "Atividade",
): StructureModule[] {
  if (episodes.length === 0) {
    return [{ title: "Módulo 1", lessons: [] }]
  }
  const perModule = Math.max(1, Math.ceil(episodes.length / 3))
  const modules: StructureModule[] = []
  for (let i = 0; i < episodes.length; i += perModule) {
    const chunk = episodes.slice(i, i + perModule)
    modules.push({
      title: `Módulo ${modules.length + 1}`,
      lessons: chunk.map((ep) => ({
        title: ep.title,
        duration: ep.duration,
        kindLabel,
      })),
    })
  }
  return modules
}

export function summarizeStructure(modules: StructureModule[]): string {
  const lessons = modules.reduce((acc, m) => acc + m.lessons.length, 0)
  if (lessons === 0) return "Sem atividades cadastradas"
  const modLabel =
    modules.length === 1 ? "1 módulo" : `${modules.length} módulos`
  const lessonLabel =
    lessons === 1 ? "1 atividade" : `${lessons} atividades`
  return `${modLabel} · ${lessonLabel}`
}
