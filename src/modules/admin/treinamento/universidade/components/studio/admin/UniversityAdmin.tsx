import { useEffect, useMemo, useState } from 'react'
import {
  Button,
  ContentContainer,
  EmptyState,
  ModuleHeader,
  Tag,
} from '@smartleader/ui'
import {
  ArrowLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Settings,
  Target,
  FileDown,
} from 'lucide-react'
import {
  usePathname,
  useRouter,
  useSearchParams,
} from '../../../lib/next-navigation-shim'
import {
  loadUniversity,
  UNIVERSITY_ID,
} from '../../../lib/studio/studio-persistence'
import { useStudioDataVersion } from '../../../lib/studio/studio-events'
import { safeAdminReturn } from '../../../lib/studio/learning-analytics'
import {
  loadUniversityReports,
  monthRange,
  REPORTS,
  reportTable,
} from '../../../lib/studio/university-reporting'
import type { ReportId } from '../../../lib/studio/university-reporting'
import { AdminTable } from './AdminTable'
import { UniversityOverview } from './UniversityOverview'
import { UniversityOperations } from './UniversityOperations'
import { UniversityCategories } from './UniversityCategories'
import { ContentsManager } from '../content/ContentsManager'
import { TrailsManager } from '../trails/TrailsManager'
import { UniversityTeaching } from './UniversityTeaching'
import { UniversityDiscovery } from './UniversityDiscovery'
import {
  createCourse,
  deleteCourse,
  getCourse,
  getCourses,
  publishCourse,
  saveCourse,
  useCourseStoreVersion,
} from '../../../../course/data/courseStore'
import { courseEditorPath } from '../../../../course/routes'
import { useLinkedAccounts } from '../../../../../../../hooks/useLinkedAccounts'
import { UNIVERSITY_ENABLED, isTrainingTabLocked } from '../../../../../../../config/features'
import styles from './UniversityAdmin.module.css'

/* Aba Academias e partes da Universidade Corporativa só com a chave ligada
   (src/config/features.ts). */
