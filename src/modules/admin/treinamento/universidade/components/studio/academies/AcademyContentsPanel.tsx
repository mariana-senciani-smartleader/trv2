import { useCallback, useMemo, useState } from "react"
import {
  Tag,
  type TagProps,
  Checkbox,
  EmptyState,
  Modal,
  MultiSelect,
  Button,
  Icon,
} from "@smartleader/ui"
import {
  MOCK_CONTEUDOS,
  getConteudos,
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

/**
 * Lista compacta de conteúdos atrelados · cabe no rail de 320px do Studio.
 * (A Table larga do detalhe full-page não entra aqui.)
 */
export function AcademyContentsPanel({ academy, onPatch }: AcademyContentsPanelProps) {
  const [addOpen, setAddOpen] = useState(false)
  const [toAdd, setToAdd] = useState<string[]>([])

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

  const visibleCount = rows.filter((r) => r.link.visible).length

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

  return (
    <div className={styles.contentsRail}>
      <p className={styles.panelHint}>
        Conteúdos atrelados a esta academia e a visibilidade na prévia.
      </p>

      <div className={styles.contentsRailBar}>
        <span className={styles.contentsRailMeta}>
          {rows.length} atrelado{rows.length === 1 ? "" : "s"}
          {rows.length > 0 ? (
            <span className={styles.contentsRailMetaMuted}> · {visibleCount} na prévia</span>
          ) : null}
        </span>
        <button
          type="button"
          className={styles.contentsRailAdd}
          onClick={() => setAddOpen(true)}
          disabled={available.length === 0}
        >
          + Adicionar
        </button>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Icon name="book-open-01" size={24} />}
          title="Nenhum conteúdo"
          subtitle="Atrele cursos, vídeos e trilhas ao catálogo desta academia."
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
      ) : (
        <ul className={styles.contentsRailList}>
          {rows.map(({ link, item }) => {
            const tipo = TIPO_TAG[item.type]
            return (
              <li key={item.id} className={styles.contentsRailItem}>
                <div className={styles.contentsRailItemMain}>
                  <p className={styles.contentsRailName}>{item.name}</p>
                  <div className={styles.contentsRailTags}>
                    <Tag color={tipo.color}>{tipo.label}</Tag>
                    <span className={styles.contentsRailDuration}>{item.duration}</span>
                  </div>
                </div>
                <div className={styles.contentsRailItemActions}>
                  <Checkbox
                    checked={link.visible}
                    onChange={(v) => toggleVisible(item.id, v)}
                    aria-label={`Visível na prévia: ${item.name}`}
                  />
                  <button
                    type="button"
                    className={styles.contentsRailDetach}
                    onClick={() => detach(item.id)}
                    aria-label={`Desatrelar ${item.name}`}
                  >
                    <Icon name="trash-03" size={16} />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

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
    </div>
  )
}
