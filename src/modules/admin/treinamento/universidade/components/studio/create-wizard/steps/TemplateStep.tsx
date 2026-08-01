import type { StudioTemplate } from "@/lib/studio/studio-templates"
import styles from "./steps.module.css"

export interface TemplateStepProps {
  templates: StudioTemplate[]
  selectedId: string
  onSelect: (id: string) => void
}

const TAG_TONES: Record<string, string> = {
  Recomendado: styles.cardTagBlue,
  Carreira: styles.cardTagAmber,
  Onboarding: styles.cardTagEmerald,
  Tech: styles.cardTagCyan,
  Engajamento: styles.cardTagRose,
  Acadêmico: styles.cardTagViolet,
  Completo: styles.cardTagOrange,
  Iniciante: styles.cardTagSlate,
  Padrão: styles.cardTagSlate,
  Cultura: styles.cardTagViolet,
  Moderno: styles.cardTagCyan,
}

const FALLBACK_TONES = [
  styles.cardTagBlue,
  styles.cardTagEmerald,
  styles.cardTagAmber,
  styles.cardTagViolet,
  styles.cardTagRose,
  styles.cardTagCyan,
  styles.cardTagOrange,
  styles.cardTagSlate,
]

function tagToneClass(tag: string): string {
  if (TAG_TONES[tag]) return TAG_TONES[tag]
  let hash = 0
  for (let i = 0; i < tag.length; i++) hash = (hash + tag.charCodeAt(i) * (i + 1)) % FALLBACK_TONES.length
  return FALLBACK_TONES[hash]!
}

export function TemplateStep({ templates, selectedId, onSelect }: TemplateStepProps) {
  return (
    <div role="radiogroup" aria-label="Templates da universidade" className={styles.grid}>
      {templates.map((tpl) => {
        const selected = selectedId === tpl.id
        const tag = tpl.tags?.[0]
        return (
          <button
            key={tpl.id}
            type="button"
            role="radio"
            aria-checked={selected}
            className={[styles.card, selected ? styles.cardSelected : ""].filter(Boolean).join(" ")}
            onClick={() => onSelect(tpl.id)}
          >
            <span className={styles.cardName}>{tpl.name}</span>
            <span className={styles.cardDesc}>{tpl.description}</span>
            {tag ? (
              <span className={[styles.cardTag, tagToneClass(tag)].join(" ")}>{tag}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
