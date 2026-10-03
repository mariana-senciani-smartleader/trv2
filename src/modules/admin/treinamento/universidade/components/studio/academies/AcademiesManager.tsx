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
  createAcademy,
  deleteAcademy,
  loadVersions,
} from "@/lib/studio/studio-persistence"
import { audienceSummary } from "@/lib/studio/academy-audience"
import type { AcademyDraft, AcademyStatus } from "@/lib/studio/studio-types"
import styles from "./AcademiesManager.module.css"
import { getAcademyPages } from "@/lib/studio/academy-library"
import { useStudioDataVersion } from "@/lib/studio/studio-events"
import { DuplicateAcademyModal } from "./DuplicateAcademyModal"
import { normalizeSearch } from '@/lib/studio/content-filters'
import { hasUnpublishedChanges } from '@/lib/studio/publish-review'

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
  useStudioDataVersion()
  const academies = getAcademyPages()
  const [pendingDuplicate, setPendingDuplicate] = useState<AcademyDraft | null>(null)
  const [error, setError] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [pendingDelete, setPendingDelete] = useState<AcademyDraft | null>(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const filteredAcademies = academies.filter((academy) =>
    normalizeSearch(academy.name).includes(normalizeSearch(query.trim())) && (statusFilter === 'all' || academy.status === statusFilter),
  )

  const startCreate = useCallback(() => {
    if (onCreateAcademy) {
      onCreateAcademy()
      return
    }
    setCreateOpen(true)
  }, [onCreateAcademy, setCreateOpen])

  const handleCreate = useCallback(() => {
    const name = newName.trim()
    if (!name) return
    let draft: AcademyDraft
    try { draft = createAcademy(name, { components: [] }) } catch {
      setError('Não foi possível criar a academia. Tente novamente.')
      return
    }
    setNewName("")
    setCreateOpen(false)
    onOpenAcademy(draft.id)
  }, [newName, onOpenAcademy, setError, setNewName, setCreateOpen])

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDelete) return
    try { deleteAcademy(pendingDelete.id) } catch {
      setError('Não foi possível excluir a academia. Tente novamente.')
      return
    }
    setPendingDelete(null)
  }, [pendingDelete, setError, setPendingDelete])

  const columns = useMemo<TableColumn<AcademyDraft>[]>(
    () => [
      {
        key: "name",
        header: "Academia",
        render: (a) => <span className={styles.academyCell}>{a.thumbnail ? <img src={a.thumbnail} alt="" /> : <Icon name="book-open-01" size={20} />}<span className={styles.name}>{a.name}</span></span>,
      },
      {
        key: "status",
        header: "Status",
        render: (a) => {
          const s = STATUS_TAG[a.status]
          const pending = hasUnpublishedChanges(a, loadVersions(a.id).at(-1))
          return <Tag color={pending ? 'warning' : s.color}>{pending ? 'Alterações não publicadas' : s.label}</Tag>
        },
      },
      {
        key: "contents",
        header: "Conteúdos",
        align: "right",
        render: (a) => <span className={styles.muted}>{a.config.academyContents === undefined ? 'Catálogo demo' : a.config.academyContents.length}</span>,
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
          <div onClick={(event) => event.stopPropagation()}>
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
                onSelect: () => setPendingDuplicate(a),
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
          </div>
        ),
      },
    ],
    [onOpenAcademy, setPendingDuplicate, setPendingDelete],
  )

  return (
    <div className={styles.wrap}>
      <div className={styles.filters}>
        <Input id="academy-search" label="Buscar academia" placeholder="Nome da academia..." value={query} onChange={(event) => setQuery(event.target.value)} />
        <label className={styles.statusFilter}>Status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">Todos os status</option>
            {Object.entries(STATUS_TAG).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
          </select>
        </label>
        {(query || statusFilter !== 'all') && <Button variant="tertiary" onClick={() => { setQuery(''); setStatusFilter('all') }}>Limpar filtros</Button>}
      </div>
      <Table<AcademyDraft>
        columns={columns}
        data={filteredAcademies}
        rowKey="id"
        onRowClick={(a) => onOpenAcademy(a.id)}
        header={
          <TableCardHeader
            title="Academias"
            badge={filteredAcademies.length === academies.length ? String(academies.length) : `${filteredAcademies.length} de ${academies.length}`}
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
            title={academies.length ? "Nenhuma academia encontrada" : "Nenhuma academia ainda"}
            subtitle={academies.length ? "Tente outro nome ou limpe os filtros para ver todas as academias." : "Crie a primeira academia para organizar trilhas, conteúdos e públicos."}
            action={{
              label: academies.length ? "Limpar filtros" : "Nova academia",
              icon: <Icon name="plus" size={16} />,
              onClick: academies.length ? () => { setQuery(''); setStatusFilter('all') } : startCreate,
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
        {error && <p role="alert">{error}</p>}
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
            ? `“${pendingDelete.name}” será removida do menu e das páginas. Os dados serão mantidos no armazenamento local, sem exibição para alunos.`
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
      >{error && <p role="alert">{error}</p>}</Modal>
      {pendingDuplicate && <DuplicateAcademyModal academy={pendingDuplicate} onClose={() => setPendingDuplicate(null)} onCreated={(copy) => onOpenAcademy(copy.id)} />}
    </div>
  )
}
