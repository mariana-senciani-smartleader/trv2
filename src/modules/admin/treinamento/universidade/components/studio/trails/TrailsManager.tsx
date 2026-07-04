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
import styles from "./TrailsManager.module.css"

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

export function TrailsManager() {
  const [trails, setTrails] = useState<Trail[]>(() => getTrails())
  const [form, setForm] = useState<TrailForm | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Trail | null>(null)

  /* Opções de conteúdo pro picker da trilha · catálogo global. */
  const contentOptions = useMemo(
    () => getContents().map((c) => ({ value: c.id, label: c.title })),
    [],
  )

  const refresh = useCallback(() => setTrails(getTrails()), [])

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
      createTrail({
        title: form.title.trim(),
        description: form.description,
        level: form.level,
        duration: form.duration || "—",
        contentIds: form.contentIds,
        courses: form.contentIds.length,
      })
    }
    setForm(null)
    refresh()
  }, [form, trails, refresh])

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDelete) return
    deleteTrail(pendingDelete.id)
    setPendingDelete(null)
    refresh()
  }, [pendingDelete, refresh])

  const columns = useMemo<TableColumn<Trail>[]>(
    () => [
      { key: "title", header: "Trilha", render: (t) => <span className={styles.name}>{t.title}</span> },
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
        render: (t) => <span className={styles.muted}>{t.contentIds.length}</span>,
      },
      { key: "duration", header: "Duração", render: (t) => <span className={styles.muted}>{t.duration}</span> },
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
        ),
      },
    ],
    [],
  )

  return (
    <div className={styles.wrap}>
      <Table<Trail>
        columns={columns}
        data={trails}
        rowKey="id"
        onRowClick={(t) => openEdit(t)}
        header={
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
            title="Nenhuma trilha ainda"
            subtitle="Crie a primeira trilha pra organizar conteúdos numa jornada."
            action={{ label: "Nova trilha", icon: <Icon name="plus" size={16} />, onClick: openNew }}
          />
        }
      />

      <Modal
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
