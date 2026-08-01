import { useCallback, useMemo, useState } from "react"
import {
  videoContents,
  trendingContents,
  extraContents,
  learningTrails,
  type VideoContent,
  type LearningTrail,
} from "@/lib/content-data"
import {
  MOCK_CONTEUDOS,
  type ConteudoKind,
} from "@/lib/studio/studio-conteudos-data"
import {
  outlineModulesFromEpisodes,
  summarizeStructure,
} from "@/lib/studio/content-structure"
import type {
  AcademyContentLink,
  AcademyDraft,
  AcademyTrailLink,
} from "@/lib/studio/studio-types"
import styles from "../../create-wizard/steps/steps.module.css"

export interface AcademyContentsStepProps {
  academy: AcademyDraft
  onPatch: (patch: Partial<AcademyDraft>) => void
}

type CatalogTab = "contents" | "trails"

const KIND_LABEL: Record<ConteudoKind, string> = {
  video: "Vídeo",
  pdf: "PDF",
  scorm: "SCORM",
  article: "Artigo",
}

const RICH_BY_ID = new Map<string, VideoContent>(
  [...videoContents, ...trendingContents, ...extraContents].map((c) => [c.id, c]),
)

const TRAIL_BY_ID = new Map<string, LearningTrail>(
  learningTrails.map((t) => [t.id, t]),
)

function kindForContent(id: string): ConteudoKind {
  return MOCK_CONTEUDOS.find((c) => c.id === id)?.contentKind ?? "video"
}

function contentStructure(id: string) {
  const rich = RICH_BY_ID.get(id)
  const kind = kindForContent(id)
  const modules = outlineModulesFromEpisodes(
    rich?.episodes ?? [],
    KIND_LABEL[kind],
  )
  return { modules, summary: summarizeStructure(modules), kind }
}