const NAV = [
  ['resultados', 'Resultados'],
  ...(UNIVERSITY_ENABLED ? [['academias', 'Academias']] : []),
  ['turmas', 'Turmas'],
  ['conteudos', 'Conteúdos'],
  ['trilhas', 'Trilhas'],
  ['avaliacoes', 'Avaliações'],
  ['facilitador', 'Facilitador'],
]
export function UniversityAdmin({
  detailId,
  initialTab,
}: {
  detailId?: string
  initialTab?: string
}) {
  const router = useRouter(),
    pathname = usePathname(),
    params = useSearchParams(),
    version = useStudioDataVersion()
  const [today] = useState(() => new Date().toISOString().slice(0, 10)),
    [pdfBusy, setPdfBusy] = useState(false),
    [error, setError] = useState('')
  const [pdfResult, setPdfResult] = useState<{
    url: string
    filename: string
    scopeKey: string
  } | null>(null)
  useEffect(
    () => () => {
      if (pdfResult) URL.revokeObjectURL(pdfResult.url)
    },
    [pdfResult]
  )
  const data = useMemo(() => {
    void version
    return loadUniversityReports(today)
  }, [today, version])
  /* Editor de curso · "Novo conteúdo" cria o rascunho e abre o editor, e os
     cursos da lista abrem nele (status Rascunho/Publicado na linha). */
  const courseVersion = useCourseStoreVersion()
  const { activeAccount } = useLinkedAccounts()
  const courseEditor = useMemo(() => {
    void courseVersion
    const statusById = new Map(getCourses().map((course) => [course.id, course.status]))
    return {
      statusOf: (id: string) => statusById.get(id) ?? null,
      onCreate: () => router.push(courseEditorPath(createCourse(activeAccount.name).id)),
      onOpen: (id: string) => router.push(courseEditorPath(id)),
      /* O switch da linha publica ou devolve o curso pra rascunho · é o que
         tira e põe o curso no catálogo do colaborador. */
      onToggleActive: (id: string, active: boolean) => {
        const course = getCourse(id)
        if (!course) return
        if (active) publishCourse(course)
        else saveCourse({ ...course, status: 'draft', publishedAt: null })
      },
      onDelete: (id: string) => deleteCourse(id),
    }
  }, [courseVersion, activeAccount.name, router])
  const university = loadUniversity(),
    oldTab = params.get('tab')
  const tab = detailId
    ? 'resultados'
    : initialTab ??
      (oldTab === 'relatorios' || oldTab === 'visao-geral'
        ? 'resultados'
        : NAV.some((n) => n[0] === oldTab) || (UNIVERSITY_ENABLED && oldTab === 'configuracoes')
        ? oldTab!
        : 'resultados')
  const sub =
    params.get('sub') ??
    (detailId ? 'relatorios' : null) ??
    (oldTab === 'relatorios'
      ? 'relatorios'
      : tab === 'avaliacoes'
      ? 'reacao'
      : tab === 'resultados'
      ? 'overview'
      : tab)
  const report = (
    params.get('report') === 'list'
      ? null
      : REPORTS.some(([id]) => id === params.get('report'))
      ? params.get('report')
      : detailId
      ? 'conteudos'
      : null
  ) as ReportId | null
  const academyId = detailId ?? params.get('academy') ?? undefined
  const range = monthRange(
    [1, 3, 6, 12].includes(Number(params.get('months')))
      ? Number(params.get('months'))
      : 3,
    today
  )
  const filter = {
    start: params.get('start') ?? range.start,
    end: params.get('end') ?? range.end,
    academyId,
  }
  const invalidRange =
    !Number.isFinite(Date.parse(filter.start)) ||
    !Number.isFinite(Date.parse(filter.end)) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(filter.start) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(filter.end) ||
    filter.start > filter.end ||
    Number(new Date(filter.end)) - Number(new Date(filter.start)) >
      732 * 86400000
  const academy = data.learning.academies.find((a) => a.id === academyId),
    scope = academy?.name ?? 'Todas as academias'
  const currentUrl =
    pathname + (params.toString() ? '?' + params.toString() : '')
  function tryUniversity() {
    router.push('/studio/create?' + new URLSearchParams({ source: 'discovery', returnTo: currentUrl }))
  }
  function change(patch: Record<string, string | null>, replace = false) {
    const next = new URLSearchParams(params.toString())
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    const url = pathname + (next.size ? '?' + next : '')
    if (replace) router.replace(url)
    else router.push(url)
  }
  function primary(id: string) {
    const next = new URLSearchParams(params.toString())
    for (const k of [
      'q',
      'status',
      'sort',
      'dir',
      'page',
      'hidden',
      'report',
      'returnTo',
      'history',
      'category',
      'minDuration',
      'maxDuration',
      'level',
      'detail',
    ])
      next.delete(k)
    next.set('tab', id)
    next.set(
      'sub',
      id === 'resultados' ? 'overview' : id === 'avaliacoes' ? 'reacao' : id
    )
    if (detailId) next.set('academy', detailId)
    router.push('/studio?' + next)
  }
  function secondary(id: string) {
    change({
      sub: id,
      detail: null,
      q: null,
      status: null,
      page: null,
      hidden: null,
      sort: null,
      dir: null,
      report: null,
      history: null,
      category: null,
      minDuration: null,
      maxDuration: null,
    })
  }
  function openPage(id: string, preview = false, settings = false) {
    router.push(
      '/studio/' +
        (preview ? 'preview/' : 'academy/') +
        encodeURIComponent(id) +
        '?' +
        new URLSearchParams({
          returnTo: currentUrl,
          ...(settings ? { settings: 'page' } : {}),
        })
    )
  }
  function results(id: string) {
    router.push(
      '/studio/academy/' +
        encodeURIComponent(id) +
        '/analytics?' +
        new URLSearchParams({
          start: filter.start,
          end: filter.end,
          months: params.get('months') ?? '3',
          returnTo: currentUrl,
        })
    )
  }
  function openReport(id: ReportId, sort?: string) {
    change({
      sub: 'relatorios',
      report: id,
      q: null,
      status: null,
      hidden: null,
      page: null,
      sort: sort ?? null,
      dir: sort ? 'desc' : null,
    })
  }
  const subTabs =
    tab === 'resultados'
      ? [
          ['overview', 'Overview'],
          ['relatorios', 'Relatórios'],
        ]
      : tab === 'turmas'
      ? [
          ['turmas', 'Turmas'],
          ['validacoes', 'Validações'],
        ]
      : tab === 'conteudos'
      ? [
          ['conteudos', 'Conteúdos'],
          ['validacoes', 'Validações'],
          ['categorias', 'Categorias'],
        ]
      : tab === 'avaliacoes'
      ? [
          ['reacao', 'Reação'],
          ['eficacia', 'Eficácia'],
        ]
      : []
  const reportTitle = REPORTS.find(([id]) => id === report)?.[1]
  const title =
    tab === 'resultados'
      ? sub === 'overview'
        ? 'Resumo Geral da Universidade'
        : reportTitle ?? 'Relatórios'
      : tab === 'academias'
      ? 'Academias'
      : tab === 'turmas'
      ? sub === 'validacoes'
        ? params.get('history') === '1'
          ? 'Histórico de Validações de Turmas'
          : 'Turmas Pendentes de Aprovação'
        : 'Turmas'
      : tab === 'conteudos'
      ? sub === 'categorias'
        ? 'Categorias'
        : sub === 'validacoes'
        ? params.get('history') === '1'
          ? 'Histórico de Validações de Conteúdos'
          : 'Conteúdos Pendentes de Aprovação'
        : 'Conteúdos'
      : tab === 'trilhas'
      ? 'Trilhas de aprendizagem'
      : tab === 'avaliacoes'
      ? sub === 'eficacia'
        ? 'Avaliações de Eficácia'
        : 'Avaliações de Reação'
      : tab === 'facilitador'
      ? 'Facilitadores da Universidade'
      : 'Configurações'
  const table = reportTable(
    data,
    filter,
    tab === 'academias' ? 'academias' : report ?? 'academias'
  )
  const controls = (
    <div className={styles.dateFilters}>
      <select
        aria-label="Intervalo"
        value={params.get('months') ?? '3'}
        onChange={(e) =>
          change({ months: e.target.value, start: null, end: null, page: null })
        }
      >
        {[1, 3, 6, 12].map((n) => (
          <option value={n} key={n}>
            Ver: {n} {n === 1 ? 'mês' : 'meses'}
          </option>
        ))}
      </select>
      <label>
        De:
        <input
          aria-label="Data inicial"
          type="date"
          value={filter.start}
          max={filter.end}
          onChange={(e) =>
            change({ start: e.target.value || null, page: null })
          }
        />
      </label>
      <label>
        Até:
        <input
          aria-label="Data final"
          type="date"
          value={filter.end}
          min={filter.start}
          onChange={(e) => change({ end: e.target.value || null, page: null })}
        />
      </label>
      <select
        aria-label="Filtrar academia"
        value={academyId ?? ''}
        disabled={!!detailId}
        onChange={(e) =>
          change({ academy: e.target.value || null, page: null })
        }
      >
        <option value="">Todas as academias</option>
        {data.learning.academies.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>
      {sub === 'overview' && (
        <Button
          variant="secondary"
          size="sm"
          disabled={pdfBusy || invalidRange}
          onClick={async () => {
            setPdfBusy(true)
            setError('')
            try {
              const { exportUniversityPdf } = await import('./university-pdf')
              const result = await exportUniversityPdf(
                data,
                filter,
                university?.name ?? 'Universidade Corporativa',
                scope
              )
              setPdfResult({ ...result, scopeKey: JSON.stringify(filter) })
            } catch {
              setError('Não foi possível gerar o PDF. Tente novamente.')
            } finally {
              setPdfBusy(false)
            }
          }}
        >
          <FileDown size={15} />
          {pdfBusy ? 'Gerando…' : 'Exportar PDF'}
        </Button>
      )}
    </div>
  )
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <ModuleHeader
          title={UNIVERSITY_ENABLED ? 'Universidade' : 'Treinamento'}
          subtitle={
            UNIVERSITY_ENABLED
              ? (university?.name ?? 'Universidade Corporativa') +
                ' · Gerencie academias, conteúdos e acompanhe a aprendizagem da sua equipe.'
              : 'Crie cursos, organize turmas e trilhas e acompanhe a aprendizagem da sua equipe.'
          }
        />
        {UNIVERSITY_ENABLED && <div className={styles.headerActions}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => openPage(UNIVERSITY_ID)}
            aria-label="Editar universidade"
          >
            <Pencil size={16} />
            Editar
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => openPage(UNIVERSITY_ID, true)}
            aria-label="Preview da universidade"
          >
            <Eye size={16} />
            Preview
          </Button>
        </div>}
      </div>
      <div className={styles.primaryFrame}>
        <nav
          className={styles.primaryNav}
          aria-label={UNIVERSITY_ENABLED ? "Administração da universidade" : "Administração do treinamento"}
        >
          {NAV.map(([id, label]) => (
            <button
              key={id}
              aria-current={tab === id ? 'page' : undefined}
              className={[tab === id ? styles.primaryActive : '', isTrainingTabLocked(id) ? styles.locked : ''].join(' ').trim()}
              aria-disabled={isTrainingTabLocked(id) || undefined}
              onClick={() => {
                if (!isTrainingTabLocked(id)) primary(id)
              }}
            >
              {label}
            </button>
          ))}
          {UNIVERSITY_ENABLED && (
          <Button
              variant="secondary"
              size="sm"
              className={styles.settingsButton}
              onClick={() => primary('configuracoes')}
            >
              <Settings size={19} />
              Configurações
            </Button>
          )}
        </nav>
      </div>
      {UNIVERSITY_ENABLED && !detailId && <UniversityDiscovery onTry={tryUniversity} />}
      <div className={styles.workspace}>
        {detailId && (
          <div className={styles.detailBar}>
            <button
              onClick={() =>
                router.push(
                  safeAdminReturn(params.get('returnTo')) ??
                    '/studio?tab=academias'
                )
              }
            >
              <ArrowLeft size={16} />
              Voltar ao consolidado
            </button>
            <strong>{academy?.name ?? 'Academia indisponível'}</strong>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => openPage(detailId)}
            >
              Editar academia
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => openPage(detailId, true)}
            >
              Visualizar academia
            </Button>
          </div>
        )}
        <div
          className={styles.folderTabs}
          role={subTabs.length ? 'tablist' : undefined}
          aria-label={subTabs.length ? 'Seções de ' + tab : undefined}
        >
          {subTabs.map(([id, label]) => (
            <button
              key={id}
              role="tab"
              tabIndex={sub === id ? 0 : -1}
              aria-controls="university-panel"
              onKeyDown={(e) => {
                if (
                  ['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)
                ) {
                  e.preventDefault()
                  const next =
                    e.key === 'Home'
                      ? 0
                      : e.key === 'End'
                      ? subTabs.length - 1
                      : (subTabs.findIndex((t) => t[0] === id) +
                          (e.key === 'ArrowRight' ? 1 : -1) +
                          subTabs.length) %
                        subTabs.length
                  secondary(subTabs[next][0])
                  ;(
                    e.currentTarget.parentElement?.children[
                      next
                    ] as HTMLButtonElement
                  )?.focus()
                }
              }}
              aria-selected={sub === id}
              className={[sub === id ? styles.folderActive : '', isTrainingTabLocked(tab, id) ? styles.locked : ''].join(' ').trim()}
              aria-disabled={isTrainingTabLocked(tab, id) || undefined}
              onClick={() => {
                if (!isTrainingTabLocked(tab, id)) secondary(id)
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div
          className={styles.panel}
          id="university-panel"
          role={subTabs.length ? 'tabpanel' : undefined}
        >
          <ContentContainer>
            {report && tab === 'resultados' && sub === 'relatorios' && (
              <button
                className={styles.back}
                onClick={() =>
                  change(
                    {
                      report: 'list',
                      q: null,
                      status: null,
                      sort: null,
                      hidden: null,
                      page: null,
                    },
                    false
                  )
                }
              >
                <ArrowLeft size={16} />
                Todos os relatórios
              </button>
            )}
            <div className={styles.panelHeading}>
              <h2>{title}</h2>
              {tab === 'resultados' && (sub === 'overview' || report) ? (
                controls
              ) : tab === 'trilhas' || (tab === 'conteudos' && sub !== 'validacoes' && sub !== 'categorias') ? null : (
                /* Conteúdos e Trilhas são os catálogos reais, criados e editados
                   no protótipo · sem o selo de dados demonstrativos. As abas de
                   apoio (validações, categorias) seguem com dados de exemplo. */
                <Tag size="sm">Dados demonstrativos</Tag>
              )}
            </div>
            {tab === 'resultados' && (
              <p className={styles.demoNote}>
                Dados demonstrativos · {scope} · {filter.start} a {filter.end}
              </p>
            )}
            {error && (
              <p role="alert" className={styles.error}>
                {error}
              </p>
            )}
            {tab === 'resultados' &&
              sub === 'overview' &&
              pdfResult?.scopeKey === JSON.stringify(filter) && (
                <p role="status" className={styles.success}>
                  PDF pronto para {scope}.{' '}
                  <a href={pdfResult.url} download={pdfResult.filename}>
                    Baixar PDF gerado
                  </a>
                </p>
              )}
            {invalidRange &&
            ['resultados', 'avaliacoes', 'facilitador'].includes(tab) ? (
              <p role="alert" className={styles.error}>
                Selecione um período válido de até 24 meses.
              </p>
            ) : detailId && !academy ? (
              <EmptyState
                icon={<Target size={30} />}
                title="Academia indisponível"
                subtitle="A academia não existe ou foi removida."
              />
            ) : tab === 'resultados' ? (
              sub === 'overview' ? (
                <UniversityOverview
                  params={params}
                  change={change}
                  data={data}
                  filter={filter}
                  onReport={openReport}
                />
              ) : report ? (
                <AdminTable
                  key={report}
                  title={reportTitle!}
                  {...table}
                  params={params}
                  change={change}
                  filter={filter}
                  scope={scope}
                  nameAction={
                    report === 'academias' ? (r) => results(r.id) : undefined
                  }
                />
              ) : (
                <div className={styles.reportList}>
                  {REPORTS.map(([id, label]) => (
                    <button key={id} onClick={() => openReport(id)}>
                      <Target size={22} />
                      <span>{label}</span>
                      <ChevronRight size={22} />
                    </button>
                  ))}
                </div>
              )
            ) : tab === 'academias' ? (
              <>
                <div className={styles.academyFilter}>{controls}</div>
                <AdminTable
                  title="Academias"
                  {...table}
                  params={params}
                  change={change}
                  filter={filter}
                  scope={scope}
                  actions={
                    <Button
                      size="sm"
                      onClick={() =>
                        router.push(
                          '/studio/create-academy?' +
                            new URLSearchParams({ returnTo: currentUrl })
                        )
                      }
                    >
                      <Plus size={16} />
                      Criar academia
                    </Button>
                  }
                  nameAction={(r) => results(r.id)}
                  rowActions={(r) => (
                    <div className={styles.rowActions}>
                      <button
                        title="Resultados"
                        aria-label={'Resultados de ' + r.name}
                        onClick={() => results(r.id)}
                      >
                        <Target size={16} />
                        Resultados
                      </button>
                      <button
                        title="Editar"
                        aria-label={'Editar ' + r.name}
                        onClick={() => openPage(r.id)}
                      >
                        <Pencil size={16} />
                        Editar
                      </button>
                      <button
                        title="Visualizar"
                        aria-label={'Visualizar ' + r.name}
                        onClick={() => openPage(r.id, true)}
                      >
                        <Eye size={16} />
                        Visualizar
                      </button>
                    </div>
                  )}
                />
              </>
            ) : tab === 'trilhas' ? (
              <div className={styles.catalog}>
                <p className={styles.demoNote}>
                  Organize jornadas de aprendizagem e gerencie os conteúdos de
                  cada trilha.
                </p>
                <TrailsManager compactHeader adminContext />
              </div>
            ) : tab === 'avaliacoes' || tab === 'facilitador' ? (
              <>
                <div className={styles.academyFilter}>{controls}</div>
                <UniversityTeaching
                  key={tab + sub}
                  mode={
                    tab === 'facilitador'
                      ? 'facilitador'
                      : sub === 'eficacia'
                      ? 'eficacia'
                      : 'reacao'
                  }
                  data={data}
                  filter={filter}
                  params={params}
                  change={change}
                />
              </>
            ) : tab === 'turmas' ? (
              <UniversityOperations
                key={sub}
                kind="class"
                validations={sub === 'validacoes'}
                data={data}
                today={today}
                params={params}
                change={change}
                filter={filter}
              />
            ) : tab === 'conteudos' ? (
              sub === 'categorias' ? (
                <UniversityCategories params={params} change={change} />
              ) : sub === 'validacoes' ? (
                <UniversityOperations
                  kind="content"
                  validations
                  data={data}
                  today={today}
                  params={params}
                  change={change}
                  filter={filter}
                />
              ) : (
                <div className={styles.catalog}>
                  <ContentsManager compactHeader adminContext courseEditor={courseEditor} />
                </div>
              )
            ) : (
              <div className={styles.configList}>
                {[
                  ['Conhecer a Universidade', 'Experimente o onboarding de templates, identidade visual e organização da página.', tryUniversity],
                  [
                    'Identidade',
                    'Nome, marca e apresentação da universidade.',
                    () => openPage(UNIVERSITY_ID, false, true),
                  ],
                  [
                    'Aparência',
                    'Cores, imagens e organização da experiência do aluno.',
                    () => openPage(UNIVERSITY_ID),
                  ],
                  [
                    'Público',
                    'Gerencie as academias e configure o público de cada uma no editor.',
                    () => primary('academias'),
                  ],
                  [
                    'Permissões',
                    'Pessoas e papéis com acesso administrativo.',
                    () => router.push('/studio/access'),
                  ],
                ].map(([name, description, action]) => (
                  <button key={String(name)} onClick={action as () => void}>
                    <div>
                      <strong>{String(name)}</strong>
                      <p>{String(description)}</p>
                    </div>
                    <ChevronRight size={20} />
                  </button>
                ))}
              </div>
            )}
          </ContentContainer>
        </div>
      </div>
    </div>
  )
}
