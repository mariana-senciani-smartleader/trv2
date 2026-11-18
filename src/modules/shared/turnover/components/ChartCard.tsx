import type { ReactNode } from 'react';
import styles from './ChartCard.module.css';

interface ChartCardProps {
  title: string;
  /** Controles do gráfico (Agrupamento, Ver por...) · linha própria abaixo do título. */
  controls?: ReactNode;
  /** Faixa cinza do rodapé · métricas do período. */
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Cartão dos gráficos do Turnover · título, controles, gráfico e rodapé em
 * faixa. Mesma anatomia do `TurnoverBox` do legado, com tokens do DS.
 */
export function ChartCard({ title, controls, footer, children }: ChartCardProps) {
  return (
    <section className={styles.card} aria-label={title}>
      <header className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
      </header>
      {controls && <div className={styles.controls}>{controls}</div>}
      <div className={styles.body}>{children}</div>
      {footer && <footer className={styles.footer}>{footer}</footer>}
    </section>
  );
}

interface FooterMetricProps {
  label: ReactNode;
  value: ReactNode;
}

/** Número do rodapé · rótulo pequeno em cima, valor grande embaixo. */
export function FooterMetric({ label, value }: FooterMetricProps) {
  return (
    <div className={styles.metric}>
      <span className={styles.metricLabel}>{label}</span>
      <span className={styles.metricValue}>{value}</span>
    </div>
  );
}
