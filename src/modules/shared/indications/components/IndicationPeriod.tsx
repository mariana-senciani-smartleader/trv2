import { useIndications } from '../data/store';
import { formatPeriodDate } from '../rules/indications';
import styles from './indications.module.css';

/**
 * "Período de Indicação" em cima das datas de Liberação e Finalização da lista
 * do avaliador · só quando a avaliação usa indicação.
 */
export function IndicationPeriod({ evaluationId, edge }: { evaluationId: string; edge: 'start' | 'end' }) {
  const data = useIndications(evaluationId);
  if (!data) return null;
  const date = edge === 'start' ? data.config.indicationStart : data.config.indicationEnd;
  return <span className={styles.periodLine}>Período de Indicação · {formatPeriodDate(date)}</span>;
}
