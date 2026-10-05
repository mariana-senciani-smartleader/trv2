import { useState } from "react"
import { Modal, Button, Icon } from "@smartleader/ui"
import { ContentsManager } from "./ContentsManager"
import { TrailsManager } from "../trails/TrailsManager"
import managerStyles from "./ContentsManager.module.css"
import trailStyles from "../trails/TrailsManager.module.css"
import styles from "./ContentsCatalogModal.module.css"
import { getContents, getTrails } from "@/lib/studio/catalog-persistence"
import { useStudioDataVersion } from "@/lib/studio/studio-events"
import { useStudioDialogTheme } from "@/lib/studio/use-studio-dialog-theme"
import type { AcademyContentLink, AcademyTrailLink } from "@/lib/studio/studio-types"

/** Aba da biblioteca · conteúdos e trilhas se vinculam pelo mesmo modal. */
export type LibraryScope = "contents" | "trails"

/** Os dois escopos voltam juntos · um Salvar, uma escrita na configuração. */
export interface AcademyLibrarySelection {
  contents: AcademyContentLink[]
  trails: AcademyTrailLink[]
}

export interface ContentsCatalogModalProps {
  open: boolean
  onClose: () => void
  /** Abre já no form de novo conteúdo. */
  startWithCreate?: boolean
  /** Aba inicial. */
  initialScope?: LibraryScope
  /** Catálogo mudou (criar/editar/excluir). */
  onCatalogChange?: () => void
  /** IDs já atrelados à academia · linhas começam marcadas. */
  selectedIds?: string[]
  featuredIds?: string[]
  /** Confirma seleção (atrelar / desatrelar) · conjunto completo · só no Salvar. */
  onSelectionChange?: (ids: string[]) => void
  selectedLinks?: AcademyContentLink[]
  onLinksChange?: (links: AcademyContentLink[]) => void
  featuredTrailIds?: string[]
  selectedTrailLinks?: AcademyTrailLink[]
  /** Habilita a aba Trilhas · recebe conteúdos e trilhas numa só confirmação. */
  onLibraryChange?: (next: AcademyLibrarySelection) => void
}

interface AttachCatalogSessionProps {
  featuredIds?: string[]
  featuredTrailIds?: string[]
  startWithCreate: boolean
  initialScope: LibraryScope
  initialSelectedIds: string[]
  onCatalogChange?: () => void
  onSave: (ids: string[]) => void
  onCancel: () => void
  initialLinks?: AcademyContentLink[]
  onLinksSave?: (links: AcademyContentLink[]) => void
  initialTrailLinks?: AcademyTrailLink[]
  onLibrarySave?: (next: AcademyLibrarySelection) => void
}

/** Conta adições, remoções e mudanças de exibição de um escopo. */
function diffLinks(
  initial: string[],
  draft: string[],
  visibility: Record<string, boolean>,
  initialVisible: (id: string) => boolean,
) {
  return {
    added: draft.filter((id) => !initial.includes(id)).length,
    removed: initial.filter((id) => !draft.includes(id)).length,
    visibilityChanged: draft.filter(
      (id) => initial.includes(id) && (visibility[id] !== false) !== initialVisible(id),
    ).length,
  }
}

/**
 * Sessão montada só com o modal aberto · draft local até Salvar
 * (evita atrelar a cada checkbox). Conteúdos e trilhas viajam juntos: um
 * Salvar confirma os dois escopos, um Cancelar descarta os dois.
 */
