import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Button,
  DropdownMenu,
  Icon,
  Modal,
} from "@smartleader/ui"
import {
  deleteAcademy,
  duplicateAcademy,
  getAcademies,
  UNIVERSITY_ID,
} from "@/lib/studio/studio-persistence"
import type { AcademyDraft, AcademyStatus } from "@/lib/studio/studio-types"
import styles from "./pages-panel.module.css"

interface PagesPanelProps {
  /** ID da página atualmente em edição (vem do `useParams().id` do editor). */
  currentPageId?: string
}

const STATUS_LABEL: Record<AcademyStatus, string> = {
  draft: "Rascunho",
  approval: "Em aprovação",
  approved: "Aprovada",
  published: "Publicada",
  archived: "Arquivada",
}

/**
 * DropdownMenu/Modal portalam pro `body` e escapam do `data-theme="dark"` do rail.
 * Carimba dark nos hosts flutuantes enquanto o overlay estiver aberto.
 */
function stampDarkThemeOnPortals() {
  document.querySelectorAll<HTMLElement>('[role="menu"]').forEach((el) => {
    el.setAttribute("data-theme", "dark")
    el.parentElement?.setAttribute("data-theme", "dark")
  })
  document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]').forEach((el) => {
    el.setAttribute("data-theme", "dark")
    el.parentElement?.setAttribute("data-theme", "dark")
  })
}

export function PagesPanel({ currentPageId }: PagesPanelProps) {
  const router = useRouter()
  const isUniversityActive = currentPageId === UNIVERSITY_ID
  const isAcademyActive = Boolean(currentPageId) && !isUniversityActive

  const [academies, setAcademies] = useState<AcademyDraft[]>(() => getAcademies())
  const [expanded, setExpanded] = useState(true)
  const [search, setSearch] = useState("")
  const [pendingDelete, setPendingDelete] = useState<AcademyDraft | null>(null)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)

  const portalOpen = openMenuId !== null || pendingDelete !== null

  useEffect(() => {
    if (!portalOpen) return
    stampDarkThemeOnPortals()
    const observer = new MutationObserver(() => stampDarkThemeOnPortals())
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [portalOpen])

  const refresh = useCallback(() => setAcademies(getAcademies()), [])

  const filteredAcademies = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return academies
    return academies.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        STATUS_LABEL[a.status].toLowerCase().includes(q),
    )
  }, [academies, search])

  const goTo = useCallback(
    (pageId: string) => {
      if (pageId === currentPageId) return
      // `?from=` preserva a volta pra página que estava aberta.
      const from = currentPageId ? `?from=${currentPageId}` : ""
      router.push(`/studio/academy/${pageId}${from}`)
    },
    [currentPageId, router],
  )

  const handleDuplicate = useCallback(
    (id: string) => {
      const copy = duplicateAcademy(id)
      refresh()
      if (copy) goTo(copy.id)
    },
    [refresh, goTo],
  )

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDelete) return
    const deletedId = pendingDelete.id
    deleteAcademy(deletedId)
    setPendingDelete(null)
    refresh()
    if (currentPageId === deletedId) {
      router.push(`/studio/academy/${UNIVERSITY_ID}`)
    }
  }, [pendingDelete, refresh, currentPageId, router])

  return (
    <div className={styles.root} aria-label="Páginas da universidade" data-theme="dark">
      <div>
        <p className={styles.sectionLabel}>Página principal</p>
        <button
          type="button"
          className={[
            styles.pageCard,
            isUniversityActive ? styles.pageCardActive : "",
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={() => goTo(UNIVERSITY_ID)}
          aria-current={isUniversityActive ? "page" : undefined}
        >
          <span className={styles.pageIcon} aria-hidden>
            <Icon name="globe-02" size={16} />
          </span>
          <span className={styles.pageText}>
            <p className={styles.pageTitle}>Universidade Corporativa</p>
            <p className={styles.pageSubtitle}>Página inicial</p>
          </span>
          {isUniversityActive ? (
            <Icon name="check" size={14} className={styles.check} />
          ) : null}
        </button>
      </div>

      <div>
        <button
          type="button"
          className={[
            styles.academiesHeader,
            isAcademyActive ? styles.academiesHeaderActive : "",
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
        >
          <span className={styles.pageIcon} aria-hidden>
            <Icon name="book-open-01" size={16} />
          </span>
          <span className={styles.pageText}>
            <p className={styles.pageTitle}>Academias ({academies.length})</p>
            <p className={styles.pageSubtitle}>Páginas editáveis</p>
          </span>
          <Icon name={expanded ? "chevron-up" : "chevron-down"} size={14} />
        </button>

        {expanded ? (
          <div className={styles.academiesBody}>
            <label className={styles.searchWrap}>
              <Icon name="search-md" size={14} className={styles.searchIcon} />
              <input
                type="search"
                className={styles.searchInput}
                placeholder="Buscar academia..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Buscar academia"
              />
            </label>

            {filteredAcademies.length === 0 ? (
              <p className={styles.empty}>
                {search.trim()
                  ? "Nenhuma academia encontrada."
                  : "Nenhuma academia criada ainda."}
              </p>
            ) : (
              <ul className={styles.list}>
                {filteredAcademies.map((academy) => {
                  const active = isAcademyActive && currentPageId === academy.id
                  return (
                    <li key={academy.id} className={styles.row}>
                      <button
                        type="button"
                        className={[
                          styles.rowButton,
                          active ? styles.rowButtonActive : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        onClick={() => goTo(academy.id)}
                        aria-current={active ? "page" : undefined}
                      >
                        {academy.thumbnail ? (
                          <img
                            src={academy.thumbnail}
                            alt=""
                            className={styles.thumb}
                          />
                        ) : (
                          <span className={styles.thumbFallback}>
                            <Icon name="graduation-hat-01" size={14} />
                          </span>
                        )}
                        <span className={styles.pageText}>
                          <p className={styles.pageTitle}>{academy.name}</p>
                          <p className={styles.pageSubtitle}>
                            {STATUS_LABEL[academy.status]}
                          </p>
                        </span>
                        {active ? (
                          <Icon name="check" size={14} className={styles.check} />
                        ) : null}
                      </button>

                      <DropdownMenu
                        placement="bottom-end"
                        open={openMenuId === academy.id}
                        onOpenChange={(open) =>
                          setOpenMenuId(open ? academy.id : null)
                        }
                        trigger={
                          <button
                            type="button"
                            className={styles.kebab}
                            aria-label={`Ações de ${academy.name}`}
                          >
                            <Icon name="dots-vertical" size={16} />
                          </button>
                        }
                        items={[
                          {
                            id: "edit",
                            label: "Editar",
                            icon: <Icon name="edit-01" size={16} />,
                            onSelect: () => goTo(academy.id),
                          },
                          {
                            id: "duplicate",
                            label: "Duplicar",
                            icon: <Icon name="copy-01" size={16} />,
                            onSelect: () => handleDuplicate(academy.id),
                          },
                          { type: "separator" },
                          {
                            id: "delete",
                            label: "Excluir",
                            icon: <Icon name="trash-03" size={16} />,
                            destructive: true,
                            onSelect: () => setPendingDelete(academy),
                          },
                        ]}
                      />
                    </li>
                  )
                })}
              </ul>
            )}

            <button
              type="button"
              className={styles.addButton}
              onClick={() => router.push("/studio/create-academy")}
            >
              <Icon name="plus" size={14} />
              Nova academia
            </button>
          </div>
        ) : null}
      </div>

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
