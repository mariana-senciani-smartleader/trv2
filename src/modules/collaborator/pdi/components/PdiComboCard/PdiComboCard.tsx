import { Button, Icon } from '@smartleader/ui';
import type { ComboCompetency, PdiCombo, TaskMethodology } from '../../data/types';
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

/**
 * Sugestão de desenvolvimento da SIA · agrupa competências próximas (com a nota
 * da avaliação) e as atividades foco da solução. Aparece no plano como item
 * pendente que o usuário pode aceitar (vira uma ação do plano) ou remover.
 */
export function PdiComboCard({ combo, onAccept, onDismiss }: PdiComboCardProps) {
  return (
    <li className={styles.card}>
      <div className={styles.head}>
        <span className={styles.sia}>
          <Icon name="stars-02" size={12} /> sugestão da SIA
        </span>
      </div>

      <h3 className={styles.title}>{combo.title}</h3>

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

      <p className={styles.why}>{combo.why}</p>

      {combo.activities.length > 0 && (
        <div className={styles.activities}>
          <p className={styles.activitiesLabel}>Atividades foco</p>
          <ul className={styles.activityList}>
            {combo.activities.map((activity, i) => (
              <li key={`${combo.id}-${i}`} className={styles.activity}>
                <span
                  className={styles.activityBadge}
                  style={{
                    color: methodologyColor(activity.methodology),
                    background: `color-mix(in srgb, ${methodologyColor(activity.methodology)} 14%, transparent)`,
                  }}
                >
                  {methodologyLabel(activity.methodology)}
                </span>
                <span className={styles.activityText}>{activity.title}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles.foot}>
        <span className={styles.deadline}>
          <Icon name="calendar-check-01" size={14} /> {deadlineInDays(combo.deadlineOffsetDays)}
        </span>
        <div className={styles.actions}>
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
        </div>
      </div>
    </li>
  );
}