function AttachCatalogSession({
  featuredIds,
  featuredTrailIds,
  startWithCreate,
  initialScope,
  initialSelectedIds,
  onCatalogChange,
  onSave,
  onCancel,
  initialLinks,
  onLinksSave,
  initialTrailLinks,
  onLibrarySave,
}: AttachCatalogSessionProps) {
  const dialogRef = useStudioDialogTheme()
  const trailsEnabled = Boolean(onLibrarySave)
  const [scope, setScope] = useState<LibraryScope>(trailsEnabled ? initialScope : "contents")
  const [draftIds, setDraftIds] = useState<string[]>(initialSelectedIds)
  const [visibility, setVisibility] = useState<Record<string, boolean>>(() => Object.fromEntries((initialLinks ?? []).map((link) => [link.contentId, link.visible])))
  const initialTrailIds = (initialTrailLinks ?? []).map((link) => link.trailId)
  const [draftTrailIds, setDraftTrailIds] = useState<string[]>(initialTrailIds)
  const [trailVisibility, setTrailVisibility] = useState<Record<string, boolean>>(() => Object.fromEntries((initialTrailLinks ?? []).map((link) => [link.trailId, link.visible])))
  useStudioDataVersion()

  const availableIds = new Set(getContents().map((item) => item.id))
  const validIds = draftIds.filter((id) => availableIds.has(id))
  const availableTrailIds = new Set(getTrails().map((item) => item.id))
  const validTrailIds = draftTrailIds.filter((id) => availableTrailIds.has(id))

  const contentDiff = diffLinks(initialSelectedIds, validIds, visibility, (id) =>
    initialLinks?.find((link) => link.contentId === id)?.visible !== false,
  )
  const trailDiff = diffLinks(initialTrailIds, validTrailIds, trailVisibility, (id) =>
    initialTrailLinks?.find((link) => link.trailId === id)?.visible !== false,
  )
  const added = contentDiff.added + trailDiff.added
  const removed = contentDiff.removed + trailDiff.removed
  const visibilityChanged = contentDiff.visibilityChanged + trailDiff.visibilityChanged
  const draftCount = trailsEnabled ? validIds.length + validTrailIds.length : validIds.length
  const summaryLabel = trailsEnabled
    ? `${validIds.length} ${validIds.length === 1 ? 'conteúdo' : 'conteúdos'} · ${validTrailIds.length} ${validTrailIds.length === 1 ? 'trilha' : 'trilhas'}`
    : `${draftCount} ${draftCount === 1 ? 'selecionado' : 'selecionados'}`

  function save() {
    const contents = validIds.map((contentId) => ({ contentId, visible: visibility[contentId] !== false }))
    const trails = validTrailIds.map((trailId) => ({ trailId, visible: trailVisibility[trailId] !== false }))
    if (onLibrarySave) onLibrarySave({ contents, trails })
    else if (onLinksSave) onLinksSave(contents)
    else onSave(validIds)
  }

  return (
    <Modal
      ref={dialogRef}
      divider
      headerType="horizontalLeftAligned"
      actionsType="horizontalRightCheckbox"
      open
      onClose={onCancel}
      title={trailsEnabled ? "Biblioteca da academia" : "Conteúdos"}
      subtitle="Escolha o que faz parte desta academia. Os vínculos só mudam ao salvar."
      size="xl"
      maxWidth={1080}
      maxHeight="viewport"
      backdrop="blur"
      baseZIndex={400}
      featuredIcon={<Icon name="book-open-01" size={24} />}
      footerCheckbox={<div className={styles.selectionSummary} role="status"><strong>{summaryLabel}</strong><span>{added || removed || visibilityChanged ? [added ? `${added} ${added === 1 ? 'adicionado' : 'adicionados'}` : '', removed ? `${removed} ${removed === 1 ? 'removido' : 'removidos'}` : '', visibilityChanged ? `${visibilityChanged} com exibição alterada` : ''].filter(Boolean).join(' · ') : "Nenhuma alteração nos vínculos"}</span></div>}
      actions={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={save}>
            Salvar vínculos · {draftCount}
          </Button>
        </>
      }
    >
      <div className={styles.body} data-theme="dark">
        <details className={styles.catalogNotice}><summary>Vínculos da academia e catálogo global</summary><p>Remover um vínculo retira o conteúdo desta academia, inclusive dos Destaques e das categorias. Ocultar mantém as configurações, sem exibir o conteúdo. Criar, editar ou excluir um conteúdo altera o catálogo compartilhado e não é desfeito ao cancelar os vínculos.</p></details>
        {trailsEnabled && (
          <div className={styles.scopeTabs} role="tablist" aria-label="Escopo da biblioteca">
            <button type="button" role="tab" aria-selected={scope === "contents"} onClick={() => setScope("contents")}>Conteúdos <span>{validIds.length}</span></button>
            <button type="button" role="tab" aria-selected={scope === "trails"} onClick={() => setScope("trails")}>Trilhas <span>{validTrailIds.length}</span></button>
          </div>
        )}
        {draftCount === 0 && <p className={styles.emptyNotice}>Nenhum item selecionado. Salvar deixará a academia sem vínculos.</p>}
        {scope === "contents" ? (
          <ContentsManager
            key={startWithCreate ? "create" : "browse"}
            startWithCreate={startWithCreate}
            onCatalogChange={onCatalogChange}
            selectedIds={validIds}
            featuredIds={featuredIds}
            onSelectionChange={setDraftIds}
            visibility={onLinksSave ? visibility : undefined}
            onVisibilityChange={onLinksSave ? (id, visible) => setVisibility((previous) => ({ ...previous, [id]: visible })) : undefined}
            compactHeader
            className={managerStyles.wrapEmbedded}
          />
        ) : (
          <TrailsManager
            onCatalogChange={onCatalogChange}
            selectedIds={validTrailIds}
            featuredIds={featuredTrailIds}
            onSelectionChange={setDraftTrailIds}
            visibility={trailVisibility}
            onVisibilityChange={(id, visible) => setTrailVisibility((previous) => ({ ...previous, [id]: visible }))}
            compactHeader
            className={trailStyles.wrapEmbedded}
          />
        )}
      </div>
    </Modal>
  )
}

