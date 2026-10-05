import { useId, useState } from 'react'
import { ArrowDown, ArrowUp, Plus, RotateCcw, X } from 'lucide-react'
import { IconPicker } from '../icon-picker'
import { InspectorSection } from './InspectorSection'
import { parseCopyList, type LandingItemField } from '@/lib/studio/landing-item-fields'
import styles from './SectionCopyEditor.module.css'

interface LandingItemEditorProps {
  fields: LandingItemField[]
  overrides?: Record<string, string>
  images?: Record<string, string>
  onChange: (next: Record<string, string>) => void
  onImagesChange?: (next: Record<string, string>) => void
}

/** The rail owns inputs; the canvas stays an accurate, clickable preview. */
export function LandingItemEditor({ fields, overrides = {}, images = {}, onChange, onImagesChange }: LandingItemEditorProps) {
  const [error, setError] = useState('')
  const fieldPrefix = useId()
  function update(field: LandingItemField, value?: string) {
    const next = { ...(field.kind === 'image' ? images : overrides) }
    if (value === undefined) delete next[field.key]
    else next[field.key] = value
    if (field.kind === 'image') onImagesChange?.(next)
    else onChange(next)
  }
  const groups = [
    { id: 'presentation', title: 'Apresentação', fields: fields.filter((field) => field.kind !== 'image' && field.kind !== 'list') },
    { id: 'images', title: 'Imagens', fields: fields.filter((field) => field.kind === 'image') },
    ...fields.filter((field) => field.kind === 'list').map((field) => ({ id: field.key, title: field.label, fields: [field] })),
  ].filter((group) => group.fields.length > 0)
  return <>
    {groups.map((group) => <InspectorSection key={group.id} title={group.title}><div className={styles.itemFields}>
    {group.fields.map((field) => {
      const source = field.kind === 'image' ? images : overrides
      const value = source[field.key] ?? field.fallback
      const list = field.kind === 'list' ? parseCopyList(value, []) : []
      return <div className={field.kind === 'list' || field.kind === 'image' ? styles.field : styles.propertyRow} key={field.key}>
        {(field.kind !== 'list' || source[field.key] !== undefined) && <div className={styles.fieldHead}>
          {field.kind !== 'list' && <label className={styles.fieldLabel} htmlFor={`${fieldPrefix}-${field.key}`}>{field.label}</label>}
          {source[field.key] !== undefined && <button className={styles.hideBtn} type="button" aria-label={`Restaurar ${field.label}`} title="Restaurar valor original" onClick={() => update(field)}><RotateCcw size={14} /></button>}
        </div>}
        {field.kind === 'level' ? <select id={`${fieldPrefix}-${field.key}`} name={field.key} className={styles.control} value={value} onChange={(event) => update(field, event.target.value)}><option value="Iniciante">Iniciante</option><option value="Intermediario">Intermediário</option><option value="Avancado">Avançado</option></select> : field.kind === 'list' ? <>
          {list.map((item, index) => <div className={styles.listRow} key={index}>
            <input className={styles.control} value={item} aria-label={`${field.label} ${index + 1}`} onChange={(event) => update(field, JSON.stringify(list.map((entry, i) => i === index ? event.target.value : entry)))} />
            <button type="button" className={styles.hideBtn} disabled={index === 0} aria-label={`Mover ${field.label} ${index + 1} para cima`} onClick={() => { const next = [...list]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; update(field, JSON.stringify(next)) }}><ArrowUp size={14} /></button>
            <button type="button" className={styles.hideBtn} disabled={index === list.length - 1} aria-label={`Mover ${field.label} ${index + 1} para baixo`} onClick={() => { const next = [...list]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; update(field, JSON.stringify(next)) }}><ArrowDown size={14} /></button>
            <button type="button" className={styles.hideBtn} aria-label={`Remover ${field.label} ${index + 1}`} onClick={() => update(field, JSON.stringify(list.filter((_, i) => i !== index)))}><X size={14} /></button>
          </div>)}
          <button type="button" className={styles.itemAction} onClick={() => update(field, JSON.stringify([...list, 'Novo item']))}><Plus size={14} />Adicionar {field.label.toLowerCase().startsWith('tags') ? 'tag' : 'tópico'}</button>
        </> : field.kind === 'icon' ? <IconPicker value={value} onChange={(name) => update(field, name)} triggerTitle={field.label} />
          : field.kind === 'image' ? <>
            {value && <img className={styles.imagePreview} src={value} alt={field.label} />}
            <label className={styles.itemAction} htmlFor={`${fieldPrefix}-${field.key}`}>{value ? 'Trocar imagem' : 'Enviar imagem'}</label>
            <input id={`${fieldPrefix}-${field.key}`} name={field.key} type="file" aria-label={field.label} accept="image/png,image/jpeg,image/webp,image/gif" className={styles.fileInput} onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (!file) return
              if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type) || file.size > 3 * 1024 * 1024) { setError('Escolha uma imagem PNG, JPG, WebP ou GIF de até 3 MB.'); return }
              setError('')
              const reader = new FileReader()
              reader.onload = () => { if (typeof reader.result === 'string') update(field, reader.result) }
              reader.onerror = () => setError('Não foi possível ler a imagem. Tente novamente.')
              reader.readAsDataURL(file)
            }} />
            <p className={styles.hint}>PNG, JPG, WebP ou GIF, até 3 MB.</p>
          </> : field.kind === 'multiline' ? <textarea id={`${fieldPrefix}-${field.key}`} name={field.key} className={styles.textarea} value={value} onChange={(event) => update(field, event.target.value)} rows={3} />
          : <input id={`${fieldPrefix}-${field.key}`} name={field.key} className={styles.control} value={value} onChange={(event) => update(field, event.target.value)} />}
      </div>
    })}
    {group.id === 'images' && error && <p role="alert" className={styles.hint}>{error}</p>}
  </div></InspectorSection>)}
  </>
}
