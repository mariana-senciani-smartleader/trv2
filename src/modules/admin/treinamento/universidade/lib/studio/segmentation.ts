/* Re-export local da segmentação organizacional compartilhada
   (`src/data/orgSegmentation.ts`), pra os componentes do Studio importarem via
   o alias `@` sem paths relativos profundos. */
export {
  getFilterDomains,
  MOCK_COLABORADORES,
  SEGMENT_DIMENSIONS,
} from "../../../../../../data/orgSegmentation"
export type { SegmentDimension, Colaborador } from "../../../../../../data/orgSegmentation"
