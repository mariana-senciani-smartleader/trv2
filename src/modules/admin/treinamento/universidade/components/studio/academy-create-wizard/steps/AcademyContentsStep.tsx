import { useCallback, useMemo, useState } from "react"
import {
  videoContents,
  trendingContents,
  extraContents,
  type VideoContent,
} from "@/lib/content-data"
import { useRouter } from "@/lib/next-navigation-shim"
import { categories, type Content, type Trail } from "@/lib/studio/catalog"
import { getContents, getTrails } from "@/lib/studio/catalog-persistence"
import type { ConteudoKind } from "@/lib/studio/studio-conteudos-data"
import {
  outlineModulesFromEpisodes,
  summarizeStructure,
} from "@/lib/studio/content-structure"
import type {
  AcademyContentLink,
  AcademyDraft,
  AcademyTrailLink,
} from "@/lib/studio/studio-types"
import { ContentsCatalogModal } from "@/components/studio/content/ContentsCatalogModal"
import styles from "../../create-wizard/steps/steps.module.css"

export interface AcademyContentsStepProps {
  academy: AcademyDraft
  onPatch: (patch: Partial<AcademyDraft>) => void
}

type CatalogTab = "contents" | "trails"

/** Tipos de atividade · só aparecem dentro do collapse do conteúdo. */
const ACTIVITY_KIND_LABEL: Record<ConteudoKind, string> = {
  video: "Vídeo",
  pdf: "PDF",
  scorm: "SCORM",
  article: "Artigo",
}

const RICH_BY_ID = new Map<string, VideoContent>(
  [...videoContents, ...trendingContents, ...extraContents].map((c) => [c.id, c]),
)

const CATEGORY_BY_ID = new Map(categories.map((c) => [c.id, c]))

function categoryLabelsFor(content: Content | undefined): string {
  if (!content || content.categoryIds.length === 0) return "Sem categoria"
  return content.categoryIds
    .map((id) => CATEGORY_BY_ID.get(id)?.name ?? id)
    .join(" · ")
}

function contentStructure(content: Content | undefined) {
  const rich = content ? RICH_BY_ID.get(content.id) : undefined
  const kind = (content?.contentKind ?? "video") as ConteudoKind
  const modules = outlineModulesFromEpisodes(
    rich?.episodes ?? [],
    ACTIVITY_KIND_LABEL[kind],
  )
  return { modules, summary: summarizeStructure(modules), kind }
}

