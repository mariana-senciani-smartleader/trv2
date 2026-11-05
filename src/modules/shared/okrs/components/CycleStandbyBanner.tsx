import { CalendarClock } from 'lucide-react';
import { formatDateBR } from '../logic/format';
import styles from '../styles/metas.module.css';

interface CycleStandbyBannerProps {
  /** ISO da data de início · o ciclo ativa sozinho quando ela chega. */
  startDate: string;
}

/**
 * Banner do ciclo em standby (card · Cen. 17/18): ciclo com início futuro que ainda não
 * começou. Não há botão "Iniciar" · ele ativa sozinho na data de início (no protótipo,
 * ao avançar a data simulada em Configurações > Ciclo).
 */
export default function CycleStandbyBanner({ startDate }: CycleStandbyBannerProps) {
  return (
    <div className={styles.cycleStandbyBanner}>
      <span className={styles.cycleStandbyIcon} aria-hidden="true">
        <CalendarClock size={20} strokeWidth={2} />
      </span>
      <div className={styles.cycleStandbyText}>
        <strong className={styles.cycleStandbyTitle}>Ciclo agendado</strong>
        <span className={styles.cycleStandbySubtitle}>
          Começa em {formatDateBR(startDate)} · ativa sozinho na data de início, sem ação manual.
        </span>
      </div>
    </div>
  );
}
