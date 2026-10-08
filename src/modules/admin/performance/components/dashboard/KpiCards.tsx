import type { ReactNode } from 'react';
import { HelpIcon, Icon, type IconName } from '@smartleader/ui';
import styles from './Dashboard.module.css';

export type KpiTone = 'brand' | 'success' | 'warning' | 'gray' | 'purple';

export interface KpiItem {
  id: string;
  label: string;
  icon: IconName;
  tone: KpiTone;
  value: ReactNode;
  sub?: string;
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

/** Cartões de indicadores · só os visíveis chegam aqui, e a grade se redistribui. */
export function KpiCards({ items }: { items: readonly KpiItem[] }) {
  return (
    <ul className={styles.kpis} aria-label="Indicadores do ciclo">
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
        </li>
      ))}
    </ul>
  );
}
