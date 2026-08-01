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
  Button,
  Icon,
} from "@smartleader/ui"
import {
  getAcademies,
  createAcademy,
  deleteAcademy,
  duplicateAcademy,
} from "@/lib/studio/studio-persistence"
import { getConteudos } from "@/lib/studio/studio-conteudos-data"
import { audienceSummary } from "@/lib/studio/academy-audience"
import type { AcademyDraft, AcademyStatus } from "@/lib/studio/studio-types"
import styles from "./AcademiesManager.module.css"

type TagColor = NonNullable<TagProps["color"]>

const STATUS_TAG: Record<AcademyStatus, { label: string; color: TagColor }> = {
  draft: { label: "Rascunho", color: "gray" },
  approval: { label: "Em aprovação", color: "warning" },
  approved: { label: "Aprovada", color: "brand" },
  published: { label: "Publicada", color: "success" },
  archived: { label: "Arquivada", color: "error" },
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "-"
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
}

export interface AcademiesManagerProps {
  /** Abre o detalhe de gerenciamento da academia (personalizar/conteúdos/segmentação). */
  onOpenAcademy: (id: string) => void
  /** Abre o wizard de criação da academia. */
  onCreateAcademy?: () => void
}

export function AcademiesManager({ onOpenAcademy, onCreateAcademy }: AcademiesManagerProps) {
  const [academies, setAcademies] = useState<AcademyDraft[]>(() => getAcademies())
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [pendingDelete, setPendingDelete] = useState<AcademyDraft | null>(null)

  const refresh = useCallback(() => setAcademies(getAcademies()), [])

  const startCreate = useCallback(() => {
    if (onCreateAcademy) {
      onCreateAcademy()
      return
    }
    setCreateOpen(true)
  }, [onCreateAcademy])

  const handleCreate = useCallback(() => {
    const name = newName.trim()
    if (!name) return
    const draft = createAcademy(name, { components: [] })
    setNewName("")
    setCreateOpen(false)
    refresh()
    onOpenAcademy(draft.id)
  }, [newName, refresh, onOpenAcademy])

  const handleDuplicate = useCallback(
    (id: string) => {
      duplicateAcademy(id)
      refresh()
    },
    [refresh],
  )

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDelete) return
    deleteAcademy(pendingDelete.id)
    setPendingDelete(null)
    refresh()
  }, [pendingDelete, refresh])

  const columns = useMemo<TableColumn<AcademyDraft>[]>(
    () => [
      {
        key: "name",
        header: "Academia",
        render: (a) => <span className={styles.name}>{a.name}</span>,
      },
      {
        key: "status",
        header: "Status",
        render: (a) => {
          const s = STATUS_TAG[a.status]
          return <Tag color={s.color}>{s.label}</Tag>
        },
      },
      {
        key: "contents",
        header: "Conteúdos",
        align: "right",
        render: (a) => <span className={styles.muted}>{getConteudos(a.id).length}</span>,
      },
      {
        key: "audience",
        header: "Público",
        render: (a) => <span className={styles.muted}>{audienceSummary(a.audience)}</span>,
      },
      {
        key: "updatedAt",
        header: "Atualizada",
        render: (a) => <span className={styles.muted}>{formatDate(a.updatedAt)}</span>,
      },
      {
        key: "actions",
        header: "",
        width: 56,
        align: "right",
        render: (a) => (
          <DropdownMenu
            placement="bottom-end"
            trigger={
              <button type="button" className={styles.kebab} aria-label={`Ações de ${a.name}`}>
                <Icon name="dots-vertical" size={18} />
              </button>
            }
            items={[
              {
                id: "manage",
                label: "Personalizar",
                icon: <Icon name="settings-01" size={16} />,
                onSelect: () => onOpenAcademy(a.id),
              },
              {
                id: "duplicate",
                label: "Duplicar",
                icon: <Icon name="copy-01" size={16} />,
                onSelect: () => handleDuplicate(a.id),
              },
              { type: "separator" },
              {
                id: "delete",
                label: "Excluir",
                icon: <Icon name="trash-03" size={16} />,
                destructive: true,
                onSelect: () => setPendingDelete(a),
              },
            ]}
          />
        ),
      },
    ],
    [onOpenAcademy, handleDuplicate],
  )

  return (
    <div className={styles.wrap}>
      <Table<AcademyDraft>
        columns={columns}
        data={academies}
        rowKey="id"
        onRowClick={(a) => onOpenAcademy(a.id)}
        header={
          <TableCardHeader
            title="Academias"
            badge={String(academies.length)}
            subtitle="Crie, personalize e segmente as academias da sua universidade."
            actions={
              <Button
                variant="primary"
                iconLeading={<Icon name="plus" size={16} />}
                onClick={startCreate}
              >
                Nova academia
              </Button>
            }
          />
        }
        empty={
          <EmptyState
            icon={<Icon name="book-open-01" size={24} />}
            title="Nenhuma academia ainda"
            subtitle="Crie a primeira academia pra organizar trilhas, conteúdos e públicos."
            action={{
              label: "Nova academia",
              icon: <Icon name="plus" size={16} />,
              onClick: startCreate,
            }}
          />
        }
      />

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Nova academia"
        subtitle="Dê um nome pra começar. Você personaliza o resto depois."
        size="sm"
        actions={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleCreate} disabled={!newName.trim()}>
              Criar academia
            </Button>
          </>
        }
      >
        <Input
          id="new-academy-name"
          label="Nome da academia"
          placeholder="Ex: Academia de Liderança"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          autoFocus
        />
      </Modal>

      <Modal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title="Excluir academia"
        subtitle={
          pendingDelete
            ? `"${pendingDelete.name}" será removida permanentemente. Essa ação não pode ser desfeita.`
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
