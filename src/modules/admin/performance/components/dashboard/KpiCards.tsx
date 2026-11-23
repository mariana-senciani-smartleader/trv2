import type { ReactNode } from 'react';
import { HelpIcon, Icon, type IconName } from '@smartleader/ui';
import { formatDelta } from '../../rules/dashboard';
import styles from './Dashboard.module.css';

export type KpiTone = 'brand' | 'success' | 'warning' | 'gray' | 'purple';

export interface KpiItem {
  id: string;
  label: string;
  icon: IconName;
  tone: KpiTone;
  value: ReactNode;
  sub?: string;
  /**
   * Variação vs ciclo anterior (US-03) · `delta` em pp, `null` quando não há com o
   * que comparar. Ausente = o indicador não tem variação (contagens e prazo).
   */
  variation?: { delta: number | null; previousName: string | null; against?: string };
  /** O que o número significa e como é calculado (popover "i" do legado). */
  info: { description: string; formula: string; note: string };
}

const TONE_CLASS: Record<KpiTone, string> = {
  brand: styles.toneBrand,
  success: styles.toneSuccess,
  warning: styles.toneWarning,
  gray: styles.toneGray,
  purple: styles.tonePurple,
};

/** Linha "+3,2pp vs ciclo anterior" · o nome do ciclo comparado fica no `title`. */
function Variation({ delta, previousName, against = 'vs ciclo anterior' }: NonNullable<KpiItem['variation']>) {
  if (delta === null) {
    return (
      <p className={styles.kpiSub}>{previousName ? 'Sem resultado para comparar' : 'Sem ciclo anterior para comparar'}</p>
    );
  }
  const tone = delta > 0 ? styles.deltaUp : delta < 0 ? styles.deltaDown : styles.deltaFlat;
  return (
    <p className={styles.kpiSub} title={previousName ? `Comparado com ${previousName}` : undefined}>
      <span className={[styles.delta, tone].join(' ')}>
        {delta !== 0 && <Icon name={delta > 0 ? 'arrow-up' : 'arrow-down'} size={16} />}
        {formatDelta(delta)}
      </span>{' '}
      {against}
    </p>
  );
}

/** Cartões de indicadores · só os visíveis chegam aqui, e a grade se redistribui. */
export function KpiCards({ items, label = 'Indicadores do ciclo' }: { items: readonly KpiItem[]; label?: string }) {
  return (
    <ul className={styles.kpis} aria-label={label}>
      {items.map((item) => (
        <li key={item.id} className={styles.kpi}>
          <div className={styles.kpiTop}>
            <span className={[styles.kpiIcon, TONE_CLASS[item.tone]].join(' ')} aria-hidden="true">
              <Icon name={item.icon} size={18} />
            </span>
            <span className={styles.kpiLabel}>{item.label}</span>
            <HelpIcon
              text={item.info.description}
              supportingText={`Cálculo: ${item.info.formula}. ${item.info.note}`}
              ariaLabel={`Como ler ${item.label}`}
            />
          </div>
          <div className={styles.kpiValue}>{item.value}</div>
          {item.sub && <p className={styles.kpiSub}>{item.sub}</p>}
          {item.variation && <Variation {...item.variation} />}
        </li>
      ))}
    </ul>
  );
}
