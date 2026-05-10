import type { ReactNode } from 'react';
import styles from './SuperAdminPageHero.module.css';

interface SuperAdminPageHeroProps {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
}

export default function SuperAdminPageHero({
  eyebrow,
  title,
  lead,
}: SuperAdminPageHeroProps) {
  return (
    <section className={styles.hero}>
      {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
      <h1 className={styles.title}>{title}</h1>
      {lead && <p className={styles.lead}>{lead}</p>}
    </section>
  );
}
