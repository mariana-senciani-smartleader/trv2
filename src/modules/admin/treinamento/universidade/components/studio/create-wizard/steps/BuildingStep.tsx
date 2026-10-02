import type { BuildPlanItem } from "../build-plan"
import styles from "./steps.module.css"

export type BuildStatus = "idle" | "running" | "done"

export interface BuildingStepProps {
  plan: BuildPlanItem[]
  builtIds: string[]
  logs: string[]
  status: BuildStatus
  durationMs: number | null
  /** Tip pós-build (ex.: organizar categorias no editor). */
  tip?: string | null
}

export function BuildingStep({
  plan,
  builtIds,
  logs,
  status,
  durationMs,
  tip = null,
}: BuildingStepProps) {
  const builtSet = new Set(builtIds)
  const done = status === "done"
  const progress = plan.length === 0 ? 1 : builtIds.length / plan.length
  const seconds = durationMs != null ? (durationMs / 1000).toFixed(1) : null
  const latestLog = logs[logs.length - 1]

  return (
    <div>
      <div className={styles.buildMeta}>
        <p className={styles.buildStatusLabel}>
          {done ? "Todas as seções no lugar" : "Compondo seções"}
        </p>
        <span className={styles.buildCount}>
          {builtIds.length}/{plan.length}
        </span>
      </div>

      <div className={styles.buildTrack} aria-hidden>
        <div className={styles.buildFill} style={{ width: `${progress * 100}%` }} />
      </div>

      <ul className={styles.buildList} aria-live="polite" aria-busy={!done}>
        {plan.map((item, index) => {
          const built = builtSet.has(item.id)
          const isCurrent = !built && builtIds.length === index
          return (
            <li key={item.id} className={styles.buildItem}>
              <span className={styles.buildIcon} aria-hidden>
                {built ? (
                  <span className={styles.buildCheck}>✓</span>
                ) : isCurrent ? (
                  <span className={styles.buildSpinner} />
                ) : (
                  <span className={styles.buildDot} />
                )}
              </span>
              <span
                className={
                  built
                    ? styles.buildLabelDone
                    : isCurrent
                      ? styles.buildLabelCurrent
                      : styles.buildLabelPending
                }
              >
                {item.label}
              </span>
            </li>
          )
        })}
      </ul>

      {latestLog ? (
        <p className={styles.buildLog} aria-live="polite">
          {latestLog}
          {done && seconds ? ` · ${seconds}s` : ""}
        </p>
      ) : null}

      {done && tip ? (
        <aside className={styles.buildTip} role="note">
          <p className={styles.buildTipTitle}>Próximo passo</p>
          <p className={styles.buildTipBody}>{tip}</p>
        </aside>
      ) : null}
    </div>
  )
}
