import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { TrailsManager } from '@/components/studio/trails/TrailsManager'
import styles from '../page.module.css'

export default function StudioTrailsPage() {
  return <main className={styles.managementPage} data-theme="dark">
    <div className={styles.managementInner}>
      <Link className={styles.backLink} href="/studio"><ArrowLeft size={14} aria-hidden />Universidade</Link>
      <header className={styles.managementHeader}>
        <h1>Trilhas</h1>
        <p>Monte jornadas com os conteúdos do catálogo e reutilize-as em diferentes academias.</p>
      </header>
      <TrailsManager compactHeader />
    </div>
  </main>
}
