import { useEffect } from "react"
import { Modal, Button, Icon } from "@smartleader/ui"
import { ContentsManager } from "./ContentsManager"
import managerStyles from "./ContentsManager.module.css"
import styles from "./ContentsCatalogModal.module.css"

export interface ContentsCatalogModalProps {
  open: boolean
  onClose: () => void
  /** Abre já no form de novo conteúdo. */
  startWithCreate?: boolean
  /** Catálogo mudou (criar/editar/excluir). */
  onCatalogChange?: () => void
  /** IDs já atrelados à academia · linhas começam marcadas. */
  selectedIds?: string[]
  /** Troca de seleção (atrelar / desatrelar) · conjunto completo. */
  onSelectionChange?: (ids: string[]) => void
}

const LIGHT_MODAL_CLASS = "contents-catalog-light-modal"

/** Força light tokens no dialog (e overlays filhos · form criar/editar). */
function stampLightThemeOnDialogs() {
  document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]').forEach((el) => {
    el.setAttribute("data-theme", "light")
    el.classList.add(LIGHT_MODAL_CLASS)
    const host = el.parentElement
    if (host) host.setAttribute("data-theme", "light")
  })
}

/**
 * Gestão de conteúdos embutida no fluxo de criação da academia · evita sair
 * do wizard via `/studio/conteudos`. Sempre em light mode (casa com o rail
 * claro do wizard), mesmo com o Studio em dark.
 */
export function ContentsCatalogModal({
  open,
  onClose,
  startWithCreate = false,
  onCatalogChange,
  selectedIds,
  onSelectionChange,
}: ContentsCatalogModalProps) {
  const attachMode = Boolean(onSelectionChange)
  const selectedCount = selectedIds?.length ?? 0

  useEffect(() => {
    if (!open) return
    stampLightThemeOnDialogs()
    const observer = new MutationObserver(() => stampLightThemeOnDialogs())
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [open])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Conteúdos"
      subtitle={
        attachMode
          ? "Marque na lista pra atrelar à academia. Também dá pra criar ou editar aqui."
          : "Catálogo global da universidade. Crie ou edite aqui e volte a atrelar na academia."
      }
      size="xl"
      maxWidth={1080}
      maxHeight="viewport"
      backdrop="blur"
      baseZIndex={400}
      className={LIGHT_MODAL_CLASS}
      featuredIcon={<Icon name="book-open-01" size={24} />}
      actions={
        <Button variant="secondary" onClick={onClose}>
          {attachMode && selectedCount > 0
            ? `Fechar · ${selectedCount} atrelado${selectedCount === 1 ? "" : "s"}`
            : "Fechar e voltar"}
        </Button>
      }
    >
      <div className={styles.body} data-theme="light">
        {open ? (
          <ContentsManager
            key={startWithCreate ? "create" : "browse"}
            startWithCreate={startWithCreate}
            onCatalogChange={onCatalogChange}
            selectedIds={selectedIds}
            onSelectionChange={onSelectionChange}
            className={managerStyles.wrapEmbedded}
          />
        ) : null}
      </div>
    </Modal>
  )
}
