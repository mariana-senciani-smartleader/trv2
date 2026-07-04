import { ContentContainer, Input, Select, Button, Icon, type SelectOption } from "@smartleader/ui"
import type { AcademyDraft, AcademyStatus } from "@/lib/studio/studio-types"
import styles from "./academy-detail.module.css"

const STATUS_OPTIONS: SelectOption[] = [
  { value: "draft", label: "Rascunho" },
  { value: "approval", label: "Em aprovação" },
  { value: "approved", label: "Aprovada" },
  { value: "published", label: "Publicada" },
  { value: "archived", label: "Arquivada" },
]

export interface AcademyPersonalizePanelProps {
  academy: AcademyDraft
  onPatch: (patch: Partial<AcademyDraft>) => void
  /** Abre o editor de canvas completo da academia. Quando ausente (ex.: dentro
   *  da tela unificada, com o preview ao lado), o CTA some. */
  onOpenCanvas?: () => void
}

export function AcademyPersonalizePanel({ academy, onPatch, onOpenCanvas }: AcademyPersonalizePanelProps) {
  return (
    <ContentContainer>
      <div className={styles.field}>
        <Input
          id="academy-name"
          label="Nome"
          value={academy.name}
          onChange={(e) => onPatch({ name: e.target.value })}
        />
        <Input
          id="academy-description"
          label="Descrição"
          placeholder="Uma linha sobre o foco desta academia"
          value={academy.description ?? ""}
          onChange={(e) => onPatch({ description: e.target.value })}
        />
        <Select
          id="academy-status"
          label="Status"
          options={STATUS_OPTIONS}
          value={academy.status}
          onChange={(v) => onPatch({ status: v as AcademyStatus })}
        />
        <Input
          id="academy-thumbnail"
          label="Thumbnail (URL)"
          placeholder="https://..."
          value={academy.thumbnail ?? ""}
          onChange={(e) => onPatch({ thumbnail: e.target.value })}
        />
      </div>

      {onOpenCanvas && (
        <div className={styles.ctaRow}>
          <span className={styles.ctaText}>
            Monte o layout visual da academia (hero, carrosséis, blocos de conteúdo) no editor completo.
          </span>
          <Button
            variant="secondary"
            iconLeading={<Icon name="settings-01" size={16} />}
            onClick={onOpenCanvas}
          >
            Abrir editor visual
          </Button>
        </div>
      )}
    </ContentContainer>
  )
}
