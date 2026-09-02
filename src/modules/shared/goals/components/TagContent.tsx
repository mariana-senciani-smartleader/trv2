import type { ReactNode } from 'react';

import styles from '../styles/plan.module.css';

/* Conteúdo de Tag com ícone.

   O `icon` do Tag do DS só aceita dot/avatar/country · um ícone livre entra
   como children, e aí o slot empilha ícone e texto em duas linhas. Este wrapper
   é um elemento NOSSO dentro do slot (não um override de classe do pacote, que
   o invariante 12 proíbe) e devolve a linha única. */
export function TagContent({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className={styles.tagContent}>
      {icon}
      {children}
    </span>
  );
}
