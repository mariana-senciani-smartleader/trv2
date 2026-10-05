import { useState } from 'react';
import { Avatar, Icon, Sheet } from '@smartleader/ui';
import { SELF_ASSESSMENT, TEAM_MEMBER, scaleLabelForPercent } from '../../data/mock';
import styles from './SelfAssessmentDrawer.module.css';

export interface SelfAssessmentDrawerProps {
  open: boolean;
  onClose: () => void;
}

const numberBR = (v: number, digits = 2) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Escala 0..4 -> percentual. */
const toPercent = (nota: number) => (nota / 4) * 100;

export function SelfAssessmentDrawer({ open, onClose }: SelfAssessmentDrawerProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <Sheet open={open} onClose={onClose} side="left" size="md" title="Resultado da autoavaliação">
      <div className={styles.person}>
        <Avatar size="sm" src={TEAM_MEMBER.avatarUrl} alt={TEAM_MEMBER.name} />
        <div>
          <p className={styles.personName}>{TEAM_MEMBER.name}</p>
          <p className={styles.personRole}>{TEAM_MEMBER.role}</p>
        </div>
      </div>

      <div className={styles.table}>
        <div className={`${styles.row} ${styles.head}`}>
          <span>Competência</span>
          <span className={styles.center}>Nota</span>
          <span className={styles.center}>Percentual</span>
          <span>Escala</span>
        </div>

        {SELF_ASSESSMENT.map((row) => {
          const percent = toPercent(row.nota);
          const isOpen = expanded === row.competency;
          return (
            <div key={row.competency} className={styles.group}>
              <button
                type="button"
                className={styles.row}
                aria-expanded={isOpen}
                onClick={() => setExpanded((prev) => (prev === row.competency ? null : row.competency))}
              >
                <span className={styles.compName}>
                  <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={14} />
                  {row.competency}
                </span>
                <span className={styles.center}>{numberBR(row.nota)}</span>
                <span className={styles.center}>{numberBR(percent)}%</span>
                <span className={styles.scale}>{scaleLabelForPercent(percent)}</span>
              </button>

              {isOpen && (
                <div className={styles.indicators}>
                  {row.indicators.map((ind) => {
                    const indPercent = toPercent(ind.nota);
                    return (
                      <div key={ind.description} className={styles.indicatorRow}>
                        <span className={styles.indicatorDesc}>{ind.description}</span>
                        <span className={styles.center}>{numberBR(ind.nota)}</span>
                        <span className={styles.center}>{numberBR(indPercent)}%</span>
                        <span className={styles.scale}>{scaleLabelForPercent(indPercent)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.chosen}>
        <h3 className={styles.chosenTitle}>Opções Escolhidas</h3>
        <p className={styles.chosenEmpty}>Não há resultados para exibir.</p>
      </div>
    </Sheet>
  );
}
