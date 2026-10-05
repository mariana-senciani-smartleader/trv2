import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { File, House } from "lucide-react"
import {
  Button,
  DropdownMenu,
  Icon,
  Modal,
} from "@smartleader/ui"
import {
  deleteAcademy,
  UNIVERSITY_ID,
} from "@/lib/studio/studio-persistence"
import type { AcademyDraft, AcademyStatus } from "@/lib/studio/studio-types"
import styles from "./pages-panel.module.css"
import { getAcademyPages } from "@/lib/studio/academy-library"
import { useStudioDataVersion } from "@/lib/studio/studio-events"
import { normalizeSearch } from "@/lib/studio/content-filters"
import { DuplicateAcademyModal } from "../academies/DuplicateAcademyModal"

interface PagesPanelProps {
  /** ID da página atualmente em edição (vem do `useParams().id` do editor). */
  currentPageId?: string
  beforeNavigate?: () => boolean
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

export function PagesPanel({ currentPageId, beforeNavigate }: PagesPanelProps) {
  const router = useRouter()
  const isUniversityActive = currentPageId === UNIVERSITY_ID

  const dataVersion = useStudioDataVersion()
  const academies = useMemo(() => { void dataVersion; return getAcademyPages() }, [dataVersion])
  const [pendingDuplicate, setPendingDuplicate] = useState<AcademyDraft | null>(null)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(true)
  const childrenId = useId()
  const searchRef = useRef<HTMLInputElement>(null)
  const homeRef = useRef<HTMLButtonElement>(null)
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

  const filteredAcademies = useMemo(() => {
    const q = normalizeSearch(search.trim())
    if (!q) return academies
    return academies.filter(
      (a) =>
        normalizeSearch(a.name).includes(q) ||
        a.id.toLowerCase().includes(q) ||
        STATUS_LABEL[a.status].toLowerCase().includes(q),
    )
  }, [academies, search])

  const goTo = useCallback(
    (pageId: string) => {
      if (pageId === currentPageId) return
      if (beforeNavigate && !beforeNavigate()) return
      // `?from=` preserva a volta pra página que estava aberta.
      const from = currentPageId ? `?from=${currentPageId}` : ""
      router.push(`/studio/academy/${pageId}${from}`)
    },
    [currentPageId, router, beforeNavigate],
  )

  const handleConfirmDelete = useCallback(() => {
    if (!pendingDelete) return
    const deletedId = pendingDelete.id
    try { deleteAcademy(deletedId) } catch {
      setError('Não foi possível excluir. Tente novamente.')
      return
    }
    setPendingDelete(null)
    if (currentPageId === deletedId) {
      router.push(`/studio/academy/${UNIVERSITY_ID}`)
    }
  }, [pendingDelete, currentPageId, router])

  return (
    <div className={styles.root} data-theme="dark">
      <div className={styles.searchArea}>
        <label className={styles.searchWrap}>
          <Icon name="search-md" size={16} className={styles.searchIcon} />
          <input
            ref={searchRef}
            type="search"
            name="page-search"
            className={styles.searchInput}
            placeholder="Buscar páginas..."
            value={search}
            onChange={(event) => { setSearch(event.target.value); setExpanded(true) }}
            onKeyDown={(event) => { if (event.key === "Escape") setSearch("") }}
            aria-label="Buscar páginas"
          />
        </label>
        {search && (
          <button type="button" className={styles.clearSearch} aria-label="Limpar busca"
            onClick={() => { setSearch(""); searchRef.current?.focus() }}>
            <Icon name="x-close" size={14} />
          </button>
        )}
      </div>

      <div className={styles.sectionHeader}>
        <h2>Páginas</h2>
        <button
          type="button"
          className={styles.iconButton}
          aria-label="Nova academia"
          title="Adicionar página de academia"
          onClick={() => { if (!beforeNavigate || beforeNavigate()) router.push("/studio/create-academy") }}
        >
          <Icon name="plus" size={18} />
        </button>
      </div>

      <nav className={styles.tree} aria-label="Páginas da universidade">
        <ul className={styles.list}>
          <li>
            <div className={`${styles.row} ${isUniversityActive ? styles.rowActive : ""}`}>
              <button
                type="button"
                className={styles.disclosure}
                aria-label={expanded ? "Recolher academias" : "Expandir academias"}
                aria-expanded={expanded}
                aria-controls={childrenId}
                onClick={() => setExpanded((value) => !value)}
              >
                <Icon name={expanded ? "chevron-down" : "chevron-right"} size={12} />
              </button>
              <button
                ref={homeRef}
                type="button"
                className={styles.homeButton}
                title="Universidade Corporativa · Página inicial"
                aria-label="Universidade · Página inicial"
                aria-current={isUniversityActive ? "page" : undefined}
                onClick={() => goTo(UNIVERSITY_ID)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") { event.preventDefault(); setExpanded(true) }
                  if (event.key === "ArrowLeft") { event.preventDefault(); setExpanded(false) }
                }}
              >
                <House size={16} className={styles.pageIcon} aria-hidden="true" />
                <span className={styles.pageTitle}>Universidade</span>
              </button>
            </div>

            <ul id={childrenId} className={styles.children} hidden={!expanded}>
              {filteredAcademies.map((academy) => {
                const active = currentPageId === academy.id
                return (
                  <li key={academy.id}
                    className={`${styles.row} ${active ? styles.rowActive : ""}`}
                    data-menu-open={openMenuId === academy.id || undefined}>
                    <button
                      type="button"
                      className={styles.rowButton}
                      onClick={() => goTo(academy.id)}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowLeft") { event.preventDefault(); homeRef.current?.focus() }
                      }}
                      aria-label={academy.name}
                      title={`${academy.name} · ${STATUS_LABEL[academy.status]}`}
                      aria-current={active ? "page" : undefined}
                    >
                      <File size={16} className={styles.pageIcon} aria-hidden="true" />
                      <span className={styles.pageTitle}>{academy.name}</span>
                      {active && <span className={styles.status}>{STATUS_LABEL[academy.status]}</span>}
                    </button>

                    <span className={styles.rowActions}>
                      <DropdownMenu
                        placement="bottom-end"
                        open={openMenuId === academy.id}
                        onOpenChange={(open) => setOpenMenuId(open ? academy.id : null)}
                        trigger={
                          <button type="button" className={styles.iconButton} aria-label={`Ações de ${academy.name}`}>
                            <Icon name="dots-vertical" size={14} />
                          </button>
                        }
                        items={[
                          { id: "edit", label: "Editar", icon: <Icon name="edit-01" size={16} />, onSelect: () => goTo(academy.id) },
                          {
                            id: "duplicate", label: "Duplicar", icon: <Icon name="copy-01" size={16} />,
                            onSelect: () => { if (!beforeNavigate || beforeNavigate()) setPendingDuplicate(academy) },
                          },
                          { type: "separator" },
                          {
                            id: "delete", label: "Excluir", icon: <Icon name="trash-03" size={16} />, destructive: true,
                            onSelect: () => setPendingDelete(academy),
                          },
                        ]}
                      />
                    </span>
                  </li>
                )
              })}
              {filteredAcademies.length === 0 && (
                <li className={styles.empty} role="status">
                  {search.trim() ? "Nenhuma página encontrada." : "Nenhuma academia. Use + para adicionar."}
                </li>
              )}
            </ul>
          </li>
        </ul>
      </nav>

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
      {pendingDuplicate && <DuplicateAcademyModal academy={pendingDuplicate} onClose={() => setPendingDuplicate(null)} onCreated={(copy) => goTo(copy.id)} />}
    </div>
  )
}
