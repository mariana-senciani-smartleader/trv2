import type { ReactNode } from 'react';
import styles from './EvaluationReports.module.css';

interface ReportsSectionProps {
  /** Id do título · nomeia a seção para o leitor de tela. */
  titleId: string;
  children: ReactNode;
}

/** Moldura da sub-aba Relatórios · título e subtítulo iguais na Formal e na Massa. */
export function ReportsSection({ titleId, children }: ReportsSectionProps) {
  return (
    <section aria-labelledby={titleId} className={styles.section}>
      <header className={styles.heading}>
        <h2 id={titleId} className={styles.title}>
          Relatórios
        </h2>
        <p className={styles.subtitle}>Relatórios do ciclo de avaliação, com opções de geração e download em Excel.</p>
      </header>
      {children}
    </section>
  );
}
