import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ContentsManager } from '@/components/studio/content/ContentsManager'
import styles from '../page.module.css'

export default function StudioContentsPage() {
  return <main className={styles.managementPage} data-theme="dark">
    <div className={styles.managementInner}>
      <Link className={styles.backLink} href="/studio"><ArrowLeft size={14} aria-hidden />Universidade</Link>
      <header className={styles.managementHeader}>
        <h1>Conteúdos</h1>
        <p>Catálogo global: organize conteúdos e reutilize-os nas academias. Para vincular ou destacar, abra a academia no editor.</p>
      </header>
      <ContentsManager compactHeader />
    </div>
  </main>
}
