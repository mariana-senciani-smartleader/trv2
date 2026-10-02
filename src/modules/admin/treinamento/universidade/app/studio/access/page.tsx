import { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { PeopleTab } from '@/components/studio/access/people-tab'
import styles from '../page.module.css'

function AccessPageContent() {
  const searchParams = useSearchParams()
  return <main className={styles.managementPage} data-theme="dark">
    <div className={styles.managementInner}>
      <Link className={styles.backLink} href="/studio"><ArrowLeft size={14} aria-hidden />Universidade</Link>
      <header className={styles.managementHeader}>
        <h1>Acesso à universidade</h1>
        <p>Gerencie pessoas e papéis neste protótipo. O público de cada academia é configurado pelo botão Público no editor.</p>
      </header>
      <PeopleTab autoOpenInvite={searchParams.get('invite') === '1'} showAuditLog showRoleFilter />
    </div>
  </main>
}

export default function AccessPage() {
  return <Suspense fallback={<p role="status">Carregando acesso...</p>}><AccessPageContent /></Suspense>
}
