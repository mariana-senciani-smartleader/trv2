import { useState } from 'react'
import { Button, CertificatePreview, EmptyState, Icon, Modal, ModuleHeader, MultiSelect, Table } from '@smartleader/ui'
import type { TableColumn } from '@smartleader/ui'
import { getContents } from '../lib/studio/catalog-persistence'
import { categories as catalogCategories } from '../lib/studio/catalog'
import type { Content } from '../lib/studio/catalog'
import type { UniversityCategory } from '../lib/studio/university-categories'
import { getCompletedAt, getProgress } from '../lib/course-progress'
import { useFavorites } from './favorites-context'
import { CourseCatalogCard } from './course-catalog-card'
import { CourseCatalogGroups } from './course-catalog-groups'
import { VideoDetailModal } from './video-detail-modal'
import { courseFromCatalog } from '../../course/data/catalogCourses'
import { useCourseStoreVersion } from '../../course/data/courseStore'
import type { VideoContent } from '../lib/content-data'

const CATALOG = 'Catálogo de cursos'
const COMPLETED = 'Cursos concluídos'
const CERTIFICATES = 'Meus certificados'

const categoryName = new Map(catalogCategories.map((c) => [c.id, c.name]))

/** Mesmas categorias que o admin cadastra e que os cards já exibem. */
const CATEGORY_OPTIONS = catalogCategories.map((c) => ({ value: c.id, label: c.name }))

/** Busca pelo nome do curso, sem acento e sem diferenciar maiúscula. */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

function completedCourses(): Content[] {
  return getContents().filter((content) => getProgress(content.id) === 100)
}

