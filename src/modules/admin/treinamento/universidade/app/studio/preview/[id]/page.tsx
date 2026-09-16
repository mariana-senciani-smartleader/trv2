import { useMemo } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, ArrowLeft, ShieldCheck, ShieldOff, Users } from 'lucide-react'
import { Button, Select } from '@smartleader/ui'
import { loadAcademy, loadPublishedAcademy, loadVersions, UNIVERSITY_ID } from '@/lib/studio/studio-persistence'
import { ConfiguredPageContent } from '@/components/configured-page-content'
import { FavoritesProvider } from '@/components/favorites-context'
import { getAcademyLibrary, getAcademyPages } from '@/lib/studio/academy-library'
import { useStudioDataVersion } from '@/lib/studio/studio-events'
import { MOCK_COLABORADORES } from '@/lib/studio/segmentation'
import { previewAccess, previewAudienceExamples, previewUrl, resolvePreviewViewer, type PreviewActivity } from '@/lib/studio/preview-viewer'
import { PreviewActivityProvider } from '@/contexts/PreviewActivityProvider'
import previewStyles from './page.module.css'
import { safeAdminReturn } from '@/lib/studio/learning-analytics'

export default function PreviewPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const id = String(params.id ?? '')
  const isUniversity = id === UNIVERSITY_ID
  const published = searchParams.get('view') === 'published'
  const mode = published ? 'published' : 'draft'
  const dataVersion = useStudioDataVersion()
  const draft = useMemo(() => {
    void dataVersion
    return loadAcademy(id) ?? getAcademyPages().find((page) => page.id === id) ?? null
  }, [id, dataVersion])
  const page = published ? loadPublishedAcademy(id) : draft
  const viewerId = searchParams.get('viewer')
  const viewer = resolvePreviewViewer(viewerId)
  const person = viewer.kind === 'person' ? viewer.person : undefined
  const activity: PreviewActivity = searchParams.get('activity') === 'active' ? 'active' : 'new'
  const access = person && page && !isUniversity ? previewAccess(person, page.audience) : null
  const examples = previewAudienceExamples(page?.audience)
  const availableCount = person ? getAcademyLibrary(mode, person).length : 0
  const adminReturn = safeAdminReturn(searchParams.get('returnTo'))
  const withReturn = (url: string) => adminReturn ? `${url}${url.includes('?') ? '&' : '?'}returnTo=${encodeURIComponent(adminReturn)}` : url
  const href = (pageId: string, nextPublished = published) => withReturn(previewUrl(pageId, nextPublished, viewerId, activity))
  const changeViewer = (value: string) => router.replace(withReturn(previewUrl(id, published, value, activity)))
  const editorUrl = withReturn(`/studio/academy/${id}`)
  const versions = draft ? loadVersions(draft.id) : []
  const version = versions.at(-1)?.version
  const sessionKey = `${person?.id ?? 'editor'}:${activity}`
  const previewContent = page ? <ConfiguredPageContent key={`${page.id}:${mode}:${sessionKey}`} page={page} mode={mode} viewer={person} onSelectAcademy={(item) => router.push(href(item.slug))} /> : null

  return <div className={previewStyles.root}>
    <header className={previewStyles.header}>
      <div className={previewStyles.context}>
        <span className={previewStyles.badge}>{published ? 'Versão publicada' : 'Prévia do rascunho'}</span>
        <strong>{page?.name ?? draft?.name ?? 'Página indisponível'}</strong>
        <span className={previewStyles.caption}>{published ? `Publicação local${version ? ` · v${version}` : ''}` : 'Configurações atuais, sem publicar alterações'}</span>
      </div>
      <nav className={previewStyles.actions} aria-label="Navegação da prévia">
        {adminReturn && <Link className={previewStyles.link} href={adminReturn}><ArrowLeft size={14} aria-hidden />Voltar à gestão</Link>}
        {!isUniversity && <Link className={previewStyles.link} href={href(UNIVERSITY_ID)}>Universidade</Link>}
        {versions.length ? <Link className={previewStyles.link} href={href(id, !published)}>{published ? 'Ver rascunho' : 'Ver publicada'}</Link> : null}
        <Link className={previewStyles.link} href={editorUrl}><ArrowLeft size={14} aria-hidden />Voltar ao editor</Link>
      </nav>
    </header>
    <section className={previewStyles.simulation} aria-label="Simulação de público">
      <div className={previewStyles.viewerField}>
        <Select id="preview-viewer" label="Visualizar como" value={viewerId || 'editor'} placeholder="Buscar colaborador" iconLeading={<Users size={16} aria-hidden />} options={[
          { value: 'editor', label: 'Editor · sem simular público' },
          ...MOCK_COLABORADORES.map((entry) => ({ value: entry.id, label: `${entry.name} · ${entry.area} · ${entry.id.replace('colab-', '#')}` })),
        ]} onChange={changeViewer} />
      </div>
      {person && <div className={previewStyles.activityField}>
        <Select id="preview-activity" label="Jornada demonstrativa" value={activity} options={[{ value: 'new', label: 'Primeiro acesso' }, { value: 'active', label: 'Com progresso' }]} onChange={(value) => router.replace(withReturn(previewUrl(id, published, viewerId, value === 'active' ? 'active' : 'new')))} />
      </div>}
      <div className={previewStyles.simulationInfo} aria-live="polite">
        {person ? <>
          <strong className={previewStyles.accessStatus}>{access?.allowed === false ? <ShieldOff size={16} aria-hidden /> : <ShieldCheck size={16} aria-hidden />}{isUniversity ? `${availableCount} academias disponíveis para ${person.name}` : access?.allowed === false ? 'Fora do público desta academia' : 'Incluído no público desta academia'}</strong>
          <span>{person.hierarquia} · {person.area} · {person.unidade}</span>
          <span>{isUniversity ? `Públicos das ${published ? 'versões publicadas' : 'configurações em rascunho'}.` : access?.reason} Simulação local, sem alterar permissões.</span>
        </> : <><strong>Revise a experiência de cada público</strong><span>Escolha uma pessoa da mesma base usada em Público. A opção Editor não aplica a segmentação.</span></>}
      </div>
      {page && !isUniversity && <div className={previewStyles.examples}>
        <div className={previewStyles.actions}>
          <Button size="sm" variant="secondary" disabled={!examples.included} onClick={() => examples.included && changeViewer(examples.included.id)}>Pessoa com acesso</Button>
          <Button size="sm" variant="secondary" disabled={!examples.excluded} onClick={() => examples.excluded && changeViewer(examples.excluded.id)}>Pessoa sem acesso</Button>
        </div>
        <span className={previewStyles.caption}>{!examples.excluded ? 'Todos estão incluídos. Não há cenário sem acesso.' : !examples.included ? 'Nenhuma pessoa está incluída no público atual.' : 'Atalhos usam pessoas que atendem ou não às regras atuais.'}</span>
      </div>}
    </section>
    <main className={previewStyles.content}>
      {viewer.kind === 'invalid' ? <div className={previewStyles.empty}><Users size={32} aria-hidden /><h1>Colaborador não encontrado</h1><p>A pessoa deste link não está na base demonstrativa. Escolha outro perfil para continuar.</p><Button variant="secondary" onClick={() => changeViewer('editor')}>Sair da simulação</Button></div>
        : page && access?.allowed === false ? <div className={previewStyles.empty}><ShieldOff size={32} aria-hidden /><h1>Esta academia não está disponível para {person?.name}</h1><p>{access.reason} Na jornada do colaborador, esta página não aparece na universidade.</p><Link className={previewStyles.link} href={href(UNIVERSITY_ID)}>Ver academias disponíveis</Link><Button variant="tertiary" onClick={() => changeViewer('editor')}>Voltar à visão do editor</Button></div>
        : page && person && isUniversity && availableCount === 0 ? <div className={previewStyles.empty}><BookOpen size={32} aria-hidden /><h1>Nenhuma academia disponível para {person.name}</h1><p>{published ? 'Não há academias publicadas para este público. Confira os públicos e as publicações no editor.' : 'Nenhuma academia inclui esta pessoa. Confira os públicos no editor.'}</p><Button variant="secondary" onClick={() => changeViewer('editor')}>Voltar à visão do editor</Button></div>
        : page ? <FavoritesProvider key={sessionKey} previewSessionKey={sessionKey}>{person ? <PreviewActivityProvider personId={person.id} personName={person.name} activity={activity} mode={mode}>{previewContent}</PreviewActivityProvider> : previewContent}</FavoritesProvider>
        : <div className={previewStyles.empty}>
          <BookOpen size={32} aria-hidden />
          <h1>{published && draft ? 'Esta página ainda não foi publicada' : 'Página não encontrada'}</h1>
          <p>{published && draft ? 'Você pode revisar o rascunho e publicar pelo editor.' : 'Volte para a gestão e escolha uma página disponível.'}</p>
          <Link className={previewStyles.link} href={draft ? editorUrl : '/studio'}>{draft ? 'Abrir editor' : 'Ir para Universidade'}</Link>
        </div>}
    </main>
    {person && page && access?.allowed !== false && <footer className={previewStyles.simulationFooter}>Progresso demonstrativo. Favoritos separados por pessoa e jornada; são reiniciados ao recarregar a página.</footer>}
  </div>
}
