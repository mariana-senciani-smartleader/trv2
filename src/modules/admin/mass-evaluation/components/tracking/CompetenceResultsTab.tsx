import { Fragment, useState } from 'react';
import { ChevronDown, ChevronRight, Download } from 'lucide-react';
import { Button } from '@smartleader/ui';

import { useToast } from '../../../../../hooks/useToast';
import { entityScore, formatNote, formatPercent } from '../../rules/scoring';
import type { MassEvaluation } from '../../types';
import styles from '../../styles/tracking.module.css';

/* Aba "Competências" (`BulkEvaluationCompetenceReviewTab`) · uma linha por
   competência, expansível para os comportamentos. Tabela própria porque a
   `Table` do DS não tem linha expansível. */
export function CompetenceResultsTab({ evaluation }: { evaluation: MassEvaluation }) {
  const toast = useToast();
  const [open, setOpen] = useState<string[]>([]);

  return (
    <div className={styles.tab}>
      <div className={styles.filters}>
        <span className={styles.spacer} />
        <Button
          size="sm"
          variant="secondary"
          iconLeading={<Download size={16} />}
          onClick={() => toast.show({ message: 'Seu arquivo está sendo gerado! Você será notificado quando estiver pronto para download.' })}
        >
          Exportar
        </Button>
      </div>
      <div className={styles.tableCard}>
        <table className={styles.plainTable}>
          <thead>
            <tr>
              <th aria-label="Expandir" />
              <th>Competência</th>
              <th className={styles.numeric}>Média</th>
              <th className={styles.numeric}>Nota final</th>
              <th className={styles.numeric}>Percentual</th>
              <th>Escala</th>
            </tr>
          </thead>
          <tbody>
            {evaluation.competences.map((c) => {
              const score = entityScore(evaluation, c);
              const expanded = open.includes(c.id);
              const hasBehaviors = c.behaviors.length > 0;
              return (
                <Fragment key={c.id}>
                  <tr>
                    <td className={styles.expandCell}>
                      {hasBehaviors && (
                        <Button
                          size="sm"
                          variant="tertiary"
                          iconOnly
                          aria-label={expanded ? `Recolher ${c.name}` : `Expandir ${c.name}`}
                          onClick={() => setOpen((list) => (expanded ? list.filter((id) => id !== c.id) : [...list, c.id]))}
                        >
                          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </Button>
                      )}
                    </td>
                    <td className={styles.cellStrong}>{c.name}</td>
                    <td className={styles.numeric}>{formatNote(score?.average)}</td>
                    <td className={styles.numeric}>{formatNote(score?.final)}</td>
                    <td className={styles.numeric}>{formatPercent(score?.percentage)}</td>
                    <td>{score?.scale?.name ?? '--'}</td>
                  </tr>
                  {expanded &&
                    c.behaviors.map((behavior) => {
                      const s = entityScore(evaluation, c, behavior.id);
                      return (
                        <tr key={behavior.id} className={styles.subRow}>
                          <td />
                          <td>
                            <div className={styles.cellStack}>
                              <span>{behavior.name}</span>
                              <span className={styles.cellHint}>{behavior.description}</span>
                            </div>
                          </td>
                          <td className={styles.numeric}>{formatNote(s?.average)}</td>
                          <td className={styles.numeric}>{formatNote(s?.final)}</td>
                          <td className={styles.numeric}>{formatPercent(s?.percentage)}</td>
                          <td>{s?.scale?.name ?? '--'}</td>
                        </tr>
                      );
                    })}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