export function AcademyContentsStep({ academy, onPatch }: AcademyContentsStepProps) {
  const router = useRouter()
  const [tab, setTab] = useState<CatalogTab>("contents")
  const [pickerOpen, setPickerOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [toAdd, setToAdd] = useState<string[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [catalogTick, setCatalogTick] = useState(0)
  const [catalogModal, setCatalogModal] = useState<{
    open: boolean
    startWithCreate: boolean
  }>({ open: false, startWithCreate: false })

  const catalogContents = useMemo(() => {
    void catalogTick
    return getContents()
  }, [catalogTick])
  const catalogTrails = useMemo(() => getTrails(), [])

  const refreshCatalog = useCallback(() => {
    setCatalogTick((n) => n + 1)
  }, [])

  function openCatalogModal(startWithCreate = false) {
    setCatalogModal({ open: true, startWithCreate })
  }

  function closeCatalogModal() {
    setCatalogModal({ open: false, startWithCreate: false })
    refreshCatalog()
  }

  const contentById = useMemo(() => {
    const map = new Map<string, Content>()
    for (const c of catalogContents) map.set(c.id, c)
    return map
  }, [catalogContents])

  const trailById = useMemo(() => {
    const map = new Map<string, Trail>()
    for (const t of catalogTrails) map.set(t.id, t)
    return map
  }, [catalogTrails])

  const contentLinks = useMemo<AcademyContentLink[]>(
    () => academy.config.academyContents ?? [],
    [academy.config.academyContents],
  )

  const trailLinks = useMemo<AcademyTrailLink[]>(
    () => academy.config.academyTrails ?? [],
    [academy.config.academyTrails],
  )

  const saveContentLinks = useCallback(
    (next: AcademyContentLink[]) => {
      onPatch({ config: { ...academy.config, academyContents: next } })
    },
    [academy.config, onPatch],
  )

  const saveTrailLinks = useCallback(
    (next: AcademyTrailLink[]) => {
      onPatch({ config: { ...academy.config, academyTrails: next } })
    },
    [academy.config, onPatch],
  )

  const catalogSelectedIds = useMemo(
    () => contentLinks.map((l) => l.contentId),
    [contentLinks],
  )

  const handleCatalogSelection = useCallback(
    (ids: string[]) => {
      const prevById = new Map(contentLinks.map((l) => [l.contentId, l]))
      saveContentLinks(
        ids.map((id) => prevById.get(id) ?? { contentId: id, visible: true }),
      )
    },
    [contentLinks, saveContentLinks],
  )

  const attachedContents = useMemo(
    () =>
      contentLinks
        .map((link) => {
          const item = contentById.get(link.contentId)
          const rich = RICH_BY_ID.get(link.contentId)
          if (!item && !rich) return null
          const structure = contentStructure(item)
          return {
            link,
            id: link.contentId,
            name: item?.title ?? rich?.title ?? link.contentId,
            duration: item?.duration ?? "-",
            categoryLabel: categoryLabelsFor(item),
            ...structure,
          }
        })
        .filter((r): r is NonNullable<typeof r> => r !== null),
    [contentLinks, contentById],
  )

  const attachedTrails = useMemo(
    () =>
      trailLinks
        .map((link) => {
          const trail = trailById.get(link.trailId)
          if (!trail) return null
          const steps = trail.contentIds.map((cid) => {
            const item = contentById.get(cid)
            const rich = RICH_BY_ID.get(cid)
            return {
              id: cid,
              name: item?.title ?? rich?.title ?? cid,
              categoryLabel: categoryLabelsFor(item),
              structure: contentStructure(item),
            }
          })
          return { link, trail, steps }
        })
        .filter((r): r is NonNullable<typeof r> => r !== null),
    [trailLinks, trailById, contentById],
  )

  const availableContents = useMemo(
    () =>
      catalogContents.filter(
        (c) => !contentLinks.some((l) => l.contentId === c.id),
      ),
    [catalogContents, contentLinks],
  )

  const availableTrails = useMemo(
    () =>
      catalogTrails.filter((t) => !trailLinks.some((l) => l.trailId === t.id)),
    [catalogTrails, trailLinks],
  )

  const filteredPicker = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (tab === "contents") {
      const mapped = availableContents.map((c) => ({
        id: c.id,
        label: c.title,
        meta: `${categoryLabelsFor(c)} · ${c.duration}`,
      }))
      if (!q) return mapped
      return mapped.filter(
        (c) =>
          c.label.toLowerCase().includes(q) ||
          c.meta.toLowerCase().includes(q),
      )
    }
    const mapped = availableTrails.map((t) => ({
      id: t.id,
      label: t.title,
      meta: `${t.contentIds.length} conteúdos · ${t.duration}`,
    }))
    if (!q) return mapped
    return mapped.filter((t) => t.label.toLowerCase().includes(q))
  }, [tab, query, availableContents, availableTrails])

  const visibleContentCount = attachedContents.filter((r) => r.link.visible).length
  const visibleTrailCount = attachedTrails.filter((r) => r.link.visible).length

  function openPicker() {
    setQuery("")
    setToAdd([])
    setPickerOpen(true)
  }

  function closePicker() {
    setQuery("")
    setToAdd([])
    setPickerOpen(false)
  }

  function togglePick(id: string) {
    setToAdd((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  function confirmAdd() {
    if (toAdd.length === 0) {
      closePicker()
      return
    }
    if (tab === "contents") {
      saveContentLinks([
        ...contentLinks,
        ...toAdd.map((id) => ({ contentId: id, visible: true })),
      ])
    } else {
      saveTrailLinks([
        ...trailLinks,
        ...toAdd.map((id) => ({ trailId: id, visible: true })),
      ])
    }
    closePicker()
  }

  const pickerDisabled =
    pickerOpen ||
    (tab === "contents" ? availableContents.length === 0 : availableTrails.length === 0)

  const isContentsEmpty = attachedContents.length === 0
  const isTrailsEmpty = attachedTrails.length === 0
  const showEmpty = tab === "contents" ? isContentsEmpty : isTrailsEmpty

  return (
    <div>
      <p className={styles.hint}>
        Marque conteúdos no catálogo ou crie novos. Expandir mostra módulos e
        atividades. Tudo em modal, sem sair do fluxo.
      </p>

      <ContentsCatalogModal
        open={catalogModal.open}
        startWithCreate={catalogModal.startWithCreate}
        onClose={closeCatalogModal}
        onCatalogChange={refreshCatalog}
        selectedIds={catalogSelectedIds}
        onSelectionChange={handleCatalogSelection}
      />

      <div className={styles.contentsTabs} role="tablist" aria-label="Tipo de catálogo">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "contents"}
          className={tab === "contents" ? styles.contentsTabActive : styles.contentsTab}
          onClick={() => {
            setTab("contents")
            setPickerOpen(false)
            setExpandedId(null)
          }}
        >
          Conteúdos
          <span className={styles.contentsTabCount}>{attachedContents.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "trails"}
          className={tab === "trails" ? styles.contentsTabActive : styles.contentsTab}
          onClick={() => {
            setTab("trails")
            setPickerOpen(false)
            setExpandedId(null)
          }}
        >
          Trilhas
          <span className={styles.contentsTabCount}>{attachedTrails.length}</span>
        </button>
      </div>

      {!showEmpty ? (
        <div className={styles.contentsBar}>
          <div className={styles.contentsBarMeta}>
            <span className={styles.contentsBarLabel}>
              {tab === "contents" ? (
                <>
                  {attachedContents.length} atrelado
                  {attachedContents.length === 1 ? "" : "s"}
                  <span className={styles.contentsBarHint}>
                    {" "}
                    · {visibleContentCount} na prévia
                  </span>
                </>
              ) : (
                <>
                  {attachedTrails.length} atrelada
                  {attachedTrails.length === 1 ? "" : "s"}
                  <span className={styles.contentsBarHint}>
                    {" "}
                    · {visibleTrailCount} na prévia
                  </span>
                </>
              )}
            </span>
          </div>
          <div className={styles.contentsBarActions}>
            <button
              type="button"
              className={styles.contentsGhostBtn}
              onClick={() =>
                tab === "contents"
                  ? openCatalogModal(true)
                  : router.push("/studio/trilhas")
              }
            >
              {tab === "contents" ? "Criar" : "Nova trilha"}
            </button>
            <button
              type="button"
              className={styles.contentsPrimaryBtn}
              onClick={() =>
                tab === "contents" ? openCatalogModal(false) : openPicker()
              }
              disabled={tab === "trails" ? pickerDisabled : false}
            >
              Catálogo
            </button>
          </div>
        </div>
      ) : null}

      {pickerOpen ? (
        <div className={styles.contentsPicker}>
          <div className={styles.contentsPickerHead}>
            <p className={styles.contentsPickerTitle}>
              {tab === "contents" ? "Catálogo de conteúdos" : "Catálogo de trilhas"}
            </p>
            <button type="button" className={styles.contentsGhostBtn} onClick={closePicker}>
              Fechar
            </button>
          </div>
          <input
            type="search"
            className={styles.fontSelect}
            placeholder={
              tab === "contents"
                ? "Buscar por nome ou categoria…"
                : "Buscar trilha…"
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {tab === "contents" ? (
            <button
              type="button"
              className={styles.contentsUploadInPicker}
              onClick={() => openCatalogModal(true)}
            >
              Criar conteúdo
            </button>
          ) : (
            <button
              type="button"
              className={styles.contentsUploadInPicker}
              onClick={() => router.push("/studio/trilhas")}
            >
              Criar trilha em Gestão de trilhas
            </button>
          )}
          <ul className={styles.contentsPickList}>
            {filteredPicker.length === 0 ? (
              <li className={styles.contentsPickEmpty}>
                {tab === "contents"
                  ? availableContents.length === 0
                    ? "Todo o catálogo já está nesta academia. Crie conteúdos novos na gestão."
                    : "Nenhum resultado."
                  : availableTrails.length === 0
                    ? "Todas as trilhas já estão nesta academia."
                    : "Nenhum resultado."}
              </li>
            ) : (
              filteredPicker.map((item) => {
                const checked = toAdd.includes(item.id)
                return (
                  <li key={item.id}>
                    <label className={styles.contentsPickRow}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePick(item.id)}
                      />
                      <span className={styles.contentsPickCopy}>
                        <span className={styles.contentsItemName}>{item.label}</span>
                        <span className={styles.contentsItemMeta}>{item.meta}</span>
                      </span>
                    </label>
                  </li>
                )
              })
            )}
          </ul>
          <div className={styles.contentsPickerActions}>
            <button type="button" className={styles.contentsGhostBtn} onClick={closePicker}>
              Cancelar
            </button>
            <button
              type="button"
              className={styles.contentsPrimaryBtn}
              onClick={confirmAdd}
              disabled={toAdd.length === 0}
            >
              Adicionar{toAdd.length > 0 ? ` (${toAdd.length})` : ""}
            </button>
          </div>
        </div>
      ) : null}

      <div
        className={
          showEmpty ? styles.contentsPanelEmpty : styles.contentsPanel
        }
      >
        {tab === "contents" ? (
          attachedContents.length === 0 ? (
            <div className={styles.contentsEmpty}>
              <span className={styles.contentsEmptyIcon} aria-hidden>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 19.5V6.5A2.5 2.5 0 0 1 6.5 4H18a1 1 0 0 1 1 1v14.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <path
                    d="M8 8h8M8 12h5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  <path
                    d="M4 19.5A2.5 2.5 0 0 1 6.5 17H19"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <p className={styles.contentsEmptyTitle}>Nenhum conteúdo ainda</p>
              <p className={styles.contentsEmptyDesc}>
                Abra o catálogo e marque os conteúdos, ou crie um novo. As
                categorias do próximo passo nascem daqui.
              </p>
              <div className={styles.contentsEmptyActions}>
                <button
                  type="button"
                  className={styles.contentsPrimaryBtn}
                  onClick={() => openCatalogModal(false)}
                >
                  Abrir catálogo
                </button>
                <button
                  type="button"
                  className={styles.contentsGhostBtn}
                  onClick={() => openCatalogModal(true)}
                >
                  Criar conteúdo
                </button>
              </div>
              {availableContents.length === 0 ? (
                <p className={styles.contentsEmptyNote}>
                  Catálogo vazio · comece criando um conteúdo.
                </p>
              ) : null}
            </div>
          ) : (
            <ul className={styles.contentsList}>
              {attachedContents.map((row) => {
                const open = expandedId === row.id
                return (
                  <li key={row.id} className={styles.contentsStructBlock}>
                    <div className={styles.contentsRow}>
                      <button
                        type="button"
                        className={styles.contentsExpandBtn}
                        aria-expanded={open}
                        onClick={() => setExpandedId(open ? null : row.id)}
                      >
                        <span className={styles.contentsExpandChevron} aria-hidden>
                          {open ? "▾" : "▸"}
                        </span>
                        <span className={styles.contentsType} data-kind="category">
                          Conteúdo
                        </span>
                        <span className={styles.contentsRowCopy}>
                          <span className={styles.contentsItemName}>{row.name}</span>
                          <span className={styles.contentsItemMeta}>
                            {row.categoryLabel} · {row.summary} · {row.duration}
                          </span>
                        </span>
                      </button>
                      <div className={styles.contentsRowActions}>
                        <label className={styles.contentsVisible}>
                          <input
                            type="checkbox"
                            checked={row.link.visible}
                            onChange={(e) =>
                              saveContentLinks(
                                contentLinks.map((l) =>
                                  l.contentId === row.id
                                    ? { ...l, visible: e.target.checked }
                                    : l,
                                ),
                              )
                            }
                          />
                          <span>Visível</span>
                        </label>
                        <button
                          type="button"
                          className={styles.iconAction}
                          aria-label={`Desatrelar ${row.name}`}
                          onClick={() =>
                            saveContentLinks(
                              contentLinks.filter((l) => l.contentId !== row.id),
                            )
                          }
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                    {open ? (
                      <div className={styles.contentsStructure}>
                        <p className={styles.contentsModuleTitle}>Atividades</p>
                        {row.modules.every((m) => m.lessons.length === 0) ? (
                          <p className={styles.contentsPickEmpty}>
                            Conteúdo sem atividades cadastradas ainda · use a
                            gestão de conteúdos para detalhar módulos depois.
                          </p>
                        ) : (
                          row.modules.map((mod) => (
                            <div key={mod.title} className={styles.contentsModule}>
                              <p className={styles.contentsModuleTitle}>{mod.title}</p>
                              <ul className={styles.contentsLessonList}>
                                {mod.lessons.map((lesson, i) => (
                                  <li
                                    key={`${mod.title}-${i}`}
                                    className={styles.contentsLesson}
                                  >
                                    <span className={styles.contentsLessonKind}>
                                      {lesson.kindLabel}
                                    </span>
                                    <span className={styles.contentsLessonTitle}>
                                      {lesson.title}
                                    </span>
                                    {lesson.duration ? (
                                      <span className={styles.contentsLessonDur}>
                                        {lesson.duration}
                                      </span>
                                    ) : null}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))
                        )}
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )
        ) : attachedTrails.length === 0 ? (
          <div className={styles.contentsEmpty}>
            <span className={styles.contentsEmptyIcon} aria-hidden>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 17h16M7 17V7l5 3 5-3v10"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <p className={styles.contentsEmptyTitle}>Nenhuma trilha ainda</p>
            <p className={styles.contentsEmptyDesc}>
              Abra o catálogo e marque as trilhas, ou crie novas na gestão. As
              jornadas entram na página da academia.
            </p>
            <div className={styles.contentsEmptyActions}>
              <button
                type="button"
                className={styles.contentsPrimaryBtn}
                onClick={openPicker}
                disabled={pickerDisabled}
              >
                Abrir catálogo
              </button>
              <button
                type="button"
                className={styles.contentsGhostBtn}
                onClick={() => router.push("/studio/trilhas")}
              >
                Gestão de trilhas
              </button>
            </div>
          </div>
        ) : (
          <ul className={styles.contentsList}>
            {attachedTrails.map(({ link, trail, steps }) => {
              const open = expandedId === trail.id
              return (
                <li key={trail.id} className={styles.contentsStructBlock}>
                  <div className={styles.contentsRow}>
                    <button
                      type="button"
                      className={styles.contentsExpandBtn}
                      aria-expanded={open}
                      onClick={() => setExpandedId(open ? null : trail.id)}
                    >
                      <span className={styles.contentsExpandChevron} aria-hidden>
                        {open ? "▾" : "▸"}
                      </span>
                      <span className={styles.contentsType} data-kind="scorm">
                        Trilha
                      </span>
                      <span className={styles.contentsRowCopy}>
                        <span className={styles.contentsItemName}>{trail.title}</span>
                        <span className={styles.contentsItemMeta}>
                          {steps.length} conteúdo{steps.length === 1 ? "" : "s"} ·{" "}
                          {trail.duration} · {trail.level}
                        </span>
                      </span>
                    </button>
                    <div className={styles.contentsRowActions}>
                      <label className={styles.contentsVisible}>
                        <input
                          type="checkbox"
                          checked={link.visible}
                          onChange={(e) =>
                            saveTrailLinks(
                              trailLinks.map((l) =>
                                l.trailId === trail.id
                                  ? { ...l, visible: e.target.checked }
                                  : l,
                              ),
                            )
                          }
                        />
                        <span>Visível</span>
                      </label>
                      <button
                        type="button"
                        className={styles.iconAction}
                        aria-label={`Desatrelar ${trail.title}`}
                        onClick={() =>
                          saveTrailLinks(
                            trailLinks.filter((l) => l.trailId !== trail.id),
                          )
                        }
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                  {open ? (
                    <div className={styles.contentsStructure}>
                      <ol className={styles.contentsTrailSteps}>
                        {steps.map((step, idx) => (
                          <li key={step.id} className={styles.contentsTrailStep}>
                            <span className={styles.contentsTrailStepNum}>
                              {idx + 1}
                            </span>
                            <div className={styles.contentsRowCopy}>
                              <span className={styles.contentsItemName}>
                                {step.name}
                              </span>
                              <span className={styles.contentsItemMeta}>
                                {step.categoryLabel} · {step.structure.summary}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