/**
 * Gestão de conteúdos e trilhas embutida no fluxo de criação / editor da
 * academia · evita sair via `/studio/conteudos`. O portal acompanha o tema
 * escuro do Studio.
 */
export function ContentsCatalogModal({
  featuredIds,
  featuredTrailIds,
  open,
  onClose,
  startWithCreate = false,
  initialScope = "contents",
  onCatalogChange,
  selectedIds,
  onSelectionChange,
  selectedLinks,
  onLinksChange,
  selectedTrailLinks,
  onLibraryChange,
}: ContentsCatalogModalProps) {
  const dialogRef = useStudioDialogTheme()
  const attachMode = Boolean(onSelectionChange || onLinksChange || onLibraryChange)

  if (attachMode) {
    if (!open) return null
    return (
      <AttachCatalogSession
        featuredIds={featuredIds}
        featuredTrailIds={featuredTrailIds}
        startWithCreate={startWithCreate}
        initialScope={initialScope}
        initialSelectedIds={selectedLinks?.map((link) => link.contentId) ?? selectedIds ?? []}
        initialLinks={selectedLinks}
        onLinksSave={onLinksChange ? (links) => { onLinksChange(links); onClose() } : undefined}
        initialTrailLinks={selectedTrailLinks}
        onLibrarySave={onLibraryChange ? (next) => { onLibraryChange(next); onClose() } : undefined}
        onCatalogChange={onCatalogChange}
        onCancel={onClose}
        onSave={(ids) => {
          onSelectionChange?.(ids)
          onClose()
        }}
      />
    )
  }

  return (
    <Modal
      ref={dialogRef}
      divider
      actionsType="horizontalRightCheckbox"
      open={open}
      onClose={onClose}
      title="Conteúdos"
      subtitle="Catálogo global da universidade. Crie ou edite aqui e volte a atrelar na academia."
      headerType="horizontalLeftAligned"
      size="xl"
      maxWidth={1080}
      maxHeight="viewport"
      backdrop="blur"
      baseZIndex={400}
      featuredIcon={<Icon name="book-open-01" size={24} />}
      actions={
        <Button variant="secondary" onClick={onClose}>
          Fechar e voltar
        </Button>
      }
    >
      <div className={styles.body} data-theme="dark">
        {open ? (
          <ContentsManager
            key={startWithCreate ? "create" : "browse"}
            startWithCreate={startWithCreate}
            onCatalogChange={onCatalogChange}
            compactHeader
            className={managerStyles.wrapEmbedded}
          />
        ) : null}
      </div>
    </Modal>
  )
}