export function AcademyContentsStep({ academy, onPatch }: AcademyContentsStepProps) {
  const [tab, setTab] = useState<CatalogTab>("contents")
  const [pickerOpen, setPickerOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [toAdd, setToAdd] = useState<string[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)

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

  const attachedContents = useMemo(
    () =>
      contentLinks
        .map((link) => {
          const item = MOCK_CONTEUDOS.find((c) => c.id === link.contentId)
          const rich = RICH_BY_ID.get(link.contentId)
          if (!item && !rich) return null
          return {
            link,
            id: link.contentId,
            name: item?.name ?? rich?.title ?? link.contentId,
            duration: item?.duration ?? "—",
            kind: (item?.contentKind ?? "video") as ConteudoKind,
            ...contentStructure(link.contentId),
          }
        })
        .filter((r): r is NonNullable<typeof r> => r !== null),
    [contentLinks],
  )

  const attachedTrails = useMemo(
    () =>
      trailLinks
        .map((link) => {
          const trail = TRAIL_BY_ID.get(link.trailId)
          if (!trail) return null
          const steps = trail.contentIds
            .map((cid) => {
              const rich = RICH_BY_ID.get(cid)
              const flat = MOCK_CONTEUDOS.find((c) => c.id === cid)
              return {
                id: cid,
                name: flat?.name ?? rich?.title ?? cid,
                kind: kindForContent(cid),
                structure: contentStructure(cid),
              }
            })
            .filter(Boolean)
          return { link, trail, steps }
        })
        .filter((r): r is NonNullable<typeof r> => r !== null),
    [trailLinks],
  )

  const availableContents = useMemo(
    () =>
      MOCK_CONTEUDOS.filter(
        (c) => !contentLinks.some((l) => l.contentId === c.id),
      ),
    [contentLinks],
  )

  const availableTrails = useMemo(
    () =>
      learningTrails.filter(
        (t) => !trailLinks.some((l) => l.trailId === t.id),
      ),
    [trailLinks],
  )

  const filteredPicker = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (tab === "contents") {
      const list = availableContents
      if (!q) return list.map((c) => ({ id: c.id, label: c.name, meta: `${KIND_LABEL[c.contentKind]} · ${c.duration}` }))
      return list
        .filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            KIND_LABEL[c.contentKind].toLowerCase().includes(q),
        )
        .map((c) => ({
          id: c.id,
          label: c.name,
          meta: `${KIND_LABEL[c.contentKind]} · ${c.duration}`,
        }))
    }
    const list = availableTrails
    if (!q) {
      return list.map((t) => ({
        id: t.id,
        label: t.title,
        meta: `${t.contentIds.length} conteúdos · ${t.duration}`,
      }))
    }
    return list
      .filter((t) => t.title.toLowerCase().includes(q))
      .map((t) => ({
        id: t.id,
        label: t.title,
        meta: `${t.contentIds.length} conteúdos · ${t.duration}`,
      }))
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

  return (
    <div>
      <p className={styles.hint}>
        Curadoria da academia: atrele itens prontos do catálogo. Expanda um item
        para ver módulos e aulas (somente leitura). Criar conteúdo novo fica em
        Conteúdos / Trilhas do Studio.
      </p>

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

      <div className={styles.contentsBar}>
        <div className={styles.contentsBarMeta}>
          <span className={styles.contentsBarLabel}>
            {tab === "contents" ? (
              attachedContents.length === 0 ? (
                "Nenhum conteúdo atrelado"
              ) : (
                <>
                  {attachedContents.length} atrelado
                  {attachedContents.length === 1 ? "" : "s"}
                  <span className={styles.contentsBarHint}>
                    {" "}
                    · {visibleContentCount} na prévia
                  </span>
                </>
              )
            ) : attachedTrails.length === 0 ? (
              "Nenhuma trilha atrelada"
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
        <button
          type="button"
          className={styles.contentsPrimaryBtn}
          onClick={openPicker}
          disabled={pickerDisabled}
        >
          + Adicionar
        </button>
      </div>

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
                ? "Buscar por nome ou formato…"
                : "Buscar trilha…"
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <ul className={styles.contentsPickList}>
            {filteredPicker.length === 0 ? (
              <li className={styles.contentsPickEmpty}>
                {tab === "contents"
                  ? availableContents.length === 0
                    ? "Todo o catálogo de conteúdos já está nesta academia."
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
              Atrelar{toAdd.length > 0 ? ` (${toAdd.length})` : ""}
            </button>
          </div>
        </div>
      ) : null}

      <div className={styles.contentsPanel}>
        {tab === "contents" ? (
          attachedContents.length === 0 ? (
            <div className={styles.contentsEmpty}>
              <p className={styles.contentsEmptyTitle}>Monte o catálogo de conteúdos</p>
              <p className={styles.contentsEmptyDesc}>
                Atrele vídeos, PDFs, SCORM ou artigos. Depois expanda cada um para
                conferir módulos e aulas.
              </p>
              {!pickerOpen && availableContents.length > 0 ? (
                <button
                  type="button"
                  className={styles.contentsPrimaryBtn}
                  onClick={openPicker}
                >
                  + Adicionar conteúdo
                </button>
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
                        <span
                          className={styles.contentsType}
                          data-kind={row.kind}
                        >
                          {KIND_LABEL[row.kind]}
                        </span>
                        <span className={styles.contentsRowCopy}>
                          <span className={styles.contentsItemName}>{row.name}</span>
                          <span className={styles.contentsItemMeta}>
                            {row.summary} · {row.duration}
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
                        {row.modules.every((m) => m.lessons.length === 0) ? (
                          <p className={styles.contentsPickEmpty}>
                            Este item ainda não tem aulas no catálogo.
                          </p>
                        ) : (
                          row.modules.map((mod) => (
                            <div key={mod.title} className={styles.contentsModule}>
                              <p className={styles.contentsModuleTitle}>{mod.title}</p>
                              <ul className={styles.contentsLessonList}>
                                {mod.lessons.map((lesson, i) => (
                                  <li key={`${mod.title}-${i}`} className={styles.contentsLesson}>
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
            <p className={styles.contentsEmptyTitle}>Monte as trilhas da academia</p>
            <p className={styles.contentsEmptyDesc}>
              Trilhas são jornadas ordenadas de conteúdos. Atrele as que fazem
              sentido para este público.
            </p>
            {!pickerOpen && availableTrails.length > 0 ? (
              <button
                type="button"
                className={styles.contentsPrimaryBtn}
                onClick={openPicker}
              >
                + Adicionar trilha
              </button>
            ) : null}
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
                                {KIND_LABEL[step.kind]} · {step.structure.summary}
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
