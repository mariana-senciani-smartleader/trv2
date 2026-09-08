import { useMemo, useState } from "react"
import {
  SEGMENT_DIMENSIONS,
  getFilterDomains,
  getLeaderOption,
  MOCK_COLABORADORES,
  type SegmentDimension,
} from "@/lib/studio/segmentation"
import { DEFAULT_AUDIENCE, countEligible } from "@/lib/studio/academy-audience"
import type { AcademyDraft } from "@/lib/studio/studio-types"
import styles from "../../create-wizard/steps/steps.module.css"

export interface AcademySegmentationStepProps {
  academy: AcademyDraft
  onPatch: (patch: Partial<AcademyDraft>) => void
}

type AudienceMode = "all" | "segmented"

function PersonAvatar({
  name,
  size = 28,
}: {
  name: string
  size?: number
}) {
  const meta = getLeaderOption(name)
  const [failed, setFailed] = useState(false)
  if (!meta || failed) {
    return (
      <span
        className={styles.segPersonAvatarFallback}
        style={{
          width: size,
          height: size,
          background: meta?.color ?? "#94a3b8",
        }}
        aria-hidden
      >
        {meta?.initials ?? name.slice(0, 2).toUpperCase()}
      </span>
    )
  }
  return (
    <img
      src={meta.avatarUrl}
      alt=""
      width={size}
      height={size}
      className={styles.segPersonAvatar}
      onError={() => setFailed(true)}
    />
  )
}

