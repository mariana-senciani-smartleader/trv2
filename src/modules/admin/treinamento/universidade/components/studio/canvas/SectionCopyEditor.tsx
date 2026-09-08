import { useId, type ReactNode } from 'react'
import { Eye, EyeOff, RotateCcw } from 'lucide-react'
import { InspectorSection } from './InspectorSection'
import styles from './SectionCopyEditor.module.css'

export interface SectionCopyExtraField {
  key: string
  label: string
  value: string
  hidden: boolean
  onChange: (value: string) => void
  onHiddenChange?: (hidden: boolean) => void
  /** Só definir quando existe texto próprio a descartar · o botão some sem isso. */
  onReset?: () => void
  multiline?: boolean
}

export interface SectionCopyEditorProps {
  sectionLabel: string
  groupTitle?: string
  titleLabel?: string
  subtitleLabel?: string
  title: string
  subtitle: string
  titleHidden: boolean
  subtitleHidden: boolean
  onTitleChange: (value: string) => void
  onSubtitleChange: (value: string) => void
  onTitleHiddenChange: (hidden: boolean) => void
  onSubtitleHiddenChange: (hidden: boolean) => void
  /** Só definir quando existe texto próprio a descartar · o botão some sem isso. */
  onTitleReset?: () => void
  onSubtitleReset?: () => void
  showTitleFields?: boolean
  extras?: SectionCopyExtraField[]
  hint?: string
  children?: ReactNode
}

export function SectionCopyEditor({
  sectionLabel, groupTitle = 'Texto', titleLabel = 'Título', subtitleLabel = 'Subtítulo', title, subtitle,
  titleHidden, subtitleHidden, onTitleChange, onSubtitleChange, onTitleHiddenChange,
  onSubtitleHiddenChange, onTitleReset, onSubtitleReset, showTitleFields = true, extras = [], hint, children,
}: SectionCopyEditorProps) {
  const prefix = useId()
  const fields: SectionCopyExtraField[] = [
    ...(showTitleFields ? [
      { key: 'title', label: titleLabel, value: title, hidden: titleHidden, onChange: onTitleChange, onHiddenChange: onTitleHiddenChange, onReset: onTitleReset },
      { key: 'subtitle', label: subtitleLabel, value: subtitle, hidden: subtitleHidden, onChange: onSubtitleChange, onHiddenChange: onSubtitleHiddenChange, onReset: onSubtitleReset, multiline: true },
    ] : []),
    ...extras,
  ]
  return <div className={styles.root}>
    {fields.length > 0 && <InspectorSection title={groupTitle} hint={hint}>
      {fields.map((field) => <div key={field.key} className={styles.propertyRow}>
        <label className={styles.fieldLabel} htmlFor={`${prefix}-${field.key}`}>{field.label}</label>
        <div className={styles.controlGroup}>
          {field.multiline ? <textarea
            id={`${prefix}-${field.key}`} name={field.key} className={styles.textarea}
            value={field.value} onChange={(event) => field.onChange(event.target.value)}
            disabled={field.hidden} rows={3}
          /> : <input
            id={`${prefix}-${field.key}`} name={field.key} type="text" className={styles.control}
            value={field.value} onChange={(event) => field.onChange(event.target.value)} disabled={field.hidden}
          />}
          {field.onReset && <button type="button" className={styles.hideBtn}
            onClick={() => field.onReset?.()}
            aria-label={`Restaurar ${field.label}`}
            title={`Restaurar ${field.label} para o texto padrão`}>
            <RotateCcw size={14} aria-hidden />
          </button>}
          {field.onHiddenChange && <button type="button" className={styles.hideBtn}
            onClick={() => field.onHiddenChange?.(!field.hidden)} aria-pressed={field.hidden}
            aria-label={`${field.hidden ? 'Mostrar' : 'Ocultar'} ${field.label}`}
            title={`${field.hidden ? 'Mostrar' : 'Ocultar'} ${field.label} na página`}>
            {field.hidden ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
          </button>}
        </div>
      </div>)}
    </InspectorSection>}
    {fields.length === 0 && !children && <InspectorSection title={sectionLabel} hint={hint}><p className={styles.hint}>Selecione um item para configurar.</p></InspectorSection>}
    {children}
  </div>
}
