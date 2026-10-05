import type { ReactNode } from 'react'
import { Minus, Plus } from 'lucide-react'
import styles from './InspectorSection.module.css'

export function InspectorSection({ title, children, hint, defaultOpen = true }: {
  title: string
  children: ReactNode
  hint?: ReactNode
  defaultOpen?: boolean
}) {
  return <details className={styles.section} open={defaultOpen}>
    <summary className={styles.heading}>
      <span>{title}</span>
      <Plus size={16} className={styles.expand} aria-hidden />
      <Minus size={16} className={styles.collapse} aria-hidden />
    </summary>
    <div className={styles.body}>
      {children}
      {hint && <InspectorHelp>{hint}</InspectorHelp>}
    </div>
  </details>
}

export function InspectorHelp({ children }: { children: ReactNode }) {
  return <details className={styles.help}>
    <summary>Como funciona</summary>
    <div>{children}</div>
  </details>
}
