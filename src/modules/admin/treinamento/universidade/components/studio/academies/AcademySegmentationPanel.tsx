import { useMemo } from "react"
import { ContentContainer, SegmentedControl, MultiSelect, Icon } from "@smartleader/ui"
import {
  SEGMENT_DIMENSIONS,
  getFilterDomains,
  MOCK_COLABORADORES,
  type SegmentDimension,
} from "@/lib/studio/segmentation"
import { DEFAULT_AUDIENCE, countEligible } from "@/lib/studio/academy-audience"
import type { AcademyDraft } from "@/lib/studio/studio-types"
import styles from "./academy-detail.module.css"

type AudienceMode = "all" | "segmented"

export interface AcademySegmentationPanelProps {
  academy: AcademyDraft
  onPatch: (patch: Partial<AcademyDraft>) => void
}

export function AcademySegmentationPanel({ academy, onPatch }: AcademySegmentationPanelProps) {
  const audience = academy.audience ?? DEFAULT_AUDIENCE
  const domains = useMemo(() => getFilterDomains(), [])
  const total = MOCK_COLABORADORES.length
  const eligible = countEligible(audience)

  const setMode = (mode: AudienceMode) => onPatch({ audience: { ...audience, mode } })

  const setDimension = (dim: SegmentDimension, values: string[]) =>
    onPatch({ audience: { ...audience, filters: { ...audience.filters, [dim]: values } } })

  return (
    <ContentContainer>
      <div className={styles.segHeader}>
        <SegmentedControl<AudienceMode>
          options={[
            { value: "all", label: "Todos" },
            { value: "segmented", label: "Segmentado" },
          ]}
          value={audience.mode}
          onChange={setMode}
          ariaLabel="Modo de segmentação de público"
        />
        <span className={styles.count}>
          <Icon name="users-02" size={16} />
          {audience.mode === "all"
            ? `Todos os ${total} colaboradores verão esta academia`
            : `${eligible} de ${total} colaboradores verão esta academia`}
        </span>
      </div>

      {audience.mode === "segmented" && (
        <div className={styles.grid}>
          {SEGMENT_DIMENSIONS.map((dim) => (
            <MultiSelect
              key={dim.id}
              id={`segmentation-${dim.id}`}
              label={dim.label}
              placeholder={`Todos · ${dim.label.toLowerCase()}`}
              options={domains[dim.id].map((v) => ({ value: v, label: v }))}
              value={audience.filters[dim.id] ?? []}
              onChange={(values) => setDimension(dim.id, values)}
            />
          ))}
        </div>
      )}
    </ContentContainer>
  )
}
