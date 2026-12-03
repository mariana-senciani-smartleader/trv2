import { useCallback, useMemo, useState } from "react"
import {
  Table,
  type TableColumn,
  TableCardHeader,
  Tag,
  type TagProps,
  DropdownMenu,
  EmptyState,
  Modal,
  Input,
  Textarea,
  Select,
  MultiSelect,
  Button,
  Icon,
  type SelectOption,
} from "@smartleader/ui"
import {
  getTrails,
  createTrail,
  saveTrail,
  deleteTrail,
  getContents,
} from "@/lib/studio/catalog-persistence"
import type { Trail } from "@/lib/studio/catalog"
import { formatEnrolled } from "@/lib/studio/studio-conteudos-data"
import { normalizeSearch, mergeFilteredSelection } from "@/lib/studio/content-filters"
import { useStudioDataVersion } from "@/lib/studio/studio-events"
import { useStudioDialogTheme } from "@/lib/studio/use-studio-dialog-theme"
import styles from "./TrailsManager.module.css"
import { useSearchParams, useRouter, usePathname } from '../../../lib/next-navigation-shim'

type TagColor = NonNullable<TagProps["color"]>
type TrailLevel = Trail["level"]

const LEVEL_TAG: Record<TrailLevel, { label: string; color: TagColor }> = {
  Iniciante: { label: "Iniciante", color: "success" },
  Intermediario: { label: "Intermediário", color: "warning" },
  Avancado: { label: "Avançado", color: "brand" },
}

const LEVEL_OPTIONS: SelectOption[] = [
  { value: "Iniciante", label: "Iniciante" },
  { value: "Intermediario", label: "Intermediário" },
  { value: "Avancado", label: "Avançado" },
]

interface TrailForm {
  id: string | null
  title: string
  description: string
  level: TrailLevel
  duration: string
  contentIds: string[]
}

const BLANK_FORM: TrailForm = {
  id: null,
  title: "",
  description: "",
  level: "Iniciante",
  duration: "",
  contentIds: [],
}

export interface TrailsManagerProps {
  adminContext?: boolean
  /**
   * Dentro de modal · o dialog já traz título, subtítulo e ícone, então a
   * tabela mostra só uma barra com contagem e "Nova trilha".
   */
  compactHeader?: boolean
  /** Abre o form de nova trilha ao montar. */
  startWithCreate?: boolean
  /**
   * Modo atrelar · checkbox por linha. `selectedIds` = trilhas já vinculadas
   * à academia; `onSelectionChange` recebe o conjunto completo.
   */
  selectedIds?: string[]
  featuredIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  visibility?: Record<string, boolean>
  onVisibilityChange?: (id: string, visible: boolean) => void
  onCatalogChange?: () => void
  className?: string
}