function dateLabel(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

/**
 * Treinamento do colaborador · o header branco e as abas que o resto do
 * Nutshell usa (`ModuleHeader`), no lugar do título solto que esta tela tinha.
 * Três abas: o catálogo por categoria, os cursos já concluídos e a lista de
 * certificados com o download.
 */
export function CollaboratorTrainingPage({ categories }: { categories: UniversityCategory[] }) {
  useCourseStoreVersion()
  const favorites = useFavorites()
  const [active, setActive] = useState(CATALOG)
  const [selected, setSelected] = useState<VideoContent | null>(null)
  /* Conteúdo cujo certificado está aberto · a pré-visualização e o download
     moram no mesmo modal. */
  const [certificate, setCertificate] = useState<Content | null>(null)
  /* Busca e filtro valem nas três abas · o colaborador procura o curso, não a
     aba em que ele está. */
  const [query, setQuery] = useState('')
  const [categoryIds, setCategoryIds] = useState<string[]>([])

  const tabs = [CATALOG, COMPLETED, CERTIFICATES].map((label) => ({ label, active: label === active }))

  const term = normalize(query)
  const filtering = term !== '' || categoryIds.length > 0
  const matches = (content: Content) =>
    (term === '' || normalize(content.title).includes(term)) &&
    (categoryIds.length === 0 || content.categoryIds.some((id) => categoryIds.includes(id)))

  const done = completedCourses().filter(matches)

  return (
    <div style={{ padding: 'var(--sl-spacing-4xl)' }}>
      <ModuleHeader
        title="Treinamento"
        subtitle="Catálogo de cursos da empresa, o que você já concluiu e seus certificados."
        tabs={tabs}
        onTabChange={setActive}
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="Buscar curso"
        /* A busca ocupa a linha até o filtro · com o teto padrão de 343px
           sobrava um buraco entre os dois. */
        searchWidth="fill"
        actions={
          /* Largura FIXA, não só mínima · o campo do DS usa width:100% internamente
             pro chipOverflow="inline" clipar e virar "+N" dentro de uma caixa
             estável. Com só minWidth (sem width), o box não tem largura definida
             pro filho resolver o 100% e vira shrink-to-fit do conteúdo · a cada
             chip selecionado ele cresce fisicamente em vez de empilhar num "+N". */
          <div style={{ width: 260 }}>
            <MultiSelect
              id="training-categories"
              options={CATEGORY_OPTIONS}
              value={categoryIds}
              onChange={setCategoryIds}
              placeholder="Todas as categorias"
              chipOverflow="inline"
              selectAll
            />
          </div>
        }
      />

      {active === CATALOG && <CourseCatalogGroups categories={categories} filter={matches} />}

      {active === COMPLETED && (
        <section style={{ paddingTop: 'var(--sl-spacing-4xl)' }} aria-label="Cursos concluídos">
          {done.length === 0 ? (
            <EmptyState
              iconName={filtering ? 'search-lg' : 'graduation-hat-01'}
              title={filtering ? 'Nenhum curso concluído com esse filtro' : 'Nenhum curso concluído ainda'}
              subtitle={
                filtering
                  ? 'Tente outro termo na busca ou limpe o filtro de categorias.'
                  : 'Quando você terminar um curso do catálogo, ele aparece aqui com o certificado disponível.'
              }
              action={{ label: 'Ver o catálogo', onClick: () => setActive(CATALOG) }}
            />
          ) : (
            <div
              className="grid gap-5"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}
            >
              {done.map((item) => (
                <CourseCatalogCard
                  key={item.id}
                  item={item}
                  onSelect={() => setSelected(item)}
                  isFavorite={favorites.isFavorite(item.id)}
                  onToggleFavorite={() => favorites.toggleFavorite(item.id)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {active === CERTIFICATES && (
        <section style={{ paddingTop: 'var(--sl-spacing-4xl)' }} aria-label="Meus certificados">
          <Table
            columns={certificateColumns(setCertificate)}
            data={done}
            rowKey="id"
            size="sm"
            empty={
              <EmptyState
                iconName={filtering ? 'search-lg' : 'award-01'}
                title={filtering ? 'Nenhum certificado com esse filtro' : 'Você ainda não tem certificados'}
                subtitle={
                  filtering
                    ? 'Tente outro termo na busca ou limpe o filtro de categorias.'
                    : 'O certificado é emitido quando você conclui 100% de um curso.'
                }
                action={{ label: 'Ver o catálogo', onClick: () => setActive(CATALOG) }}
              />
            }
          />
        </section>
      )}

      <VideoDetailModal content={selected} onClose={() => setSelected(null)} />
      <CertificateModal content={certificate} onClose={() => setCertificate(null)} />
    </div>
  )
}

function certificateColumns(open: (content: Content) => void): TableColumn<Content>[] {
  return [
    {
      key: 'title',
      header: 'Curso',
      wrap: true,
      render: (row) => <span style={{ fontWeight: 'var(--sl-font-semibold)' }}>{row.title}</span>,
    },
    {
      key: 'categories',
      header: 'Categorias',
      wrap: true,
      render: (row) => row.categoryIds.map((id) => categoryName.get(id) ?? id).join(', ') || '—',
    },
    { key: 'duration', header: 'Duração', dense: true, render: (row) => row.duration },
    {
      key: 'completedAt',
      header: 'Concluído em',
      dense: true,
      render: (row) => dateLabel(getCompletedAt(row.id)),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      dense: true,
      render: (row) => (
        <Button
          variant="secondary"
          size="sm"
          iconLeading={<Icon name="download-01" size={16} />}
          onClick={() => open(row)}
        >
          Baixar
        </Button>
      ),
    },
  ]
}

/**
 * Certificado de um curso concluído · pré-visualização em paisagem.
 *
 * O modal é largo de propósito: o certificado é um documento deitado, e no
 * `size="lg"` (512px) ele saía em pé, com cara de tela de celular.
 *
 * As ações vivem no rodapé do próprio Modal, com o Button do DS. O
 * `CertificateActionsBar` do pacote não serve aqui: ele pinta o botão de
 * baixar com a paleta legada da Universidade (`--uc-primary`, laranja) e
 * sempre rende junto um "Compartilhar certificado" que, com `shareActions`
 * vazio, abre um menu sem nenhuma opção.
 */
function CertificateModal({ content, onClose }: { content: Content | null; onClose: () => void }) {
  if (!content) return null
  const course = courseFromCatalog({ ...content, categoryIds: content.categoryIds })
  const signatory = course.facilitators[0]
    ? `${course.facilitators[0].name}, ${course.facilitators[0].role}`
    : 'Equipe de Treinamento'

  return (
    <Modal
      open
      onClose={onClose}
      title="Certificado"
      subtitle={content.title}
      size="xl"
      /* 920 em vez dos 720 do `xl` · é a largura em que o certificado assume a
         proporção deitada do documento impresso. */
      maxWidth={920}
      maxHeight="viewport"
      actionsType="horizontalRight"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Fechar
          </Button>
          <Button
            variant="primary"
            iconLeading={<Icon name="download-01" size={16} />}
            onClick={() => window.print()}
          >
            Baixar certificado
          </Button>
        </>
      }
    >
      <CertificatePreview
        recipientName="Nome do colaborador"
        programName={content.title}
        dateLabel={dateLabel(getCompletedAt(content.id))}
        signatory={signatory}
      />
    </Modal>
  )
}
