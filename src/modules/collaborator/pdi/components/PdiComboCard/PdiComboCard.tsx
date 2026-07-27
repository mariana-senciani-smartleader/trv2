import type { CSSProperties, ReactNode } from 'react';
import { Button, Icon } from '@smartleader/ui';
import type { ComboCompetency, PdiCombo, SuggestedTask, TaskMethodology } from '../../data/types';
import { METHODOLOGY_OPTIONS } from '../../data/mock';
import styles from './PdiComboCard.module.css';

export interface PdiComboCardProps {
  combo: PdiCombo;
  onAccept: (combo: PdiCombo) => void;
  onDismiss: (combo: PdiCombo) => void;
}

function methodologyLabel(methodology: TaskMethodology): string {
  return METHODOLOGY_OPTIONS.find((o) => o.value === methodology)?.label ?? methodology;
}

function methodologyColor(methodology: TaskMethodology): string {
  return METHODOLOGY_OPTIONS.find((o) => o.value === methodology)?.color ?? 'var(--sl-text-tertiary)';
}

/** Nota formatada em pt-BR (0..3), uma casa decimal. */
function formatScore(score: number): string {
  return score.toFixed(1).replace('.', ',');
}

/** Severidade do gap (meta - nota) · dá peso visual à competência. */
function scoreTone(competency: ComboCompetency): 'critical' | 'warning' | 'ok' {
  const gap = competency.target - competency.score;
  if (gap >= 1.5) return 'critical';
  if (gap >= 0.5) return 'warning';
  return 'ok';
}

/** Prazo em dias (ex.: "90 dias"). */
function deadlineInDays(days: number): string {
  return `${days} ${days === 1 ? 'dia' : 'dias'}`;
}

/** Renderiza o título destacando (negrito) as ações-chave marcadas em `highlight`. */
function renderActivityTitle(task: SuggestedTask): ReactNode {
  const highlights = task.highlight?.filter(Boolean);
  if (!highlights || highlights.length === 0) return task.title;

  const escaped = highlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = task.title.split(new RegExp(`(${escaped.join('|')})`, 'g'));
  return parts.map((part, i) =>
    highlights.includes(part) ? (
      <strong key={i} className={styles.activityStrong}>
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

/**
 * Sugestão de desenvolvimento da SIA · agrupa competências próximas (com a nota
 * da avaliação) e as atividades foco da solução. Aparece no plano como item
 * pendente que o usuário pode aceitar (vira uma ação do plano) ou remover.
 */
export function PdiComboCard({ combo, onAccept, onDismiss }: PdiComboCardProps) {
  return (
    <li className={styles.card}>
      <header className={styles.head}>
        <div className={styles.headText}>
          <span className={styles.eyebrow}>Sugestão da SIA</span>
          <h3 className={styles.title}>{combo.title}</h3>
        </div>
        <div className={styles.headMeta}>
          <div className={styles.comps}>
            {combo.competencies.map((competency) => (
              <span key={competency.name} className={styles.comp} data-tone={scoreTone(competency)}>
                {competency.name}
                <span className={styles.compScore} title="Nota da avaliação">
                  {formatScore(competency.score)}
                </span>
              </span>
            ))}
          </div>
          <span className={styles.deadline}>
            <Icon name="calendar-check-01" size={13} /> {deadlineInDays(combo.deadlineOffsetDays)}
          </span>
        </div>
      </header>

      <p className={styles.why}>{combo.why}</p>

      {combo.activities.length > 0 && (
        <div className={styles.activities}>
          <p className={styles.panelLabel}>Atividades foco</p>
          <ul className={styles.activityList}>
            {combo.activities.map((activity, i) => (
              <li key={`${combo.id}-${i}`} className={styles.activity}>
                <span
                  className={styles.activityBadge}
                  style={
                    {
                      '--badge-color': methodologyColor(activity.methodology),
                    } as CSSProperties
                  }
                >
                  {methodologyLabel(activity.methodology)}
                </span>
                <span className={styles.activityText}>{renderActivityTitle(activity)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <footer className={styles.foot}>
        <Button
          variant="tertiary"
          size="sm"
          iconLeading={<Icon name="x-close" size={16} />}
          onClick={() => onDismiss(combo)}
        >
          Remover
        </Button>
        <Button
          variant="primary"
          size="sm"
          iconLeading={<Icon name="check" size={16} />}
          onClick={() => onAccept(combo)}
        >
          Aceitar sugestão
        </Button>
      </footer>
    </li>
  );
}