export function TrailsManager({
  adminContext = false,
  compactHeader = false,
  startWithCreate = false,
  selectedIds,
  featuredIds,
  onSelectionChange,
  visibility,
  onVisibilityChange,
  onCatalogChange,
  className,
}: TrailsManagerProps = {}) {
  const dialogRef = useStudioDialogTheme(adminContext ? undefined : 'dark')
  const deleteDialogRef = useStudioDialogTheme(adminContext ? undefined : 'dark')
  const params = useSearchParams(), router = useRouter(), pathname = usePathname()
  const selectable = Boolean(onSelectionChange)
  useStudioDataVersion()
  const [trails, setTrails] = useState<Trail[]>(() => getTrails())
  const [form, setForm] = useState<TrailForm | null>(() =>
    startWithCreate ? { ...BLANK_FORM } : null,
  )
  const [pendingDelete, setPendingDelete] = useState<Trail | null>(null)
  const [error, setError] = useState('')
  const [localQuery, setLocalQuery] = useState('')
  const [localLevel, setLocalLevel] = useState('')
  const query = adminContext ? params.get('q') ?? '' : localQuery
  const level = adminContext ? params.get('level') ?? '' : localLevel
  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params.toString())
    if (value) next.set(key, value)
    else next.delete(key)
    router.replace(pathname + '?' + next)
  }
  const setQuery = (value: string) => adminContext ? setFilter('q', value) : setLocalQuery(value)
  const setLevel = (value: string) => adminContext ? setFilter('level', value) : setLocalLevel(value)
  const [selectionOnly, setSelectionOnly] = useState(false)
  const hasFilters = Boolean(query || level)
  const filtered = trails.filter((trail) =>
    (!selectionOnly || selectedIds?.includes(trail.id)) &&
    normalizeSearch(trail.title).includes(normalizeSearch(query)) &&
    (!level || trail.level === level),
  )
  const clearFilters = () => {
    if (!adminContext) { setLocalQuery(''); setLocalLevel(''); return }
    const next = new URLSearchParams(params.toString())
    next.delete('q'); next.delete('level')
    router.replace(pathname + '?' + next)
  }

  /* Opções de conteúdo pro picker da trilha · catálogo global. */
  const contentOptions = useMemo(
    () => getContents().map((c) => ({ value: c.id, label: c.title })),
    [],
  )

  const refresh = useCallback(() => {
    setTrails(getTrails())
    onCatalogChange?.()
  }, [onCatalogChange])

  const openNew = () => setForm({ ...BLANK_FORM })
  const openEdit = (t: Trail) =>
    setForm({
      id: t.id,
      title: t.title,
      description: t.description,
      level: t.level,
      duration: t.duration,
      contentIds: t.contentIds,
    })

  const patchForm = (patch: Partial<TrailForm>) =>
    setForm((prev) => (prev ? { ...prev, ...patch } : prev))

  const handleSave = useCallback(() => {
    if (!form || !form.title.trim()) return
    setError('')
    try {
    if (form.id) {
      const existing = trails.find((t) => t.id === form.id)
      if (existing) {
        saveTrail({
          ...existing,
          title: form.title.trim(),
          description: form.description,
          level: form.level,
          duration: form.duration || "—",
          contentIds: form.contentIds,
          courses: form.contentIds.length,
        })
      }
    } else {
      const created = createTrail({
        title: form.title.trim(),
        description: form.description,
        level: form.level,
        duration: form.duration || "—",
        contentIds: form.contentIds,
        courses: form.contentIds.length,
      })
      if (onSelectionChange) onSelectionChange([...(selectedIds ?? []), created.id])
    }
    setForm(null)
    refresh()
    } catch { setError('Não foi possível salvar a trilha. Seus dados continuam no formulário.') }
  }, [form, trails, refresh, setError, onSelectionChange, selectedIds])

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDelete) return
    try {
    deleteTrail(pendingDelete.id)
    setPendingDelete(null)
    refresh()
    } catch { setError('Não foi possível excluir a trilha. Tente novamente.') }
  }, [pendingDelete, refresh, setError])

  const columns = useMemo<TableColumn<Trail>[]>(() => {
    const all: TableColumn<Trail>[] = [
      { key: "title", header: "Trilha",
        /* Quebra em vez de esticar · é a coluna mais larga, e sem isso ela
           empurra as outras pro scroll lateral em container estreito. */
        wrap: true,
        render: (t) => <span className={styles.trailName}><span className={styles.name}>{t.title}</span>{featuredIds?.includes(t.id) && selectedIds?.includes(t.id) && <small className={styles.muted}>Em destaque nesta academia</small>}</span> },
      {
        key: "level",
        header: "Nível",
        render: (t) => {
          const l = LEVEL_TAG[t.level]
          return <Tag color={l.color}>{l.label}</Tag>
        },
      },
      {
        key: "contents",
        header: "Conteúdos",
        align: "right",
        dense: true,
        render: (t) => <span className={styles.muted}>{t.contentIds.length}</span>,
      },
      { key: "duration", header: "Duração", dense: true, render: (t) => <span className={styles.muted}>{t.duration}</span> },
      {
        key: "enrolled",
        header: "Inscritos",
        align: "right",
        render: (t) => <span className={styles.muted}>{formatEnrolled(t.enrolled)}</span>,
      },
      {
        key: "actions",
        header: "",
        width: 56,
        align: "right",
        render: (t) => (
          <div onClick={(event) => event.stopPropagation()}>
          <DropdownMenu
            placement="bottom-end"
            trigger={
              <button type="button" className={styles.kebab} aria-label={`Ações de ${t.title}`}>
                <Icon name="dots-vertical" size={18} />
              </button>
            }
            items={[
              {
                id: "edit",
                label: "Editar",
                icon: <Icon name="edit-02" size={16} />,
                onSelect: () => openEdit(t),
              },
              { type: "separator" },
              {
                id: "delete",
                label: "Excluir",
                icon: <Icon name="trash-03" size={16} />,
                destructive: true,
                onSelect: () => setPendingDelete(t),
              },
            ]}
          />
          </div>
        ),
      },
    ]
    const columns = selectable || adminContext ? all.filter((column) => column.key !== 'enrolled') : all
    if (onVisibilityChange) columns.splice(columns.length - 1, 0, {
      key: 'academyVisibility', header: 'Exibição',
      render: (trail) => selectedIds?.includes(trail.id) ? <button type="button" className={styles.visibilityButton} aria-label={`${visibility?.[trail.id] === false ? 'Exibir' : 'Ocultar'} ${trail.title} na academia`} onClick={(event) => { event.stopPropagation(); onVisibilityChange(trail.id, visibility?.[trail.id] === false) }}><Icon name={visibility?.[trail.id] === false ? 'eye-off' : 'eye'} size={14} />{visibility?.[trail.id] === false ? 'Oculto' : 'Visível'}</button> : <span className={styles.muted}>-</span>,
    })
    return columns
  }, [selectable, adminContext, onVisibilityChange, selectedIds, visibility, featuredIds])

  return (
    <div className={[styles.wrap, className].filter(Boolean).join(" ")}>
      {compactHeader && <div className={styles.toolbar}>
        {selectable ? <div className={styles.collectionTabs} role="group" aria-label="Trilhas exibidas">
          <button type="button" aria-pressed={!selectionOnly} onClick={() => setSelectionOnly(false)}>Catálogo <span>{trails.length}</span></button>
          <button type="button" aria-pressed={selectionOnly} onClick={() => setSelectionOnly(true)}>Selecionadas <span>{selectedIds?.length ?? 0}</span></button>
        </div> : <span className={styles.muted}>{trails.length} trilhas no catálogo</span>}
        <Button variant="secondary" iconLeading={<Icon name="plus" size={16} />} onClick={openNew}>Nova trilha</Button>
      </div>}
      <div className={styles.filters}>
        <Input id="trail-catalog-search" label="Buscar trilha" placeholder="Nome da trilha" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select id="trail-catalog-level" label="Nível" value={level} options={[{ value: '', label: 'Todos os níveis' }, ...LEVEL_OPTIONS]} onChange={setLevel} />
      </div>
      <div className={styles.filterSummary}>
        <span role="status">{filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}{selectable ? ' · Selecionar todas vale para os resultados abaixo.' : ''}</span>
        {hasFilters && <Button variant="tertiary" onClick={clearFilters}>Limpar filtros</Button>}
      </div>
      <Table<Trail>
        columns={columns}
        data={filtered}
        rowKey="id"
        selectable={selectable}
        selectedRowIds={selectable ? (selectedIds ?? []) : undefined}
        onSelectionChange={selectable ? (ids) => onSelectionChange?.(mergeFilteredSelection(selectedIds ?? [], filtered.map((item) => item.id), ids)) : undefined}
        onRowClick={selectable ? undefined : (t) => openEdit(t)}
        header={compactHeader ? undefined :
          <TableCardHeader
            title="Trilhas"
            badge={String(trails.length)}
            subtitle="Trilhas de aprendizagem globais. Cada trilha reúne conteúdos do catálogo numa jornada ordenada."
            actions={
              <Button variant="primary" iconLeading={<Icon name="plus" size={16} />} onClick={openNew}>
                Nova trilha
              </Button>
            }
          />
        }
        empty={
          <EmptyState
            icon={<Icon name="route" size={24} />}
            title={selectionOnly && !selectedIds?.length ? "Nenhuma trilha selecionada" : trails.length ? "Nenhum resultado" : "Nenhuma trilha ainda"}
            subtitle={selectionOnly && !selectedIds?.length ? "Volte ao catálogo para escolher as jornadas desta academia." : trails.length ? "Ajuste a busca ou limpe os filtros. Sua seleção foi preservada." : "Crie a primeira trilha pra organizar conteúdos numa jornada."}
            action={selectionOnly ? { label: "Explorar catálogo", onClick: () => setSelectionOnly(false) } : hasFilters ? { label: "Limpar filtros", onClick: clearFilters } : { label: "Nova trilha", icon: <Icon name="plus" size={16} />, onClick: openNew }}
          />
        }
      />

      {error && <p role="alert">{error}</p>}
      <Modal
        ref={adminContext ? undefined : dialogRef}
        baseZIndex={420}
        className="contents-manager-dialog"
        open={form !== null}
        onClose={() => setForm(null)}
        title={form?.id ? "Editar trilha" : "Nova trilha"}
        subtitle="Reúna conteúdos do catálogo numa jornada ordenada."
        size="md"
        actions={
          <>
            <Button variant="secondary" onClick={() => setForm(null)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={!form?.title.trim()}>
              {form?.id ? "Salvar" : "Criar trilha"}
            </Button>
          </>
        }
      >
        {form && (
          <div className={styles.form}>
            <Input
              id="trail-title"
              label="Título"
              placeholder="Ex: Líderes que Transformam Resultados"
              value={form.title}
              onChange={(e) => patchForm({ title: e.target.value })}
              autoFocus
            />
            <Textarea
              id="trail-description"
              label="Descrição"
              placeholder="Uma linha sobre a jornada desta trilha"
              value={form.description}
              onChange={(e) => patchForm({ description: e.target.value })}
            />
            <div className={styles.grid2}>
              <Select
                id="trail-level"
                label="Nível"
                options={LEVEL_OPTIONS}
                value={form.level}
                onChange={(v) => patchForm({ level: v as TrailLevel })}
              />
              <Input
                id="trail-duration"
                label="Duração"
                placeholder="Ex: 120h"
                value={form.duration}
                onChange={(e) => patchForm({ duration: e.target.value })}
              />
            </div>
            <MultiSelect
              id="trail-contents"
              label="Conteúdos da trilha"
              placeholder="Selecione os conteúdos..."
              options={contentOptions}
              value={form.contentIds}
              onChange={(values) => patchForm({ contentIds: values })}
            />
          </div>
        )}
      </Modal>

      <Modal
        ref={adminContext ? undefined : deleteDialogRef}
        baseZIndex={420}
        className="contents-manager-dialog"
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title="Excluir trilha"
        subtitle={
          pendingDelete
            ? `"${pendingDelete.title}" será removida permanentemente. Essa ação não pode ser desfeita.`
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
      />
    </div>
  )
}
