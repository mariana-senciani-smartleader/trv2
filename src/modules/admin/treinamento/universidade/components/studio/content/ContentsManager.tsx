import { useCallback, useMemo, useState } from "react"
import { useStudioDialogTheme } from "@/lib/studio/use-studio-dialog-theme"
import {
  Table,
  type TableColumn,
  TableCardHeader,
  Tag,
  DropdownMenu,
  EmptyState,
  Modal,
  Input,
  Select,
  MultiSelect,
  Checkbox,
  Toggle,
  Button,
  Icon,
  type SelectOption,
} from "@smartleader/ui"
import {
  getContents,
  createContent,
  saveContent,
  deleteContent,
} from "@/lib/studio/catalog-persistence"
import { categories, type Content } from "@/lib/studio/catalog"
import { formatEnrolled, type ConteudoTipo, type ConteudoKind } from "@/lib/studio/studio-conteudos-data"
import styles from "./ContentsManager.module.css"
import { durationMinutes, normalizeSearch, mergeFilteredSelection } from '@/lib/studio/content-filters'
import { useStudioDataVersion } from '@/lib/studio/studio-events'
import { usePathname, useRouter, useSearchParams } from '@/lib/next-navigation-shim'

/* Conteúdos são vídeo ou curso · trilha é entidade separada (/studio/trilhas). */
const KIND_OPTIONS: SelectOption[] = [
  { value: "video", label: "Vídeo" },
  { value: "pdf", label: "PDF" },
  { value: "scorm", label: "SCORM" },
  { value: "article", label: "Artigo" },
]

const CATEGORY_OPTIONS = categories.map((c) => ({ value: c.id, label: c.name }))
const CATEGORY_NAME = new Map(categories.map((c) => [c.id, c.name]))

interface ContentForm {
  id: string | null
  title: string
  type: ConteudoTipo
  contentKind: ConteudoKind
  contentUrl: string
  duration: string
  categoryIds: string[]
  visible: boolean
}

const BLANK_FORM: ContentForm = {
  id: null,
  title: "",
  type: "curso",
  contentKind: "video",
  contentUrl: "",
  duration: "",
  categoryIds: [],
  visible: true,
}

export interface ContentsManagerProps {
  /** Abre o form de novo conteúdo ao montar (atalho do wizard). */
  startWithCreate?: boolean
  /** Disparado após criar/editar/excluir · pai pode refrescar o catálogo. */
  onCatalogChange?: () => void
  /**
   * Modo atrelar · checkbox por linha. `selectedIds` = conteúdos já
   * vinculados à academia; `onSelectionChange` recebe o conjunto completo.
   */
  selectedIds?: string[]
  featuredIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  visibility?: Record<string, boolean>
  onVisibilityChange?: (id: string, visible: boolean) => void
  /**
   * Dentro de modal · o dialog já traz título, subtítulo e ícone, então a
   * tabela mostra só uma barra com contagem e "Novo conteúdo".
   */
  compactHeader?: boolean
  /** Administração integrada: filtros na URL e tema herdado do aplicativo. */
  adminContext?: boolean
  /**
   * Editor de curso · com ele, "Novo conteúdo" cria o rascunho e abre o editor
   * (como no SML), e conteúdos que são cursos abrem no editor em vez do modal.
   */
  courseEditor?: {
    statusOf: (id: string) => "draft" | "published" | null
    onCreate: () => void
    onOpen: (id: string) => void
    /** Liga/desliga a publicação do curso · é o switch "Ativo" da linha. */
    onToggleActive: (id: string, active: boolean) => void
    onDelete: (id: string) => void
  }
  className?: string
}