export function AcademySegmentationStep({
  academy,
  onPatch,
}: AcademySegmentationStepProps) {
  const audience = academy.audience ?? DEFAULT_AUDIENCE
  const domains = useMemo(() => getFilterDomains(), [])
  const total = MOCK_COLABORADORES.length
  const eligible = countEligible(audience)
  const [openDim, setOpenDim] = useState<SegmentDimension | null>(null)
  const [dimQuery, setDimQuery] = useState("")

  const setMode = (mode: AudienceMode) =>
    onPatch({ audience: { ...audience, mode } })

  const setDimension = (dim: SegmentDimension, values: string[]) =>
    onPatch({
      audience: { ...audience, filters: { ...audience.filters, [dim]: values } },
    })

  const toggleValue = (dim: SegmentDimension, value: string) => {
    const current = audience.filters[dim] ?? []
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    setDimension(dim, next)
  }

  const activeFilterCount = SEGMENT_DIMENSIONS.filter(
    (d) => (audience.filters[d.id] ?? []).length > 0,
  ).length

  const pct = total > 0 ? Math.round((eligible / total) * 100) : 0

  return (
    <div>
      <p className={styles.hint}>
        Defina quem pode ver esta academia. Comece amplo e refine só se precisar.
      </p>

      <div className={styles.segModeGrid} role="radiogroup" aria-label="Modo de público">
        <button
          type="button"
          role="radio"
          aria-checked={audience.mode === "all"}
          className={
            audience.mode === "all" ? styles.segModeCardActive : styles.segModeCard
          }
          onClick={() => setMode("all")}
        >
          <span className={styles.segModeTitle}>Toda a organização</span>
          <span className={styles.segModeDesc}>
            Qualquer colaborador elegível vê a academia.
          </span>
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={audience.mode === "segmented"}
          className={
            audience.mode === "segmented"
              ? styles.segModeCardActive
              : styles.segModeCard
          }
          onClick={() => setMode("segmented")}
        >
          <span className={styles.segModeTitle}>Público específico</span>
          <span className={styles.segModeDesc}>
            Restrinja por cargo, área, unidade e mais.
          </span>
        </button>
      </div>

      <div className={styles.segReach}>
        <div className={styles.segReachNum}>{eligible}</div>
        <div className={styles.segReachCopy}>
          <p className={styles.segReachTitle}>
            {audience.mode === "all"
              ? "colaboradores verão esta academia"
              : `de ${total} colaboradores verão esta academia`}
          </p>
          <p className={styles.segReachMeta}>
            {audience.mode === "all"
              ? `Público completo · ${total} pessoas`
              : activeFilterCount === 0
                ? "Nenhum filtro ativo ainda · equivale a todos"
                : `${pct}% do público · ${activeFilterCount} filtro${activeFilterCount === 1 ? "" : "s"}`}
          </p>
        </div>
        <div className={styles.segReachBar} aria-hidden>
          <div
            className={styles.segReachFill}
            style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
          />
        </div>
      </div>

      {audience.mode === "segmented" ? (
        <div className={styles.segFilters}>
          <p className={styles.sectionsHeading}>Filtros</p>
          <ul className={styles.segDimList}>
            {SEGMENT_DIMENSIONS.map((dim) => {
              const selected = audience.filters[dim.id] ?? []
              const isOpen = openDim === dim.id
              const options = domains[dim.id] ?? []
              const isPeople = dim.id === "lider"
              const q = dimQuery.trim().toLowerCase()
              const filtered =
                isOpen && q
                  ? options.filter((v) => v.toLowerCase().includes(q))
                  : options
              const showSearch = isPeople || options.length > 6

              return (
                <li key={dim.id} className={styles.segDimBlock}>
                  <button
                    type="button"
                    className={styles.segDimTrigger}
                    aria-expanded={isOpen}
                    onClick={() => {
                      setOpenDim(isOpen ? null : dim.id)
                      setDimQuery("")
                    }}
                  >
                    <span className={styles.segDimLabel}>{dim.label}</span>
                    <span className={styles.segDimBadge}>
                      {selected.length === 0
                        ? "Todos"
                        : `${selected.length} selecionado${selected.length === 1 ? "" : "s"}`}
                    </span>
                  </button>

                  {isOpen ? (
                    <div className={styles.segDimBody}>
                      {showSearch ? (
                        <input
                          type="search"
                          className={styles.fontSelect}
                          placeholder={
                            isPeople
                              ? "Buscar pessoa pelo nome…"
                              : `Buscar ${dim.label.toLowerCase()}…`
                          }
                          value={dimQuery}
                          onChange={(e) => setDimQuery(e.target.value)}
                          autoFocus={isPeople}
                        />
                      ) : null}

                      {isPeople ? (
                        <ul className={styles.segPersonList}>
                          {filtered.length === 0 ? (
                            <li className={styles.contentsPickEmpty}>
                              Nenhuma pessoa encontrada.
                            </li>
                          ) : (
                            filtered.map((value) => {
                              const on = selected.includes(value)
                              return (
                                <li key={value}>
                                  <button
                                    type="button"
                                    className={
                                      on
                                        ? styles.segPersonRowActive
                                        : styles.segPersonRow
                                    }
                                    aria-pressed={on}
                                    onClick={() => toggleValue(dim.id, value)}
                                  >
                                    <PersonAvatar name={value} />
                                    <span className={styles.segPersonName}>
                                      {value}
                                    </span>
                                    {on ? (
                                      <span className={styles.segPersonCheck} aria-hidden>
                                        ✓
                                      </span>
                                    ) : null}
                                  </button>
                                </li>
                              )
                            })
                          )}
                        </ul>
                      ) : (
                        <div className={styles.segChipList}>
                          {filtered.length === 0 ? (
                            <p className={styles.contentsPickEmpty}>Nenhum valor.</p>
                          ) : (
                            filtered.map((value) => {
                              const on = selected.includes(value)
                              return (
                                <button
                                  key={value}
                                  type="button"
                                  className={
                                    on ? styles.segChipActive : styles.segChip
                                  }
                                  aria-pressed={on}
                                  onClick={() => toggleValue(dim.id, value)}
                                >
                                  {value}
                                </button>
                              )
                            })
                          )}
                        </div>
                      )}

                      {selected.length > 0 ? (
                        <button
                          type="button"
                          className={styles.logoReset}
                          onClick={() => setDimension(dim.id, [])}
                        >
                          Limpar {dim.label.toLowerCase()}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
