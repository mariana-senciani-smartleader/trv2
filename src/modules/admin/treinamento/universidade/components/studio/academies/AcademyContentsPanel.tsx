import { useCallback, useMemo, useState } from "react"
import {
  Table,
  type TableColumn,
  TableCardHeader,
  Tag,
  type TagProps,
  Checkbox,
  DropdownMenu,
  EmptyState,
  Modal,
  MultiSelect,
  Button,
  Icon,
} from "@smartleader/ui"
import {
  MOCK_CONTEUDOS,
  getConteudos,
  formatEnrolled,
  type ConteudoItem,
  type ConteudoTipo,
} from "@/lib/studio/studio-conteudos-data"
import type { AcademyContentLink, AcademyDraft } from "@/lib/studio/studio-types"
import styles from "./academy-detail.module.css"

type TagColor = NonNullable<TagProps["color"]>

const TIPO_TAG: Record<ConteudoTipo, { label: string; color: TagColor }> = {
  video: { label: "Vídeo", color: "brand" },
  curso: { label: "Curso", color: "purple" },
  trilha: { label: "Trilha", color: "success" },
}

interface ContentRow {
  link: AcademyContentLink
  item: ConteudoItem
}

export interface AcademyContentsPanelProps {
  academy: AcademyDraft
  onPatch: (patch: Partial<AcademyDraft>) => void
}

export function AcademyContentsPanel({ academy, onPatch }: AcademyContentsPanelProps) {
  const [addOpen, setAddOpen] = useState(false)
  const [toAdd, setToAdd] = useState<string[]>([])

  /* Links atuais · quando o config ainda não foi editado, deriva do mock. */
  const links = useMemo<AcademyContentLink[]>(
    () =>
      academy.config.academyContents ??
      getConteudos(academy.id).map((c) => ({ contentId: c.id, visible: c.visible })),
    [academy.config.academyContents, academy.id],
  )

  const saveLinks = useCallback(
    (next: AcademyContentLink[]) => {
      onPatch({ config: { ...academy.config, academyContents: next } })
    },
    [academy.config, onPatch],
  )

  const rows = useMemo<ContentRow[]>(
    () =>
      links
        .map((link) => {
          const item = MOCK_CONTEUDOS.find((c) => c.id === link.contentId)
          return item ? { link, item } : null
        })
        .filter((r): r is ContentRow => r !== null),
    [links],
  )

  const available = useMemo(
    () => MOCK_CONTEUDOS.filter((c) => !links.some((l) => l.contentId === c.id)),
    [links],
  )

  const toggleVisible = (contentId: string, visible: boolean) =>
    saveLinks(links.map((l) => (l.contentId === contentId ? { ...l, visible } : l)))

  const detach = (contentId: string) => saveLinks(links.filter((l) => l.contentId !== contentId))

  const confirmAdd = () => {
    if (toAdd.length > 0) {
      saveLinks([...links, ...toAdd.map((id) => ({ contentId: id, visible: true }))])
    }
    setToAdd([])
    setAddOpen(false)
  }

  const columns = useMemo<TableColumn<ContentRow>[]>(
    () => [
      { key: "name", header: "Conteúdo", render: (r) => <strong>{r.item.name}</strong> },
      {
        key: "type",
        header: "Tipo",
        render: (r) => {
          const t = TIPO_TAG[r.item.type]
          return <Tag color={t.color}>{t.label}</Tag>
        },
      },
      { key: "duration", header: "Duração", render: (r) => r.item.duration },
      {
        key: "enrolled",
        header: "Inscritos",
        align: "right",
        render: (r) => formatEnrolled(r.item.enrolled),
      },
      {
        key: "visible",
        header: "Visível",
        render: (r) => (
          <Checkbox
            checked={r.link.visible}
            onChange={(v) => toggleVisible(r.item.id, v)}
            aria-label={`Visibilidade de ${r.item.name}`}
          />
        ),
      },
      {
        key: "actions",
        header: "",
        width: 56,
        align: "right",
        render: (r) => (
          <DropdownMenu
            placement="bottom-end"
            trigger={
              <button type="button" className={styles.kebab} aria-label={`Ações de ${r.item.name}`}>
                <Icon name="dots-vertical" size={18} />
              </button>
            }
            items={[
              {
                id: "detach",
                label: "Desatrelar",
                icon: <Icon name="trash-03" size={16} />,
                destructive: true,
                onSelect: () => detach(r.item.id),
              },
            ]}
          />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- toggleVisible/detach são estáveis o suficiente (dependem de links via saveLinks); recriar as colunas a cada mudança de links é intencional
    [links],
  )

  return (
    <>
      <Table<ContentRow>
        columns={columns}
        data={rows}
        rowKey={(r) => r.item.id}
        header={
          <TableCardHeader
            title="Conteúdos"
            badge={String(rows.length)}
            subtitle="Conteúdos atrelados a esta academia e sua visibilidade."
            actions={
              <Button
                variant="secondary"
                iconLeading={<Icon name="plus" size={16} />}
                onClick={() => setAddOpen(true)}
                disabled={available.length === 0}
              >
                Adicionar conteúdo
              </Button>
            }
          />
        }
        empty={
          <EmptyState
            icon={<Icon name="book-open-01" size={24} />}
            title="Nenhum conteúdo atrelado"
            subtitle="Atrele cursos, vídeos e trilhas pra montar o catálogo desta academia."
            action={
              available.length > 0
                ? {
                    label: "Adicionar conteúdo",
                    icon: <Icon name="plus" size={16} />,
                    onClick: () => setAddOpen(true),
                  }
                : undefined
            }
          />
        }
      />

      <Modal
        open={addOpen}
        onClose={() => {
          setToAdd([])
          setAddOpen(false)
        }}
        title="Adicionar conteúdo"
        subtitle="Escolha conteúdos do catálogo pra atrelar a esta academia."
        size="md"
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setToAdd([])
                setAddOpen(false)
              }}
            >
              Cancelar
            </Button>
            <Button variant="primary" onClick={confirmAdd} disabled={toAdd.length === 0}>
              Atrelar {toAdd.length > 0 ? `(${toAdd.length})` : ""}
            </Button>
          </>
        }
      >
        <MultiSelect
          id="academy-add-content"
          label="Conteúdos do catálogo"
          placeholder="Buscar conteúdo..."
          options={available.map((c) => ({ value: c.id, label: c.name }))}
          value={toAdd}
          onChange={setToAdd}
        />
      </Modal>
    </>
  )
}