export function ContentsManager({
  startWithCreate = false,
  onCatalogChange,
  selectedIds,
  featuredIds,
  onSelectionChange,
  visibility,
  onVisibilityChange,
  compactHeader = false,
  adminContext = false,
  courseEditor,
  className,
}: ContentsManagerProps = {}) {
  const dialogRef = useStudioDialogTheme()
  const deleteDialogRef = useStudioDialogTheme()
  const selectable = Boolean(onSelectionChange)
  useStudioDataVersion()
  const contents = getContents()
  const params = useSearchParams(), router = useRouter(), pathname = usePathname()
  const [localFilters, setLocalFilters] = useState({ q:'', category:'', minDuration:'', maxDuration:'' })
  function filterValue(key:keyof typeof localFilters) { return adminContext ? params.get(key)??'' : localFilters[key] }
  function setFilter(key:keyof typeof localFilters,value:string) {
    if(!adminContext){setLocalFilters(current=>({...current,[key]:value}));return}
    const next=new URLSearchParams(window.location.search)
    if(value)next.set(key,value);else next.delete(key)
    router.replace(pathname+'?'+next)
  }
  const query=filterValue('q'),categoryId=filterValue('category'),minimum=filterValue('minDuration'),maximum=filterValue('maxDuration')
  const setQuery=(v:string)=>setFilter('q',v),setCategoryId=(v:string)=>setFilter('category',v),setMinimum=(v:string)=>setFilter('minDuration',v),setMaximum=(v:string)=>setFilter('maxDuration',v)
  const [selectionOnly, setSelectionOnly] = useState(false)
  const [durationOpen, setDurationOpen] = useState(false)
  const hasFilters = Boolean(query || categoryId || minimum || maximum)
  const [error, setError] = useState<string | null>(null)
  const invalidRange = minimum !== '' && maximum !== '' && Number(minimum) > Number(maximum)
  const filtered = contents.filter((content) => {
    const minutes = durationMinutes(content.duration)
    return (!selectionOnly || selectedIds?.includes(content.id)) && !invalidRange && normalizeSearch(content.title).includes(normalizeSearch(query))
      && (!categoryId || content.categoryIds.includes(categoryId))
      && (minimum === '' || (minutes !== null && minutes >= Number(minimum)))
      && (maximum === '' || (minutes !== null && minutes <= Number(maximum)))
  })
  const [form, setForm] = useState<ContentForm | null>(() =>
    startWithCreate ? { ...BLANK_FORM } : null,
  )
  const [pendingDelete, setPendingDelete] = useState<Content | null>(null)

  const refresh = useCallback(() => {
    onCatalogChange?.()
  }, [onCatalogChange])

  const courseStatusOf = courseEditor?.statusOf
  const openCourse = courseEditor?.onOpen
  const createCourse = courseEditor?.onCreate
  const toggleCourseActive = courseEditor?.onToggleActive
  const deleteCourse = courseEditor?.onDelete
  const openNew = () => {
    if (createCourse) { createCourse(); return }
    setError(null); setForm({ ...BLANK_FORM })
  }
  const openEdit = useCallback((c: Content) => {
    if (openCourse && courseStatusOf?.(c.id)) { openCourse(c.id); return }
    setError(null)
    setForm({
      id: c.id,
      title: c.title,
      type: c.type,
      contentKind: c.contentKind,
      contentUrl: c.contentUrl,
      duration: c.duration,
      categoryIds: c.categoryIds,
      visible: c.visible,
    })
  }, [courseStatusOf, openCourse, setError])

  const patchForm = (patch: Partial<ContentForm>) =>
    setForm((prev) => (prev ? { ...prev, ...patch } : prev))

  const handleSave = useCallback(() => {
    if (!form || !form.title.trim()) return
    setError(null)
    if (form.duration.trim() && form.duration !== '—' && durationMinutes(form.duration) === null) {
      setError('Informe a duração em minutos ou horas, por exemplo: 45min ou 1h 30min.')
      return
    }
    try {
    if (form.id) {
      const existing = contents.find((c) => c.id === form.id)
      if (!existing) throw new Error('Conteúdo não encontrado')
      if (existing) {
        saveContent({
          ...existing,
          title: form.title.trim(),
          type: form.type,
          contentKind: form.contentKind,
          contentUrl: form.contentUrl,
          duration: form.duration || "—",
          categoryIds: form.categoryIds,
          visible: form.visible,
        })
      }
    } else {
      const created = createContent({
        title: form.title.trim(),
        type: form.type,
        contentKind: form.contentKind,
        contentUrl: form.contentUrl,
        duration: form.duration || "—",
        categoryIds: form.categoryIds,
        visible: form.visible,
      })
      if (onSelectionChange) onSelectionChange([...(selectedIds ?? []), created.id])
    }
    setForm(null)
    refresh()
    } catch { setError('Não foi possível salvar o conteúdo. Seus dados continuam no formulário. Tente novamente.') }
  }, [form, contents, refresh, onSelectionChange, selectedIds, setError])

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDelete) return
    setError(null)
    try {
    if (courseStatusOf?.(pendingDelete.id) && deleteCourse) deleteCourse(pendingDelete.id)
    else deleteContent(pendingDelete.id)
    setPendingDelete(null)
    refresh()
    } catch { setError('Não foi possível excluir. Tente novamente.') }
  }, [pendingDelete, refresh, setError, courseStatusOf, deleteCourse])

  const columns = useMemo<TableColumn<Content>[]>(() => {
    const all: TableColumn<Content>[] = [
      { key: "title", header: "Conteúdo",
        /* O título é a coluna mais larga · quebrando, a tabela cabe em
           container estreito em vez de empurrar tudo pro scroll lateral. */
        wrap: true,
        render: (c) => {
        const courseStatus = courseStatusOf?.(c.id) ?? null
        return <span className={styles.contentIdentity}>{c.thumbnail ? <img src={c.thumbnail} alt="" /> : <Icon name="book-open-01" size={20} />}<span className={styles.contentName}><span className={styles.name}>{c.title}</span>{courseStatus && <span><Tag size="sm" color={courseStatus === "published" ? "success" : "warning"}>{courseStatus === "published" ? "Publicado" : "Rascunho"}</Tag></span>}{featuredIds?.includes(c.id) && selectedIds?.includes(c.id) && <small className={styles.muted}>Em destaque nesta academia</small>}</span></span>
      } },
      {
        key: "categories",
        header: "Categorias",
        /* Quebra em vez de empurrar a largura · sem isso o kebab sai da área. */
        wrap: true,
        render: (c) =>
          c.categoryIds.length > 0 ? (
            <span className={styles.tags}>
              {c.categoryIds.map((id) => (
                <Tag key={id} color="gray">
                  {CATEGORY_NAME.get(id) ?? id}
                </Tag>
              ))}
            </span>
          ) : (
            <span className={styles.muted}>Sem categoria</span>
          ),
      },
      { key: "duration", header: "Duração", dense: true, render: (c) => <span className={styles.muted}>{c.duration}</span> },
      {
        key: "enrolled",
        header: "Inscritos",
        align: "right",
        render: (c) => <span className={styles.muted}>{formatEnrolled(c.enrolled)}</span>,
      },
      {
        /* Curso publicado ou em rascunho · pro conteúdo legado, visível no
           catálogo. Nos dois casos é o que o colaborador enxerga. */
        key: "visible",
        header: "Ativo",
        width: 72,
        dense: true,
        align: "center" as const,
        render: (c) => {
          const courseStatus = courseStatusOf?.(c.id) ?? null
          const active = courseStatus ? courseStatus === "published" : c.visible
          return <span onClick={(event) => event.stopPropagation()}>
            <Toggle
              size="sm"
              checked={active}
              aria-label={`${active ? "Desativar" : "Ativar"} ${c.title}`}
              onChange={(next) => {
                if (courseStatus && toggleCourseActive) { toggleCourseActive(c.id, next); return }
                saveContent({ ...c, visible: next })
              }}
            />
          </span>
        },
      },
      {
        key: "actions",
        header: "",
        width: 56,
        align: "right",
        render: (c) => (
          /* O clique precisa borbulhar do botão até a âncora do DropdownMenu
             (é ela que abre o menu) e parar antes da linha, que abre a edição.
             Por isso o `stopPropagation` fica no span de fora, não no botão. */
          <span onClick={(event) => event.stopPropagation()}>
          <DropdownMenu
            placement="bottom-end"
            trigger={
              <button type="button" className={styles.kebab} aria-label={`Ações de ${c.title}`}>
                <Icon name="dots-vertical" size={18} />
              </button>
            }
            items={[
              {
                id: "edit",
                label: "Editar",
                icon: <Icon name="edit-02" size={16} />,
                onSelect: () => openEdit(c),
              },
              { type: "separator" },
              {
                id: "delete",
                label: "Excluir",
                icon: <Icon name="trash-03" size={16} />,
                destructive: true,
                onSelect: () => { setError(null); setPendingDelete(c) },
              },
            ]}
          />
          </span>
        ),
      },
    ]
    // Admin results use the shared reporting ledger, not the catalogue's legacy social-proof counts.
    const columns = selectable ? all.filter((column) => column.key !== 'enrolled' && column.key !== 'visible') : adminContext ? all.filter(column=>column.key!=='enrolled') : all
    if (onVisibilityChange) columns.splice(columns.length - 1, 0, {
      key: 'academyVisibility', header: 'Exibição',
      render: (content) => selectedIds?.includes(content.id) ? <button type="button" className={styles.visibilityButton} aria-label={`${visibility?.[content.id] === false ? 'Exibir' : 'Ocultar'} ${content.title} na academia`} onClick={(event) => { event.stopPropagation(); onVisibilityChange(content.id, visibility?.[content.id] === false) }}><Icon name={visibility?.[content.id] === false ? 'eye-off' : 'eye'} size={14} />{visibility?.[content.id] === false ? 'Oculto' : 'Visível'}</button> : <span className={styles.muted}>-</span>,
    })
    return columns
  }, [selectable, onVisibilityChange, selectedIds, visibility, featuredIds, adminContext, courseStatusOf, toggleCourseActive, openEdit, setError])

  return (
    <div className={[styles.wrap, className].filter(Boolean).join(" ")}>
      {compactHeader && <div className={styles.toolbar}>
        {selectable ? <div className={styles.collectionTabs} role="group" aria-label="Conteúdos exibidos">
          <button type="button" aria-pressed={!selectionOnly} onClick={() => setSelectionOnly(false)}>Catálogo <span>{contents.length}</span></button>
          <button type="button" aria-pressed={selectionOnly} onClick={() => setSelectionOnly(true)}>Selecionados <span>{selectedIds?.length ?? 0}</span></button>
        </div> : <span className={styles.toolbarCount}>{contents.length} conteúdos no catálogo</span>}
        <Button variant="primary" iconLeading={<Icon name="plus" size={16} />} onClick={openNew}>Novo conteúdo</Button>
      </div>}
      <div className={styles.filters}>
        <Input id="catalog-search" label="Buscar conteúdo" placeholder="Nome do conteúdo" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select id="catalog-category" label="Categoria" value={categoryId} options={[{ value: '', label: 'Todas as categorias' }, ...CATEGORY_OPTIONS]} onChange={setCategoryId} />
        <Button variant="secondary" onClick={() => setDurationOpen((open) => !open)} aria-expanded={durationOpen}>Duração{minimum || maximum ? ' · filtrada' : ''}</Button>
      </div>
      {durationOpen && <div className={styles.durationFilters}>
        <Input id="catalog-min-duration" label="Duração mínima (minutos)" type="number" min={0} value={minimum} onChange={(event) => setMinimum(event.target.value)} />
        <Input id="catalog-max-duration" label="Duração máxima (minutos)" type="number" min={0} value={maximum} onChange={(event) => setMaximum(event.target.value)} />
      </div>}
      <div className={styles.filterSummary}>
        <span role="status">{filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}{selectable ? ' · Selecionar todos vale para os resultados abaixo.' : ''}</span>
        {hasFilters && <Button variant="tertiary" onClick={() => { setQuery(''); setCategoryId(''); setMinimum(''); setMaximum('') }}>Limpar filtros</Button>}
      </div>
      {invalidRange && <p role="alert" className={styles.error}>A duração mínima deve ser menor ou igual à máxima.</p>}
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <Table<Content>
        columns={columns}
        data={filtered}
        rowKey="id"
        selectable={selectable}
        selectedRowIds={selectable ? (selectedIds ?? []) : undefined}
        onSelectionChange={selectable ? (ids) => onSelectionChange?.(mergeFilteredSelection(selectedIds ?? [], filtered.map((item) => item.id), ids)) : undefined}
        onRowClick={selectable ? undefined : (c) => openEdit(c)}
        header={
          compactHeader ? undefined : (
            <TableCardHeader
              title="Conteúdos"
              badge={String(contents.length)}
              subtitle="Catálogo global de conteúdos. Um conteúdo pode estar em várias categorias e academias."
              actions={
                <Button variant="secondary" iconLeading={<Icon name="plus" size={16} />} onClick={openNew}>
                  Novo conteúdo
                </Button>
              }
            />
          )
        }
        empty={
          <EmptyState
            icon={<Icon name="book-open-01" size={24} />}
            title={selectionOnly && !selectedIds?.length ? "Nenhum conteúdo selecionado" : contents.length ? "Nenhum resultado" : "Nenhum conteúdo ainda"}
            subtitle={selectionOnly && !selectedIds?.length ? "Volte ao catálogo para escolher o que entra nesta academia." : contents.length ? "Ajuste a busca ou limpe os filtros. Sua seleção foi preservada." : "Crie o primeiro conteúdo do catálogo para atrelar às academias."}
            action={selectionOnly ? { label: "Explorar catálogo", onClick: () => setSelectionOnly(false) } : hasFilters ? { label: "Limpar filtros", onClick: () => { setQuery(''); setCategoryId(''); setMinimum(''); setMaximum('') } } : { label: "Novo conteúdo", icon: <Icon name="plus" size={16} />, onClick: openNew }}
          />
        }
      />

      <Modal
        ref={adminContext ? undefined : dialogRef}
        baseZIndex={420}
        divider
        className="contents-manager-dialog"
        open={form !== null}
        onClose={() => setForm(null)}
        title={form?.id ? "Editar conteúdo" : "Novo conteúdo"}
        subtitle="Edição do catálogo global, compartilhada entre academias. O recurso abaixo é uma atividade do conteúdo."
        size="md"
        actions={
          <>
            <Button variant="secondary" onClick={() => setForm(null)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={!form?.title.trim()}>
              {form?.id ? "Salvar" : "Criar conteúdo"}
            </Button>
          </>
        }
      >
        {form && (
          <div className={styles.form}>
            {error && <p role="alert" className={styles.error}>{error}</p>}
            <Input
              id="content-title"
              label="Nome"
              placeholder="Ex: Liderança Ágil"
              value={form.title}
              onChange={(e) => patchForm({ title: e.target.value })}
              autoFocus
            />
            <div className={styles.grid2}>
              <Select
                id="content-kind"
                label="Formato da atividade"
                options={KIND_OPTIONS}
                value={form.contentKind}
                onChange={(v) => patchForm({ contentKind: v as ConteudoKind })}
              />
            </div>
            <div className={styles.grid2}>
              <Input
                id="content-url"
                label="URL do recurso"
                placeholder="https://..."
                value={form.contentUrl}
                onChange={(e) => patchForm({ contentUrl: e.target.value })}
              />
              <Input
                id="content-duration"
                label="Duração"
                placeholder="Ex: 4h"
                value={form.duration}
                onChange={(e) => patchForm({ duration: e.target.value })}
              />
            </div>
            <MultiSelect
              id="content-categories"
              label="Categorias"
              placeholder="Selecione as categorias..."
              options={CATEGORY_OPTIONS}
              value={form.categoryIds}
              onChange={(values) => patchForm({ categoryIds: values })}
            />
            <Checkbox checked={form.visible} onChange={(v) => patchForm({ visible: v })}>
              Visível no catálogo
            </Checkbox>
          </div>
        )}
      </Modal>

      <Modal
        ref={adminContext ? undefined : deleteDialogRef}
        baseZIndex={420}
        className="contents-manager-dialog"
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title="Excluir conteúdo"
        subtitle={
          pendingDelete
            ? `"${pendingDelete.title}" será removido do catálogo. Essa ação não pode ser desfeita.`
            : ""
        }
        size="sm"
        featuredIcon={<Icon name="trash-03" size={24} />}
        featuredIconVariant="error"
        featuredIconShape="circle"
        actions={
          <>
            <Button variant="secondary" onClick={() => setPendingDelete(null)}>
              Cancelar
            </Button>
            <Button variant="destructive-primary" onClick={handleConfirmDelete}>
              Excluir
            </Button>
          </>
        }
      >
        {error && <p role="alert" className={styles.error}>{error}</p>}
      </Modal>
    </div>
  )
}
