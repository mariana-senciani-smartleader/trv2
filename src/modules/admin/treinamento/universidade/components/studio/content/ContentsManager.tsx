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
  Select,
  MultiSelect,
  Checkbox,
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

type TagColor = NonNullable<TagProps["color"]>

const TYPE_TAG: Record<ConteudoTipo, { label: string; color: TagColor }> = {
  video: { label: "Vídeo", color: "brand" },
  curso: { label: "Curso", color: "purple" },
  trilha: { label: "Trilha", color: "success" },
}

/* Conteúdos são vídeo ou curso · trilha é entidade separada (/studio/trilhas). */
const TYPE_OPTIONS: SelectOption[] = [
  { value: "video", label: "Vídeo" },
  { value: "curso", label: "Curso" },
]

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
  onSelectionChange?: (ids: string[]) => void
  className?: string
}

export function ContentsManager({
  startWithCreate = false,
  onCatalogChange,
  selectedIds,
  onSelectionChange,
  className,
}: ContentsManagerProps = {}) {
  const selectable = Boolean(onSelectionChange)
  const [contents, setContents] = useState<Content[]>(() => getContents())
  const [form, setForm] = useState<ContentForm | null>(() =>
    startWithCreate ? { ...BLANK_FORM } : null,
  )
  const [pendingDelete, setPendingDelete] = useState<Content | null>(null)

  const refresh = useCallback(() => {
    setContents(getContents())
    onCatalogChange?.()
  }, [onCatalogChange])

  const openNew = () => setForm({ ...BLANK_FORM })
  const openEdit = (c: Content) =>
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

  const patchForm = (patch: Partial<ContentForm>) =>
    setForm((prev) => (prev ? { ...prev, ...patch } : prev))

  const handleSave = useCallback(() => {
    if (!form || !form.title.trim()) return
    if (form.id) {
      const existing = contents.find((c) => c.id === form.id)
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
      createContent({
        title: form.title.trim(),
        type: form.type,
        contentKind: form.contentKind,
        contentUrl: form.contentUrl,
        duration: form.duration || "—",
        categoryIds: form.categoryIds,
        visible: form.visible,
      })
    }
    setForm(null)
    refresh()
  }, [form, contents, refresh])

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDelete) return
    deleteContent(pendingDelete.id)
    setPendingDelete(null)
    refresh()
  }, [pendingDelete, refresh])

  const columns = useMemo<TableColumn<Content>[]>(
    () => [
      { key: "title", header: "Conteúdo", render: (c) => <span className={styles.name}>{c.title}</span> },
      {
        key: "type",
        header: "Tipo",
        render: (c) => {
          const t = TYPE_TAG[c.type]
          return <Tag color={t.color}>{t.label}</Tag>
        },
      },
      {
        key: "categories",
        header: "Categorias",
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
      { key: "duration", header: "Duração", render: (c) => <span className={styles.muted}>{c.duration}</span> },
      {
        key: "enrolled",
        header: "Inscritos",
        align: "right",
        render: (c) => <span className={styles.muted}>{formatEnrolled(c.enrolled)}</span>,
      },
      {
        key: "visible",
        header: "Visível",
        render: (c) => <Tag color={c.visible ? "success" : "gray"}>{c.visible ? "Sim" : "Não"}</Tag>,
      },
      {
        key: "actions",
        header: "",
        width: 56,
        align: "right",
        render: (c) => (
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
                onSelect: () => setPendingDelete(c),
              },
            ]}
          />
        ),
      },
    ],
    [],
  )

  return (
    <div className={[styles.wrap, className].filter(Boolean).join(" ")}>
      <Table<Content>
        columns={columns}
        data={contents}
        rowKey="id"
        selectable={selectable}
        selectedRowIds={selectable ? (selectedIds ?? []) : undefined}
        onSelectionChange={selectable ? onSelectionChange : undefined}
        onRowClick={selectable ? undefined : (c) => openEdit(c)}
        header={
          <TableCardHeader
            title="Conteúdos"
            badge={String(contents.length)}
            subtitle={
              selectable
                ? "Marque os conteúdos pra atrelar à academia. Um conteúdo pode estar em várias categorias e academias."
                : "Catálogo global de conteúdos. Um conteúdo pode estar em várias categorias e academias."
            }
            actions={
              <Button variant="primary" iconLeading={<Icon name="plus" size={16} />} onClick={openNew}>
                Novo conteúdo
              </Button>
            }
          />
        }
        empty={
          <EmptyState
            icon={<Icon name="book-open-01" size={24} />}
            title="Nenhum conteúdo ainda"
            subtitle="Crie o primeiro conteúdo do catálogo pra atrelar às academias."
            action={{ label: "Novo conteúdo", icon: <Icon name="plus" size={16} />, onClick: openNew }}
          />
        }
      />

      <Modal
        open={form !== null}
        onClose={() => setForm(null)}
        title={form?.id ? "Editar conteúdo" : "Novo conteúdo"}
        subtitle="As categorias definem em quais linhas o conteúdo aparece nas academias."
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
                id="content-type"
                label="Tipo"
                options={TYPE_OPTIONS}
                value={form.type}
                onChange={(v) => patchForm({ type: v as ConteudoTipo })}
              />
              <Select
                id="content-kind"
                label="Formato"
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
      />
    </div>
  )
}
