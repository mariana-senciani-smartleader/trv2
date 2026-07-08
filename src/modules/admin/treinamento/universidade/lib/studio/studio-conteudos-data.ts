/** Conteúdo listado na aba Conteúdos do hub (por academia). */
export type ConteudoTipo = "video" | "curso" | "trilha"

/** Tipo do asset interno: vídeo, PDF, SCORM, etc. */
export type ConteudoKind = "video" | "pdf" | "scorm" | "article"

export interface ConteudoItem {
  id: string
  name: string
  type: ConteudoTipo
  /** Tipo do recurso (vídeo, PDF, SCORM...) para exibir no visualizador. */
  contentKind: ConteudoKind
  /** URL do conteúdo (vídeo, PDF, SCORM index, etc.). */
  contentUrl: string
  duration: string
  enrolled: number
  visible: boolean
  academyId: string
}

/** Mock: lista de conteúdos por academia. academyId pode ser UNIVERSITY_ID ou id de uma academia. */
export const MOCK_CONTEUDOS: ConteudoItem[] = [
  { id: "c1", name: "Liderança Ágil", type: "curso", contentKind: "scorm", contentUrl: "https://scorm.com/demos/sample-scorm-player/", duration: "4h", enrolled: 2300, visible: true, academyId: "studio-university" },
  { id: "c2", name: "Gestão de Pessoas", type: "curso", contentKind: "pdf", contentUrl: "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF20.pdf", duration: "6h", enrolled: 1800, visible: true, academyId: "studio-university" },
  { id: "c3", name: "Feedback Efetivo", type: "video", contentKind: "video", contentUrl: "https://www.w3schools.com/html/mov_bbb.mp4", duration: "1h", enrolled: 3200, visible: true, academyId: "studio-university" },
  { id: "c4", name: "Comunicação Assertiva", type: "curso", contentKind: "pdf", contentUrl: "https://www.africau.edu/images/default/sample.pdf", duration: "3h", enrolled: 1500, visible: false, academyId: "studio-university" },
  { id: "c5", name: "Coaching Executivo", type: "trilha", contentKind: "scorm", contentUrl: "https://scorm.com/demos/sample-scorm-player/", duration: "12h", enrolled: 890, visible: false, academyId: "studio-university" },
  { id: "c6", name: "Metodologias Ágeis", type: "curso", contentKind: "video", contentUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", duration: "5h", enrolled: 2100, visible: true, academyId: "studio-university" },
  { id: "c7", name: "Design Thinking", type: "video", contentKind: "video", contentUrl: "https://www.w3schools.com/html/mov_bbb.mp4", duration: "2h", enrolled: 1650, visible: true, academyId: "studio-university" },
  { id: "c8", name: "Trilha de Liderança", type: "trilha", contentKind: "article", contentUrl: "#", duration: "20h", enrolled: 720, visible: true, academyId: "studio-university" },
]

export function getConteudos(academyId: string | null): ConteudoItem[] {
  if (!academyId) return MOCK_CONTEUDOS
  return MOCK_CONTEUDOS.filter((c) => c.academyId === academyId)
}

export function formatEnrolled(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return String(n)
}
